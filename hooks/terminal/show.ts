import { askedOf } from '../engine/asked'
import type { Moment, Paint, Paints, Show } from '../engine/contract'
import { always, castOf, closingOf, scenesOf } from '../engine/script'
import type { Painter, Performance, Plane } from './stage'

// A show, ready for the terminal's stage: the same scenes as on the desktop's,
// each painted from its moment to the end of it, and in no other. What lasts as long as
// the song is in its last frame too.
export function played(show: Show): Performance {
  const { song, sign, script, terminal } = show
  const cast = castOf(show, always(song))
  const scenes = scenesOf<Paints>(show, terminal)
  const isOn = (t: number, { from, to }: Moment) => t >= from && (t < to || to === song.duration)
  const whole = (paint: Paint | undefined): Painter => (c, view) => paint?.(c, view, cast) ?? []
  const plane = (which: Plane): Painter => (c, view) => scenes.flatMap(({ act, cast }) => (isOn(view.t, cast.at) ? act[which]?.(c, view, cast) ?? [] : []))
  return {
    asked: askedOf(show),
    sign,
    farewell: script.farewell,
    closing: closingOf(show),
    thing: terminal.thing,
    wall: (c, view, room) => {
      const beyond = whole(terminal.beyond)(c, view)
      room.room(c, view)
      return [...beyond, ...whole(terminal.window)(c, view), ...plane('window')(c, view)]
    },
    piece: whole(terminal.piece),
    scenes: plane,
    hidesSign: view => terminal.hidesSign?.(view, cast) ?? false,
  }
}
