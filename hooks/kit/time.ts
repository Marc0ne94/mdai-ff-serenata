import type { Part, Section, Timing } from '../engine/contract'

// The song's time, as the drawings read it: its sections, and how far along
// something is. All of it in seconds from the start of the audio.

// Where something is, or how much of it there is, at one of its seconds.
export type Point<Value = number> = readonly [at: number, value: Value]

// The sections of one part, in order.
export const partsOf = (song: Timing, part: Part) => song.sections.filter(s => s.part === part)

// Whether anybody sings in a section.
export const isSung = (song: Timing, { start, end }: Section) => song.lines.some(line => line.start > start - 0.01 && line.start < end - 0.01)

// ---------- how far along ----------

// A share of something: nothing at the least, all of it at the most.
export const clamped = (u: number) => Math.min(1, Math.max(0, u))
// How far something is that takes so long, from a second on, evenly; and one that
// starts and stops gently, `u` of the time it takes having gone.
export const ramp = (t: number, from: number, took: number) => clamped((t - from) / took)
export const softly = (u: number) => u * u * (3 - 2 * u)
// What is `u` of the way from one number to another.
export const toward = (from: number, to: number, u: number) => from + (to - from) * u

// Where something is that goes from one stop to the next, each a second of the song and
// its place then: evenly, or as `ease` says.
export function between(t: number, stops: readonly Point[], ease = (u: number) => u) {
  const next = stops.findIndex(([at]) => at > t)
  const [from, to] = [stops[next - 1], stops[next]]
  if (!from || !to) return (next < 0 ? stops.at(-1) : stops[0])?.[1] ?? 0
  return toward(from[1], to[1], ease(ramp(t, from[0], to[0] - from[0])))
}
// The stops of one thing alone, on a way whose stops say more than one: each a second, and
// then where it is from the left, how high, how much it tilts.
export const track = (way: readonly (readonly [at: number, ...values: number[]])[], which: number) => way.map(stop => [stop[0], stop[which] ?? 0] as const)
// What is on, of some things that take each other's place, each from its second: or
// `before`, when it is not yet time for the first.
export const onNow = <Value, Before>(t: number, stops: readonly Point<Value>[], before: Before) => stops.findLast(([at]) => t >= at)?.[1] ?? before
