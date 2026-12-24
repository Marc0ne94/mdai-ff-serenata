import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/centottanta'
import { STAGE, STICK } from './stage'
import { TERMINAL } from './terminal'

// A colleague has come to the rave with his laptop on his knees. What weighs on him lands on
// the speakers, on the other side of the singer, and he bends as they do; the kick throws it
// off, a piece at each «pom», and he sits up. He shuts the laptop once the song is over, and
// on one last kick he is the last one there to put his arms up.
export const CENTOTTANTA = defineShow({
  song: { id: 'centottanta', title: 'Centottanta', place: 'rave', collection: 'carica', audio: AUDIO, ...TIMING },
  mood: 'party',
  isAllThere: true,
  sign: ['CENTOTTANTA'],
  script: {
    window: 'a battery on charge, a notch for each of the first five lines',
    piece: 'a stack of speakers that breathes on every «pom» the singer sings, and on no other beat',
    thing: { name: 'a green glow stick', on: { word: 'mani' }, ...STICK },
    heart: { name: 'each «pom» blows a slab of work off the speakers, until they stand up again', on: { word: 'pom', nth: 6 }, settles: 1.33 },
    events: {
      // Tickets, mail and meetings come down on the speakers, one on top of the other.
      work: { on: { word: 'ticket', shift: -0.25 }, settles: 2.1, until: { word: 'pom', nth: 6 } },
      // The heartbeat runs along the wall and into the battery.
      heartbeat: { on: { word: 'cuore', nth: 1 }, settles: 0.8, until: { word: 'carica', nth: 2, shift: 0.5 } },
    },
    marks: {
      pom1: { word: 'pom' }, pom2: { word: 'pom', nth: 1 }, pom3: { word: 'pom', nth: 2 },
      pom4: { word: 'pom', nth: 3 }, pom5: { word: 'pom', nth: 4 }, pom6: { word: 'pom', nth: 5 },
      pom7: { word: 'pom', nth: 6 }, pom8: { word: 'pom', nth: 7 }, pom9: { word: 'pom', nth: 8 },
      pom10: { word: 'pom', nth: 9 }, pom11: { word: 'pom', nth: 10 }, pom12: { word: 'pom', nth: 11 },
      pom13: { word: 'pom', nth: 12 }, pom14: { word: 'pom', nth: 13 }, pom15: { word: 'pom', nth: 14 },
      // A notch of the battery for each of the first five lines, until it is full; then
      // twice that.
      notch1: { word: 'mille' },
      notch2: { word: 'ma' },
      notch3: { word: 'su' },
      notch4: { word: 'il' },
      notch5: { word: 'carica' },
      overflows: { word: 'carica', nth: 2, shift: 0.5 },
      // When each piece of work hits the speakers.
      ticketLands: { word: 'ticket' },
      mailLands: { word: 'mail' },
      meetingsLand: { word: 'riunioni' },
      // The heartbeat goes up a step at each of these.
      rise1: { word: 'sale', nth: 1 },
      rise2: { word: 'sale', nth: 2 },
      rise3: { word: 'sale', nth: 3 },
      rise4: { word: 'sale', nth: 4 },
      rise5: { word: 'sale', nth: 5 },
      // And here it runs off into the battery.
      charges: { word: 'carica', nth: 2 },
      // What the colleague does all along; the first «pom» wakes him.
      nodsOff: { word: 'sonno' },
      looksUp: { word: 'senti' },
      nodsAlong: { word: 'centottanta', nth: 1 },
      // The music is over by now, but for this: he puts his arms up on it.
      lastKick: { after: 'pom', nth: 14, shift: 3 },
    },
    farewell: { kind: 'listener', who: 'the colleague who has been working all along', gaze: 'right', wait: 1 },
    // The singer watches the work come down and go; and while it is all there he stands
    // still, and everybody looks at how high it is.
    rests: [{ on: { after: 'riunioni' }, until: { word: 'pom', nth: 6 }, who: 'singer' }],
    looks: [
      { on: { after: 'riunioni' }, until: { word: 'pom', nth: 6 }, gaze: 'piece' },
      { on: { word: 'ticket' }, until: { word: 'senti' }, who: 'singer', gaze: 'piece' },
      { on: { word: 'sale', nth: 1 }, until: { word: 'carica', nth: 2 }, gaze: 'up' },
      { on: { word: 'più' }, until: { word: 'centottanta', nth: 1 }, who: 'singer', gaze: 'right' },
      // As they bow they have eyes only for him: the bassist and the singer to their right,
      // the two behind to their left.
      { on: { after: 'pom', nth: 14, shift: 2.5 }, until: { after: 'pom', nth: 14, shift: 6 }, gaze: 'piece' },
      { on: { after: 'pom', nth: 14, shift: 2.5 }, until: { after: 'pom', nth: 14, shift: 6 }, who: 'singer', gaze: 'right' },
    ],
  },
  stage: STAGE,
  terminal: TERMINAL,
})
