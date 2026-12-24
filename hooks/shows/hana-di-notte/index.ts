import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/hana-di-notte'
import { CLOCK, STAGE } from './stage'
import { TERMINAL } from './terminal'

// One night in a room of machines: everybody sleeps, and she works. All night long
// there is a wall behind the singer; then its racks roll apart, and it was not a
// wall: the sun comes up over the city, and the report is done.
export const HANA_DI_NOTTE = defineShow({
  song: { id: 'hana-di-notte', title: 'HANA di notte', place: 'datacenter', collection: 'hana', audio: AUDIO, ...TIMING },
  mood: 'quiet',
  isAllThere: true,
  sign: ['HANA DI NOTTE'],
  script: {
    window: 'a house across the street, one office with its light on, and who works in it',
    piece: 'the server, asleep, then at work: its memory rises and sinks as if she breathed, and in the morning it is the report',
    thing: { name: 'a red alarm clock', on: { word: 'dorme' }, ...CLOCK },
    heart: { name: 'the racks in the middle roll apart, and the sun comes up behind the singer, over the city', on: { word: "all'alba" }, settles: 5 },
    events: {
      // The data leave the server and go across the room as fireflies do.
      flight: { on: { word: 'volano' }, settles: 4.4, until: { word: 'il', shift: -0.1 } },
    },
    marks: {
      wakes: { word: 'accesa' },
      fills: { word: 'tutto' },
      isFull: { word: 'memoria', nth: 2 },
      isDone: { word: 'report' },
      sleeps: { after: 'te', shift: 3.6 },
    },
    farewell: { kind: 'shelf' },
    rests: [{ on: { word: 'tutto', nth: 1 }, until: { part: 'outro', edge: 'end' }, who: 'bodies' }],
    looks: [
      { on: { word: 'accesa' }, until: { word: 'i' }, gaze: 'piece' },
      { on: { word: 'volano' }, until: { after: 'leggeri' }, gaze: 'up' },
      { on: { word: 'lei' }, until: { after: 'lavora' }, gaze: 'piece' },
      { on: { word: "all'alba" }, until: { after: 'te' }, gaze: 'piece' },
      { on: { word: "all'alba" }, until: { after: 'te' }, who: 'singer', gaze: 'you' },
    ],
    light: [
      { on: { word: 'tutto' }, level: 0.33, over: 2 },
      { on: { word: "all'alba" }, level: 0.1, over: 3 },
      // The sun is behind him: no lamp is brighter.
      { on: { word: "all'alba" }, level: 0, over: 3, who: 'singer' },
    ],
    opens: { word: "all'alba" },
    // Nothing hangs before the sun.
    signOut: { word: "all'alba" },
  },
  stage: STAGE,
  terminal: TERMINAL,
})
