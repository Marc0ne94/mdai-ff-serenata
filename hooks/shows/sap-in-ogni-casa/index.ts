import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/sap-in-ogni-casa'
import { KEY, STAGE } from './stage'
import { TERMINAL } from './terminal'

// Every company has SAP already; at home there is only chaos. «Why not at home?» And
// the house takes it at its word: her shutters open, she has two eyes, and from there
// on she watches whatever is brought in, and then you. She is not the only one in the
// street.
export const SAP_IN_OGNI_CASA = defineShow({
  song: { id: 'sap-in-ogni-casa', title: 'SAP in ogni casa', place: 'serata', collection: 'mdo', audio: AUDIO, ...TIMING },
  mood: 'party',
  isAllThere: true,
  sign: ['SAP IN OGNI CASA', 'SAP AT HOME'],
  dance: 'headbangs',
  script: {
    window: 'the list of what runs at home, lit a line at a time',
    piece: 'a small house asleep, her shutters closed, breathing smoke',
    thing: { name: 'the key of the house', on: { word: 'casa' }, ...KEY },
    heart: {
      name: 'the shutters open and the house has two eyes: she looks left, she looks right, she looks at you; a sign lands on her roof, and she smiles',
      on: { word: 'casa', nth: 1 },
      settles: 3.6,
    },
    events: {
      // It slides in and stops, heavy; what it is doing is written on its door.
      fridge: { on: { word: 'frigo' }, settles: 1.5, until: { after: 's4' } },
      // It stops a step before the fridge, and is the one thing that goes round.
      washer: { on: { word: 'lavatrice' }, settles: 1.5, until: { after: 's4' } },
      // He runs in, a rocket on his back, and lands on the roof.
      dog: { on: { word: 'cane' }, settles: 3 },
      // Five more houses, dark, behind the band; there is a sign for each.
      street: { on: { word: 'sap', nth: 9, shift: -0.3 }, settles: 1.3 },
    },
    marks: {
      // The last puff of smoke before the question.
      holdsBreath: { word: 'caos' },
      looksLeft: { word: 'perché', nth: 1 },
      looksRight: { word: 'no' },
      looksAtYou: { word: 'no', shift: 0.55 },
      looksUp: { word: 'sap', nth: 1 },
      signLands: { word: 'home' },
      smiles: { word: 'home', shift: 0.25 },
      seesFridge: { word: 'frigo', shift: 0.2 },
      runsMrp: { word: "l'mrp" },
      wonders: { word: 'sap', nth: 3 },
      needsFood: { word: 'spesa' },
      readsTag: { word: 'approvazione' },
      washes: { word: 'lavatrice' },
      goesRound: { word: 'workflow' },
      approves: { word: 'approva' },
      readsMortgage: { word: 'mutuo' },
      monthEnds: { after: 'mese' },
      seesDog: { word: 'cane' },
      followsDog: { word: 'golive' },
      asksYou: { word: 'casa', nth: 2 },
      winks: { word: 'no', nth: 1 },
      readsPocketMoney: { word: 'paghetta' },
      isPaid: { after: 'payroll' },
      seesThemOff: { word: 'tutta' },
      isDone: { word: 's4' },
      eyesOpen: { word: 'home', nth: 8 },
      looksBack: { word: 'sap', nth: 10 },
      looksAcross: { word: 'home', nth: 9 },
      endsWithYou: { word: 'clauddino', nth: 1 },
      // While the band, with their heads down, take their bow.
      allWink: { after: 'mdo', nth: 1, shift: 3.6 },
    },
    // Little is left after the last word: he puts the key down at once.
    farewell: { kind: 'shelf', wait: 0 },
    // Nobody moves before the question, nor until the sign has landed.
    rests: [
      { on: { word: 'caos', shift: 0.37 }, until: { word: 'perché' }, who: 'bodies' },
      { on: { word: 'perché' }, until: { word: 'home' } },
    ],
    // They turn to her once her eyes are open, and to the roof when the dog lands.
    looks: [
      { on: { word: 'casa', nth: 1, shift: 0.45 }, until: { word: 'home', shift: 0.6 }, gaze: 'piece' },
      { on: { word: 'golive', shift: 0.9 }, until: { word: 'casa', nth: 2 }, gaze: 'piece' },
    ],
    light: [
      { on: { word: 'casa', nth: 1 }, level: 0.2, over: 0.6 },
      { on: { word: 'home' }, level: 1, over: 0.4 },
    ],
  },
  stage: STAGE,
  terminal: TERMINAL,
})
