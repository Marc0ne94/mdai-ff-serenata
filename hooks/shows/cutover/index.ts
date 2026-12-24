import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/cutover'
import { CAN, STAGE } from './stage'
import { TERMINAL } from './terminal'

// The night a system goes into production, at 190. There is one queue of crates in
// front of one gate, and whatever happens happens to it: it moves up a crate a word;
// it stops dead, and everybody with it, until the lever falls; then it runs, until
// there is none left, and it is morning.
export const CUTOVER = defineShow({
  song: { id: 'cutover', title: 'Cutover', place: 'rave', collection: 'carica', audio: AUDIO, ...TIMING },
  mood: 'party',
  isAllThere: true,
  sign: ['CUTOVER'],
  script: {
    window: 'the production system at three in the morning, its log and its import bar',
    piece: 'the switch to production, its lever up',
    thing: { name: 'a can of energy drink', on: { word: 'finito' }, ...CAN },
    heart: { name: 'the whole queue turns red and everything stands still; then the lever falls, and the same crates turn green and run', on: { word: 'tutto' }, settles: 5.7 },
    events: {
      // One crate alone, the one at the gate, is refused.
      failure: { on: { word: 'otto' }, settles: 0.5, until: { word: 'riprovo' } },
      // Nine crates come down on the empty belt, a letter each.
      siamoLive: { on: { word: 'siamo' }, settles: 1.4 },
      // The shutter goes up on the morning.
      dawn: { on: { word: 'buongiorno' }, settles: 3.5 },
    },
    marks: {
      // One crate more goes in at each of these.
      step1: { word: 'uno' },
      step2: { word: 'uno', nth: 1 },
      step3: { word: 'import' },
      step4: { word: 'import', nth: 1 },
      step5: { word: 'riprovo' },
      step6: { word: 'riprovo', nth: 1 },
      step7: { word: 'ancora' },
      // First the lever, then the crates, then the band.
      leverFalls: { word: 'cutover' },
      queueRuns: { word: 'cutover', shift: 0.25 },
      bandReturns: { word: 'cutover', shift: 0.631 },
      allClear: { word: 'zero' },
      queueSlows: { part: 'break', nth: 1 },
      queueSpeeds: { part: 'drop', nth: 1 },
      beltIsEmpty: { word: 'cutover', nth: 5 },
      liveFalls: { word: 'live' },
    },
    // The can stands on the shelf on the last kick of the drum.
    farewell: { kind: 'shelf', wait: 1.8 },
    // Nobody breathes, and all eyes are on the lever.
    rests: [{ on: { word: 'tutto' }, until: { word: 'cutover', shift: 0.631 } }],
    looks: [{ on: { word: 'tutto' }, until: { word: 'cutover', shift: 0.631 }, gaze: 'piece' }],
    // The side beams go out as everything stops, and come back with the band; in the
    // morning nobody needs them.
    light: [
      { on: { word: 'tutto' }, level: 0, over: 0.6 },
      { on: { word: 'cutover', shift: 0.631 }, level: 1, over: 0.3 },
      { on: { word: 'buongiorno' }, level: 0, over: 0.6 },
    ],
    // From there on it is the crates that say it.
    signOut: { word: 'siamo' },
  },
  stage: STAGE,
  terminal: TERMINAL,
})
