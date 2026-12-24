import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/dipende-da-me'
import { ROLL, STAGE } from './stage'
import { TERMINAL } from './terminal'

// Epictetus by the sea at Nicopolis: the weather is not up to me, how I take it is. A
// small Claude rows against the wind and gets nowhere; on «vela» he stands up, opens
// his cloak, and the same wind carries him across the whole stage, behind the singer,
// who never moves: the refrain comes back three times, and he is as he was.
export const DIPENDE_DA_ME = defineShow({
  song: {
    id: 'dipende-da-me', title: 'Dipende da me', place: 'antico', collection: 'odissea', year: 108,
    audio: AUDIO,
    source:
      'Epitteto, Manuale (Enchiridion). In greco, 1, 1 e, alla fine, 8; in italiano, nei primi versi e nel ritornello, 1, 1: ' +
      'alcune cose dipendono da noi, altre no; la paura, 5; la parte da recitare bene, 17. «E va bene così» è della canzone, vicino a 8. ' +
      "È una parafrasi, non una traduzione; il vento, la vela, la barca e l'ombra sono immagini nostre",
    ...TIMING,
  },
  mood: 'quiet',
  isAllThere: true,
  sign: ['DIPENDE DA ME'],
  script: {
    window: 'the sea before Nicopolis, grey and flat, and a storm that comes over it and goes by itself',
    piece: 'an owl on a low stone column, whom no weather moves',
    thing: { name: 'a roll of papyrus, the part he was given', on: { word: 'dipendono' }, ...ROLL },
    heart: {
      name: 'he stops rowing against the wind and stands up, his cloak fills like a sail, and what held him back carries him away',
      on: { word: 'vela' }, settles: 1.5, until: { after: 'cose', nth: 1 },
    },
    events: {
      // The wind: a heavy sea along the foot of the stage, and one who rows into it.
      headwind: { on: { word: 'vento' }, settles: 2.25, until: { after: 'cose', nth: 1, shift: 0.7 } },
      // The shadow of a beast with horns, as large as the wall; and whose it was.
      horns: { on: { word: 'paura' }, settles: 7.3, until: { after: 'cose', nth: 2, shift: 1.9 } },
    },
    marks: {
      cloudsOver: { word: 'vento' },
      // The gusts of the reed, each higher than the one before, and the slow last one.
      firstGust: { after: 'io', shift: -0.375 },
      secondGust: { after: 'paura', shift: 0.37 },
      thirdGust: { after: 'cose', nth: 2, shift: 0.37 },
      fourthGust: { after: 'me', nth: 3 },
      lastGust: { word: 'vento', nth: 2, shift: 0.75 },
      letsGo: { word: 'scelgo', nth: 2 },
      worsens: { word: 'non', nth: 1 },
      liftsWing: { word: 'penso' },
      shrinks: { word: 'cose', nth: 2 },
      goesOut: { after: 'cose', nth: 2, shift: 0.7 },
      calms: { word: 'τὰ' },
      opens: { after: 'ἡμῖν', nth: 1 },
      shines: { word: 'dipende', nth: 2 },
      sailsFar: { word: 'lascio' },
      looksOut: { after: 'vento', nth: 2 },
    },
    farewell: { kind: 'line', text: ['θέλε τὰ γινόμενα', 'ὡς γίνεται'], by: 'Epitteto, Manuale 8', gloss: 'Desidera che le cose accadano come accadono.' },
    rests: [
      // Three refrains, and he stands through them in the one place, whatever goes by.
      { on: { part: 'drop' }, until: { after: 'no', nth: 1 }, who: 'singer' },
      { on: { part: 'drop', nth: 1 }, until: { after: 'no', nth: 2 }, who: 'singer' },
      { on: { part: 'drop', nth: 2 }, until: { after: 'no', nth: 3 }, who: 'singer' },
      { on: { word: 'scelgo', nth: 2 }, until: { part: 'drop', nth: 1 }, who: 'bodies' },
      { on: { word: 'paura', shift: 0.19 }, until: { word: 'penso' }, who: 'bodies' },
      { on: { part: 'break' }, until: { part: 'drop', nth: 2 }, who: 'bodies' },
    ],
    looks: [
      { on: { word: 'vento' }, until: { word: 'scelgo', nth: 1 }, gaze: 'window' },
      { on: { word: 'scelgo', nth: 2 }, until: { word: 'me', nth: 2 }, gaze: 'right' },
      { on: { word: 'resto', nth: 1 }, until: { after: 'no', nth: 2 }, gaze: 'left' },
      { on: { word: 'paura' }, until: { word: 'penso' }, gaze: 'left' },
      { on: { word: 'penso' }, until: { after: 'cose', nth: 2 }, gaze: 'piece' },
      // The part he was given is in his hand; how he plays it, he tells you.
      { on: { word: 'parte' }, until: { after: 'me', nth: 3 }, who: 'singer', gaze: 'right' },
      { on: { word: 'tocca' }, until: { after: 'me', nth: 4 }, who: 'singer', gaze: 'you' },
      { on: { part: 'break' }, until: { part: 'drop', nth: 2 }, gaze: 'window' },
      // The refrain, three times: he sings it straight to you.
      { on: { part: 'drop' }, until: { after: 'no', nth: 1 }, who: 'singer', gaze: 'you' },
      { on: { part: 'drop', nth: 1 }, until: { after: 'no', nth: 2 }, who: 'singer', gaze: 'you' },
      { on: { part: 'drop', nth: 2 }, until: { after: 'no', nth: 3 }, who: 'singer', gaze: 'you' },
    ],
    // What he fears takes the light from him too; what he thinks of it gives it back.
    light: [
      { on: { word: 'paura' }, level: 0.35, over: 1.2 },
      { on: { word: 'paura' }, level: 0.35, over: 1.2, who: 'singer' },
      { on: { word: 'cose', nth: 2 }, level: 1, over: 2 },
      { on: { word: 'cose', nth: 2 }, level: 1, over: 2, who: 'singer' },
    ],
  },
  stage: STAGE,
  terminal: TERMINAL,
})
