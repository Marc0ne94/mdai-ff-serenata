// The master: how loud the whole recording is, its peaks clipped softly, the
// fades at its two ends, and the wav file it is written as.
import { left, right } from './mix.mjs'
import { SR, clamp } from './numbers.mjs'
import { BAR, INTRO_BARS, N, OUTRO_BAR, SILENCE, SONG } from './score.mjs'

// A sample of the mix as it is written, at the recording's gain: its peaks clipped
// softly, a little under full scale.
const written = (x, gain) => Math.tanh(x * gain) * 0.93

// A song may ask for a set level (`masterLevel`, in dBFS, measured over the
// bars between its intro and its outro as it will be written, less those of its
// silence, which would raise all the others): every profile and voice of it then
// comes out equally loud, so they compare by sound and not by level. The gain is
// found by halving the gap, starting around the one the peaks alone would give,
// on one sample in four; the soft clipping keeps the peaks in.
const MEASURED = SILENCE ? [[INTRO_BARS, SILENCE.from], [SILENCE.to, OUTRO_BAR]] : [[INTRO_BARS, OUTRO_BAR]]
function levelGain(target, byPeak) {
  const rmsAt = g => {
    let ss = 0
    let count = 0
    for (const [from, to] of MEASURED) {
      for (let n = Math.round(from * BAR * SR); n < Math.round(to * BAR * SR); n += 4) {
        const l = written(left[n], g)
        const r = written(right[n], g)
        ss += l * l + r * r
        count += 2
      }
    }
    return Math.sqrt(ss / count)
  }
  const goal = Math.pow(10, target / 20)
  let lo = byPeak / 10
  let hi = byPeak * 10
  for (let i = 0; i < 40; i++) {
    const mid = Math.sqrt(lo * hi)
    if (rmsAt(mid) < goal) lo = mid
    else hi = mid
  }
  return Math.sqrt(lo * hi)
}

// The mix as the bytes of a wav file, 16 bits a sample, and how many samples
// were not numbers: they are written as silence, and a render with any fails.
export function master() {
  let peak = 0
  for (let n = 0; n < N; n++) peak = Math.max(peak, Math.abs(left[n]), Math.abs(right[n]))
  const byPeak = 1.05 / peak
  const gain = SONG.masterLevel === undefined ? byPeak : levelGain(SONG.masterLevel, byPeak)
  const fadeFrom = N - Math.round(1.5 * SR)
  const pcm = Buffer.alloc(N * 4)
  let nonFinite = 0
  for (let n = 0; n < N; n++) {
    const fade = n > fadeFrom ? 1 - (n - fadeFrom) / (N - fadeFrom) : 1
    const fadeIn = clamp(n / (0.01 * SR))
    let l = written(left[n], gain) * fade * fadeIn
    let r = written(right[n], gain) * fade * fadeIn
    if (!Number.isFinite(l) || !Number.isFinite(r)) { nonFinite++; l = 0; r = 0 }
    pcm.writeInt16LE(Math.round(l * 32767), n * 4)
    pcm.writeInt16LE(Math.round(r * 32767), n * 4 + 2)
  }
  return { wav: Buffer.concat([header(pcm.length), pcm]), nonFinite }
}

function header(bytes) {
  const h = Buffer.alloc(44)
  h.write('RIFF', 0)
  h.writeUInt32LE(36 + bytes, 4)
  h.write('WAVE', 8)
  h.write('fmt ', 12)
  h.writeUInt32LE(16, 16)
  h.writeUInt16LE(1, 20)
  h.writeUInt16LE(2, 22)
  h.writeUInt32LE(SR, 24)
  h.writeUInt32LE(SR * 4, 28)
  h.writeUInt16LE(4, 32)
  h.writeUInt16LE(16, 34)
  h.write('data', 36)
  h.writeUInt32LE(bytes, 40)
  return h
}
