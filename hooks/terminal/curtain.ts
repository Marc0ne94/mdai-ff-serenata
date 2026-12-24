import { ramp, softly } from '../kit/time'
import type { Canvas } from './canvas'
import { BRONZE, GILT, GOLD, mix } from './canvas'
import { singer, standing } from './claudes'
import { lettering } from './letters'
import type { Staging } from './stage'
import type { View } from './view'

// The curtain of a house that has one, when the show says when it opens: down to the
// feet of the band at first, the song's name on it. On the first word the singer comes
// out before it, with what else the show has there; and it goes up in four pulls, a
// beat each, and stays up. Its folds are the same from the top to the hem, so only the
// hem goes by: a cloth that slid would be all to write anew, time after time. Answers
// whether any of it is still down: until it is all up nothing is written over the stage.
const PULLS = 4
export function curtain(c: Canvas, view: View, { room, sign: [name], scenes, piece, isAncient }: Staging) {
  const { t, W, H, level, at, song, hasPiece, asked: { opens } } = view
  if (!room.curtain || opens === undefined) return false
  const { front, foot, feet } = standing(H, level)
  const pulled = PULLS * ramp(t, opens, PULLS * song.beat)
  const hem = Math.round((feet - 1) * (1 - (Math.floor(pulled) + softly(pulled % 1)) / PULLS))
  if (hem < 1) return false

  const [fold, cloth] = room.curtain
  // The name stands a little over the middle, clear of the gold along the hem.
  const letters = lettering(name, W, feet - 1)
  const isLit = (x: number, y: number) => letters(x, y + 1)
  const hang = (x: number, isNamed: boolean) => {
    const color = mix(fold, cloth, [0, 0.5, 1, 1, 0.6, 0.2][x % 6] ?? 0)
    for (let y = 0; y < hem; y++) c.dot(x, y, isNamed && isLit(x, y) ? GOLD : y === hem - 1 ? (x % 2 ? BRONZE : fold) : y === hem - 3 ? GILT : isNamed && isLit(x - 1, y - 1) ? fold : color)
  }
  for (let x = 0; x < W; x++) hang(x, false)
  scenes('middle')(c, view)
  if (hasPiece) piece(c, view)
  singer({ c, view, room, s: front, cx: at.singer, feet: foot }, isAncient)
  scenes('front')(c, view)
  // From the middle to the sides: until then there is the name.
  const seen = W * ramp(t, song.lines[0]?.start ?? 0, 0.6)
  for (let x = 0; x < W; x++) if (Math.abs(x + 0.5 - at.singer) >= seen) hang(x, true)
  return true
}
