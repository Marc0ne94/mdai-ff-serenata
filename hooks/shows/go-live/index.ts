import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/go-live'
import { HUSH, PHONE, STAGE } from './stage'
import { TERMINAL } from './terminal'

// The night a system goes live. Three neon signs hang over the band from the first
// second, the stops a change goes through: DEV, QAS, PRD. All night they are read as
// work; then, one by one, they turn over, and what was painted on their backs all
// along is an invitation: a coffee, tomorrow, with you.
export const GO_LIVE = defineShow({
  // The id is not the folder's name: whoever has the plugin has this one saved already.
  song: { id: 'canzone-3', title: 'Go-live', place: 'club', collection: 'hana', audio: AUDIO, ...TIMING },
  mood: 'quiet',
  isAllThere: true,
  sign: ['GO-LIVE'],
  script: {
    window: 'a traffic light in the rain, red until everything is green',
    piece: 'a calendar on an easel, a page turned with every line, down to the day',
    thing: { name: 'a telephone, with the client on it', on: { word: 'telefono' }, ...PHONE },
    heart: { name: 'the three signs of the work turn over, and on the back they say: a coffee with you', on: { word: 'caffè', shift: -0.16 }, settles: 3.6 },
    events: {
      // It takes the change from one system to the next, once, and is gone.
      lorry: { on: { word: 'dal', shift: -0.3 }, settles: 4.5, until: { after: 'produzione' } },
    },
    marks: {
      // The page that says so is on top from here.
      four: { word: 'go-live' },
      three: { word: 'dal' },
      two: { word: 'il' },
      one: { word: 'e', nth: 1 },
      go: { word: 'go-live', nth: 2 },
      // They shout it again, and the day is ringed.
      ringed: { word: 'go-live', nth: 3 },
      // The lorry is under each sign.
      dev: { word: 'dev' },
      qas: { word: 'qas' },
      prd: { word: 'produzione' },
      green: { word: 'verde' },
      // Almost half a turn before its word, as the heart is: the side that says the word
      // opens as it is sung.
      with: { word: 'con', shift: -0.16 },
      you: { word: 'te', shift: -0.16 },
    },
    // Tonight it does not ring any more.
    farewell: { kind: 'shelf' },
    rests: [
      // «Does it go?»: nobody breathes, from the bar the question is in.
      { on: { word: 'allora', shift: -0.36 }, until: { after: 'va', nth: 1 }, who: 'bodies' },
      // «It is done»: and nobody moves again until the last word is over.
      { on: { after: 'andata' }, until: { part: 'outro' }, who: 'bodies' },
    ],
    looks: [
      // The lorry goes by.
      { on: { word: 'dev' }, until: { word: 'qas' }, gaze: 'left' },
      { on: { word: 'produzione' }, until: { after: 'produzione' }, gaze: 'right' },
      { on: { word: 'telefono' }, until: { word: 'allora' }, who: 'singer', gaze: 'right' },
      { on: { word: 'allora' }, until: { after: 'va', nth: 1 }, gaze: 'window' },
      { on: { word: 'verde' }, until: { after: 'ormai' }, gaze: 'window' },
      { on: { word: 'go-live', nth: 2 }, until: { after: 'go-live', nth: 3 }, who: 'singer', gaze: 'piece' },
      // From sign to sign, and after the last one to you.
      { on: { word: 'caffè' }, until: { word: 'te' }, gaze: 'left' },
      { on: { word: 'te' }, until: { word: 'te', shift: 0.9 }, gaze: 'right' },
    ],
    light: [{ on: { after: 'andata' }, level: 0.3, over: HUSH }],
    // The song's name hangs between two of the signs: out of the way of what they say.
    signOut: { after: 'andata' },
  },
  stage: STAGE,
  terminal: TERMINAL,
})
