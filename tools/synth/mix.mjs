// The mix: what the recording has on the left and on the right, how an
// instrument gets into it, the voice over the band, and the reverb over all.
import { SR, panOf } from './numbers.mjs'
import { N } from './score.mjs'
import { lines, voc } from './singing.mjs'

export const left = new Float32Array(N)
export const right = new Float32Array(N)
// What the reverb is given of each sound.
export const send = new Float32Array(N)

// One sample of a sound, at `pan` from -1 (left) to 1 (right), `wet` how much of
// it goes to the reverb; what falls outside the song is dropped.
export function addStereo(n, s, pan, wet) {
  if (n < 0 || n >= N) return
  const [gl, gr] = panOf(pan)
  left[n] += s * gl
  right[n] += s * gr
  send[n] += s * wet
}

// How loud a signal is under each line of the song, on average (RMS), `at(n)` its sample.
export const levelByLine = at =>
  lines.map(line => {
    let ss = 0
    const from = Math.round(line.start * SR)
    const to = Math.round(line.end * SR)
    for (let n = from; n < to; n++) ss += at(n) ** 2
    return +Math.sqrt(ss / Math.max(1, to - from)).toFixed(3)
  })

// The voice come back off a wall, dry: on the left `a` samples later, on the right
// `b`, which is not sooner, each at its level.
export function echoVoice(a, levelA, b, levelB) {
  for (let n = a; n < N; n++) {
    left[n] += voc[n - a] * levelA
    if (n >= b) right[n] += voc[n - b] * levelB
  }
}

// The voice, with a light chorus for Claude's synthetic shine: a copy of it some 14 ms
// later on the left and one some 21 ms later on the right, each swaying. It is part of
// how the voice sounds, not to be changed either: see voice.mjs.
export function addVoice() {
  for (let n = 0; n < N; n++) {
    const t = n / SR
    const d1 = (0.014 + 0.0018 * Math.sin(2 * Math.PI * 0.31 * t)) * SR
    const d2 = (0.021 + 0.0018 * Math.sin(2 * Math.PI * 0.23 * t + 1)) * SR
    const c1 = voc[Math.max(0, Math.floor(n - d1))]
    const c2 = voc[Math.max(0, Math.floor(n - d2))]
    const s = voc[n]
    left[n] += s * 0.9 + c1 * 0.32
    right[n] += s * 0.9 + c2 * 0.32
    send[n] += s * 0.55
  }
}

// What was sent, in a room (Freeverb's): eight echoes side by side that circle and
// dull, then four that smear them; `offset` samples longer on one side, so the two differ.
function reverb(offset) {
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map(d => ({ buf: new Float32Array(d + offset), i: 0, store: 0 }))
  const aps = [556, 441, 341, 225].map(d => ({ buf: new Float32Array(d + offset), i: 0 }))
  const out = new Float32Array(N)
  for (let n = 0; n < N; n++) {
    const x = send[n] * 0.015
    let s = 0
    for (const c of combs) {
      const y = c.buf[c.i]
      c.store = y * 0.7 + c.store * 0.3
      c.buf[c.i] = x + c.store * 0.86
      if (++c.i >= c.buf.length) c.i = 0
      s += y
    }
    for (const a of aps) {
      const b = a.buf[a.i]
      a.buf[a.i] = s + b * 0.5
      if (++a.i >= a.buf.length) a.i = 0
      s = b - s
    }
    out[n] = s
  }
  return out
}
export function addReverb() {
  const wetL = reverb(0)
  const wetR = reverb(23)
  for (let n = 0; n < N; n++) {
    left[n] += wetL[n] * 2.2
    right[n] += wetR[n] * 2.2
  }
}
