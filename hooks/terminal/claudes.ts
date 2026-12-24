import type { Gaze, Room, Song } from '../engine/contract'
import { ORANGE } from '../kit/colors'
import type { Canvas } from './canvas'
import { BLACK, hex, mix, MOUTH } from './canvas'
import type { Level, View } from './view'

// The Claudes on the terminal's stage: their body at each size, how they stand and
// how they move with the song, and the band's four.

// A Claude in pixels, at each size it is drawn: the band's own body, 8 cells
// by 8, at one, one and a half, and two pixels a cell.
export type Body = {
  w: number; body: number
  legs: number; legX: readonly number[]; legW: number
  eyeX: readonly number[]; eyeW: number; eyeH: number; eyeY: number
  arm: number; armY: number
  mouthY: number; mouthW: number
}
export const SMALL: Body = { w: 8, body: 6, legs: 2, legX: [0, 2, 5, 7], legW: 1, eyeX: [1, 6], eyeW: 1, eyeH: 1, eyeY: 1, arm: 2, armY: 2, mouthY: 3, mouthW: 2 }
export const MIDDLE: Body = { w: 12, body: 9, legs: 3, legX: [0, 3, 7, 10], legW: 2, eyeX: [2, 9], eyeW: 1, eyeH: 2, eyeY: 2, arm: 3, armY: 3, mouthY: 5, mouthW: 4 }
const LARGE: Body = { w: 16, body: 12, legs: 4, legX: [0, 4, 10, 14], legW: 2, eyeX: [2, 12], eyeW: 2, eyeH: 2, eyeY: 2, arm: 4, armY: 4, mouthY: 6, mouthW: 4 }

// How big the band is and where its feet are: the singer's, then the others',
// who stand a step behind, and how much higher the drummer is.
const BEFORE_THEM = { big: 4, middle: 3, small: 2 } as const
export function standing(H: number, level: Level) {
  const { front, back } = { big: { front: LARGE, back: MIDDLE }, middle: { front: MIDDLE, back: SMALL }, small: { front: SMALL, back: SMALL } }[level]
  // In four rows their feet are out of the picture, so there is room to hop.
  const foot = H <= 8 ? H + 1 : H - 1
  const feet = H <= 10 ? foot : H - BEFORE_THEM[level]
  return { front, back, foot, feet, riser: level === 'small' ? (H > 10 ? 1 : 0) : H > 22 ? 4 : 3 }
}

export const SKIN = hex(ORANGE)
// The band stands a step behind the singer, in a little less light.
export const BEHIND = mix(SKIN, BLACK, 0.14)

export type Pose = {
  // How far it is off the floor, and how far to a side.
  lift: number
  side?: number
  // How far it bows its head, and how far it tips it to a side.
  bow?: number
  lean?: number
  // Each arm's height over where it rests; an arm left out is behind an instrument.
  arms?: readonly [number | null, number | null]
  // Both arms up in the air, over the head, waving to a side or the other.
  hands?: -1 | 1
  gaze?: Gaze
  isBlinking?: boolean
  mouth?: number
  isSmiling?: boolean
}

// Where the eyes go, a pixel to a side, up or down.
const GAZES: Record<Gaze, readonly [x: number, y: number]> = { you: [0, 0], window: [1, 0], piece: [-1, 0], left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }

// Draws a Claude, its middle at `cx`, its feet on `feet`; answers the top left
// of its body where it stands, before it bows.
export function claude(c: Canvas, s: Body, cx: number, feet: number, color: number, pose: Pose, hat?: Room['hat']) {
  const { lift, bow = 0, lean = 0, side = 0, arms = [0, 0] } = pose
  const x = Math.round(cx - s.w / 2) + side
  const hip = feet - lift - s.legs
  const top = hip - s.body
  const head = top + bow
  for (let i = 0; i < s.w; i++) c.tint(x - side + i, feet, BLACK, 0.4)
  for (const lx of s.legX) c.box(x + lx, hip, s.legW, s.legs, color)
  const neck = Math.round(s.body * 0.6)
  c.box(x, head + neck, s.w, s.body - bow - neck, color)
  c.box(x + lean, head, s.w, neck, color)
  arms.forEach((up, i) => {
    if (up === null) return
    if (!pose.hands) c.box(lean + (i ? x + s.w : x - s.arm), head + s.armY - up, s.arm, s.arm, color)
    else {
      const wide = s.arm - (s.arm > 2 ? 1 : 0)
      const left = lean + (i ? x + s.w : x - wide)
      const over = i === (pose.hands > 0 ? 1 : 0) ? s.arm : s.arm - 1
      c.box(left, head, wide, s.armY + 1, color)
      c.box(left + (i ? 1 : -1), head - over, wide, over, color)
    }
  })
  const [dx, dy] = GAZES[pose.gaze ?? 'you']
  for (const ex of s.eyeX) c.box(x + lean + ex + dx, head + s.eyeY + dy + (pose.isBlinking ? s.eyeH - 1 : 0), s.eyeW, pose.isBlinking ? 1 : s.eyeH, pose.isBlinking ? mix(color, BLACK, 0.45) : BLACK)
  const mx = x + lean + (s.w - s.mouthW) / 2
  const open = Math.ceil((pose.mouth ?? 0) * (s.mouthW - 1))
  if (pose.isSmiling) {
    c.box(mx, head + s.mouthY + 1, s.mouthW, 1, MOUTH)
    c.dot(mx - 1, head + s.mouthY, MOUTH)
    c.dot(mx + s.mouthW, head + s.mouthY, MOUTH)
  } else if (open) c.box(mx, head + s.mouthY, s.mouthW, open, MOUTH)
  hat?.(c, x + lean, head, s)

  return { x, top }
}

// How far the singer's mouth is open, 0 to 1: wide as a syllable starts, less
// as it is held, shut for its last instant, so each one is seen.
export function mouthAt(song: Song, t: number) {
  for (const line of song.lines) {
    if (t < line.start || t >= line.end) continue
    const syl = line.syls.find(s => t >= s.start && t < s.end)
    if (!syl) return 0
    const u = (t - syl.start) / (syl.end - syl.start)
    return u > 0.82 ? 0 : (u < 0.55 ? 0.35 + 0.65 * syl.open : 0.2 + 0.4 * syl.open)
  }
  return 0
}

// How a Claude moves at this moment: up and down with the beat, by turns, from when it
// plays to when it stops, or as the show has it dance in the refrains; not at all when the
// show has it rest. `isOff` puts it on the other beats; `isHidden` is behind an
// instrument, where a deep bow would hide the face.
type Keeping = { from: number; to: number; feet: number; isOff?: boolean; isHidden?: boolean; who?: 'singer' | 'bodies' }
function moveOf(view: View, s: Body, { from, to, feet, isOff = false, isHidden = false, who = 'bodies' }: Keeping): Pose {
  const { t, beats, isDrop, asked: { dance } } = view
  // When all is played they take a bow.
  if (t >= view.bow && t < view.bowed) return { lift: 0, bow: isHidden ? 1 : s.w > 8 ? 3 : 2 }
  if (t < from || t >= to || view.isStill[who]) return { lift: 0 }
  const beat = Math.floor(beats)
  const isOn = beats - beat < 0.5
  // Not out of the picture: there is a hat on that head. Where there is no room at all
  // over it they go down instead, on their knees.
  const room = feet - s.legs - s.body - 1
  const high = Math.min(s.w / 4, Math.max(1, room))
  const goes = (isUp: boolean, by = 1): Pose => (room > 0 ? { lift: isUp ? by : 0 } : { lift: 0, bow: isUp ? 0 : 1 })
  if (!isDrop || !dance) return goes(beat % 2 === Number(isOff))
  if (dance === 'headbangs') return { lift: 0, bow: isOn ? (isHidden ? 1 : high) : 0 }
  if (dance === 'nods') return { ...goes(!isOn), lean: isOn ? (beat % 2 ? 1 : -1) * (s.w > 8 ? 2 : 1) : 0 }
  if (dance === 'jumps') return goes(!isOn, high)
  return { ...goes(isOn), side: Math.round(([0, 1.4, 0, -1.4][beat % 4] ?? 0) * (s.w / 8)) }
}

const blinks = (t: number, from: number) => (t + from) % 4.3 > 4.15

export type Player = { c: Canvas; view: View; room: Room; s: Body; cx: number; feet: number }

// Three of the four are the same in every orchestra but for what they play (see
// hooks/bands): each draws its Claude and answers what its instrument has to know,
// where the player is and what the hands do.

// On the left: the bass, the kithara, the round horn or the double bass; `from` is
// when it is heard, if not from when the bass is.
export function bassist({ c, view, room, s, cx, feet }: Player, from = view.bassAt) {
  const pose = moveOf(view, s, { from: view.bassAt, to: view.bandEnd, feet })
  const isPlaying = view.t >= from && view.t < view.bandEnd
  const strum = isPlaying ? view.moves % 2 : 0
  const gaze = view.gaze.others === 'piece' ? 'right' : view.gaze.others
  const { x, top } = claude(c, s, cx, feet, BEHIND, { ...pose, arms: [null, null], gaze, isBlinking: blinks(view.t, 1.3) }, room.hat)
  return { isBig: s.w > 8, isPlaying, strum, x, y: top + (pose.bow ?? 0) }
}

// At the back, on a riser, a stick or a hand up at a time: the drum between its
// cymbals, or two kettledrums.
export function drummer({ c, view, room, s, cx, feet }: Player) {
  const isBig = s.w > 8
  const half = isBig ? 12 : 9
  const [face, edge] = room.riser
  const isPlaying = view.t >= view.drumsAt && view.t < view.drumsEnd
  const hand = isPlaying ? (view.moves % 2 ? 1 : -1) : 0
  const floor = standing(view.H, view.level).feet
  if (floor > feet) {
    c.box(cx - half, feet, 2 * half, floor - feet, face)
    c.box(cx - half, feet, 2 * half, 1, edge)
  }
  const pose = moveOf(view, s, { from: view.drumsAt, to: view.bandEnd, feet, isHidden: true })
  const high = isBig ? 2 : 1
  const { x, top } = claude(c, s, cx, feet, BEHIND, { ...pose, arms: [high * hand, -high * hand], gaze: view.gaze.others, isBlinking: blinks(view.t, 2.1) }, room.hat)
  return { isBig, half, isPlaying, hand, high, x, y: top + (pose.bow ?? 0) + s.armY }
}

// On the right: the keyboard, the double pipe, the water organ or the harpsichord.
export function keyboardist({ c, view, room, s, cx, feet }: Player) {
  const isPlaying = view.t >= view.keysAt && view.t < view.bandEnd
  const step = isPlaying ? view.moves : 0
  const pose = moveOf(view, s, { from: view.keysAt, to: view.bandEnd, feet, isOff: true, isHidden: true })
  const { x, top } = claude(c, s, cx, feet, BEHIND, { ...pose, arms: [null, null], gaze: view.gaze.others, isBlinking: blinks(view.t, 3.2) }, room.hat)
  return { isBig: s.w > 8, isPlaying, step, x, y: top + (pose.bow ?? 0) }
}

// In front, in the light: the singer. His hands go up and down as he sings, over
// his head when the band dances, and at the end the free one waves goodbye; at a
// microphone, but where there were none yet. Answers where his other hand holds
// what comes to it.
export function singer({ c, view, room, s, cx, feet }: Player, isAncient: boolean) {
  const { song, t } = view
  const pose = moveOf(view, s, { from: view.bassAt, to: view.closes, feet, isOff: true, who: 'singer' })
  const beat = Math.floor(view.beats)
  const isIn = t >= view.bassAt && t < view.closes && !view.isStill.singer
  const up = s.w > 8 ? 2 : 1
  const wave = isIn && beat % 2 ? up : 0
  const isLeaving = t >= view.goodbye
  const arms: [number, number] = isLeaving ? [s.armY + (Math.floor(2 * t) % 2 ? 1 : -1), 0] : isIn ? [wave, up - wave] : [0, 0]
  // The head's bow is enough to look at in the songs that have one: there the hands stay up.
  const hands = isIn && view.isDrop && view.asked.dance ? (view.asked.dance === 'headbangs' || beat % 2 ? 1 : -1) : undefined
  const { x, top } = claude(c, s, cx, feet, SKIN, { ...pose, arms, hands, gaze: view.gaze.singer, isBlinking: blinks(t, 0), mouth: mouthAt(song, t), isSmiling: t >= view.smiles }, room.hat)
  const head = top + (pose.bow ?? 0)
  if (!isAncient) {
    // It stays there while he goes to the shelf; and goes down with a head that bows, or
    // it would be over an eye.
    const mx = Math.round(view.at.singer - s.w / 2) + (s.w > 8 ? 1 : -1)
    const my = head + pose.lift + s.mouthY
    c.line(mx, my + 1, mx - 1, feet - 1, 0x4a4a57)
    c.box(mx - 1, my - 1, s.w > 8 ? 3 : 2, 2, 0x2b2b33)
    c.dot(mx, my - 1, 0xb8b8c6)
  }
  // On a small one at the end of the arm, or it would be over his eye.
  return { x: x + (pose.lean ?? 0) + s.w + (s.w > 8 ? Math.floor(s.arm / 2) : s.arm), y: hands ? head - (hands > 0 ? s.arm : s.arm - 1) + 1 : head + s.armY - arms[1] + 1 }
}
