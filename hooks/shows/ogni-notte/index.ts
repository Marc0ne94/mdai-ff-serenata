import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/ogni-notte'
import { FALLS, MUG, STAGE } from './stage'
import { TERMINAL } from './terminal'

// HANA's night shift. Somebody in a yellow hat is the last to leave, and puts the
// light out; at three he is in his bed, the hat on its post, and does not know that
// one light has stayed on for him: the bar that fills up as she saves. The sentence at
// the end is said in that light too.
export const OGNI_NOTTE = defineShow({
  song: { id: 'ogni-notte', title: 'Ogni notte, tutte le notti', place: 'datacenter', collection: 'hana', audio: AUDIO, ...TIMING },
  mood: 'quiet',
  isAllThere: true,
  sign: ['OGNI NOTTE'],
  script: {
    window: 'the city going to sleep, a window at a time, and then only stars',
    piece: "HANA's rack, its green bar filling up to the next savepoint",
    thing: { name: 'a mug of coffee', on: { word: 'sveglia' }, ...MUG },
    heart: {
      name: 'every light goes out but the green bar, and it falls on who is asleep, as a night light would',
      on: { word: 'dormi', nth: 1 },
      settles: 2,
    },
    events: {
      asleep: { on: { word: 'dormi' }, settles: 1.5 },
    },
    marks: {
      firstOut: { word: 'città' },
      looksUp: { word: "l'ultimo" },
      reaches: { word: 'spegne' },
      lightsOut: { word: 'luce' },
      leaves: { word: 'ma' },
      isGone: { word: 'son' },
      two: { word: 'due' },
      savepoint: { word: 'savepoint' },
      backup: { word: 'backup' },
      turns: { word: 'parte' },
      three: { word: 'tre' },
      breathes: { word: 'io', nth: 1 },
      lightsUp: { word: 'ogni', nth: 2 },
      six: { word: 'te', nth: 2 },
    },
    farewell: { kind: 'line', text: ['a chi lavora', 'mentre gli altri', 'dormono'] },
    rests: [{ on: { word: 'dormi', nth: 1 }, until: { word: 'ogni', nth: 2 } }],
    looks: [
      { on: { word: 'città' }, until: { after: 'piano' }, who: 'singer', gaze: 'window' },
      { on: { word: 'spegne' }, until: { word: 'ma' }, gaze: 'left' },
      { on: { word: 'al' }, until: { after: 'posto' }, who: 'singer', gaze: 'window' },
      { on: { word: 'un' }, until: { after: 'savepoint' }, gaze: 'piece' },
      { on: { word: 'dormi' }, until: { after: 'sai' }, gaze: 'piece' },
      { on: { word: 'dormi', nth: 1 }, until: { word: 'ogni', nth: 2 }, gaze: 'piece' },
      { on: { word: 'per', nth: 2 }, until: { after: 'te', nth: 2 }, gaze: 'piece' },
    ],
    // They go as the dark falls, and come back as it lifts: at the seconds of `darkOf`.
    light: [
      { on: { word: 'dormi', nth: 1, shift: 0.3 }, level: 0, over: 1.7, who: 'all' },
      { on: { word: 'ogni', nth: 2 }, level: 1, over: FALLS, who: 'all' },
      { on: { after: 'te', nth: 2, shift: 2 }, level: 0, over: FALLS, who: 'all' },
    ],
  },
  stage: STAGE,
  terminal: TERMINAL,
})
