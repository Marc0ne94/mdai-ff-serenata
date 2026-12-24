import { expect, test } from 'claude-code/testing'

import type { Show } from '../hooks/engine/contract'
import { timelineOf } from '../hooks/engine/script'
import { SHOWS } from '../hooks/shows'
import type { Measure } from './motion'
import type { Rule, Told } from './rules'
import { asToldOnly, canBeRead, emptyAround, endsAfter, farewellOnly, fewEvents, inCommon, inTheTerminal, onItsWord, onTheStage, quietEnough, SIZES, tell, threeThings } from './rules'
import { SLOW } from './session'

// The rules of a show (see rules.ts), on every one of them; the last test gives each
// rule what it is there to catch.
const RULES = [threeThings, onItsWord, endsAfter, fewEvents, emptyAround, asToldOnly, farewellOnly, quietEnough, onTheStage, inTheTerminal, canBeRead]

// Telling a show takes most of the time: a test for each, that one more song makes none
// of them longer.
for (const show of SHOWS) {
  test(`${show.song.id} keeps to the rules of a show`, SLOW, () => {
    const told = tell(show)
    for (const rule of RULES) expect(rule(told), rule.name).toEqual([])
  })
}

test('two songs have nothing in common on their stages', () => {
  expect(inCommon(SHOWS)).toEqual([])
})

test('each rule catches what it is there for, and lets the rest be', SLOW, () => {
  const known = (id: string) => tell(SHOWS.find(({ song }) => song.id === id)!)
  const [serenata, odissea] = [known('serenata'), known('odissea')]
  const { script, stage, terminal } = serenata.show
  const { heart, farewell } = timelineOf(serenata.show)
  // The same show with something else in its script, or in what is found on its stage.
  const told = (other: Partial<Show['script']>, one = serenata): Told => ({ ...one, show: { ...one.show, script: { ...one.show.script, ...other } } })
  const found = (other: Partial<Measure>, one = serenata): Told => ({ ...one, found: { ...one.found, ...other } })
  const moving = (...many: number[]) => found({ moving: many.map(n => ({ many: n, names: ['a thing'] })) })
  const coming = (times: readonly number[], one = serenata) => found({ comes: times.map(t => ({ t, names: ['a thing'] })) }, one)
  const seconds = (many: number, n: number) => Array.from({ length: many }, () => n)
  const inTerminal = (other: Partial<Show['terminal']>) => ({ ...serenata, show: { ...serenata.show, terminal: { ...terminal, ...other } } })
  const heartless = inTerminal({ heart: {} })
  // A word written up there, over the stage, or on the wall behind the singer; and one that
  // comes in from the edge when the song is nearly over.
  const written = (row: number, share: number) => inTerminal({ heart: { back: (_, { W }) => [{ row, x: Math.round(share * W), text: 'nessuno', color: 0xffffff, isBehind: true }] } })
  const comesLate = inTerminal({ heart: { back: (_, { W, t }) => [{ row: 0, x: t < 51 ? W - 3 : 9, text: 'nessuno', color: 0xffffff }] } })
  const wrong: [Rule, Told[]][] = [
    [onItsWord, [
      told({ thing: { ...script.thing, on: { word: 'mano', shift: 0.6 } } }),
      told({ heart: { ...script.heart, on: { part: 'drop' } } }),
      told({ heart: { ...odissea.show.script.heart, on: { word: 'itaca', shift: -0.2 } } }, odissea),
    ]],
    [endsAfter, [
      told({ rests: [{ on: { word: 'canto', nth: 3 }, until: { word: 'canto' } }] }),
      told({ looks: [{ on: { word: 'fiore', nth: 2 }, until: { after: 'fiore' }, gaze: 'window' }] }),
    ]],
    [fewEvents, [
      told({ events: { ...script.events, two: { on: { word: 'qualcuno' }, settles: 1 } } }),
      told({ events: { neighbour: { on: { word: 'canto' }, settles: 9 } } }),
      told({ light: [...(script.light ?? []), { on: { word: 'fiore' }, level: 1 }] }),
      told({ heart: { ...script.heart, settles: 30 } }),
    ]],
    [emptyAround, [told({ events: { neighbour: { on: { word: 'fiore', nth: 1 }, settles: 1 } } }), coming([heart.from - 1]), coming([heart.settled + 1])]],
    [asToldOnly, [coming([6]), coming(Object.values(timelineOf(odissea.show).marks), odissea)]],
    [farewellOnly, [coming([farewell - 2]), coming([farewell, farewell + 2]), told({ farewell: { ...script.farewell, wait: 9 } })]],
    [quietEnough, [moving(...seconds(20, 5), ...seconds(19, 1)), moving(...seconds(6, 1), 5, ...seconds(7, 1), 5, ...seconds(6, 1)), moving(...seconds(50, 0), 10)]],
    [threeThings, [
      told({ window: '' }),
      told({ thing: { ...script.thing, pixels: [...script.thing.pixels.slice(1), '.........'] }, farewell: { kind: 'shelf' } }),
      { ...serenata, show: { ...serenata.show, stage: { ...stage, window: () => '<g/>' } } },
      { ...serenata, svg: serenata.svg.replace('id="thing"', 'id="thing" opacity="0"') },
    ]],
    [onTheStage, [
      { ...serenata, svg: serenata.svg.replace('id="heart-back"', 'id="heart-back" display="none"') },
      told({ farewell: { kind: 'line', text: ['nobody wrote it'] } }),
      told({ farewell: { kind: 'shelf' } }),
    ]],
    [inTheTerminal, [
      heartless,
      inTerminal({ events: { neighbour: {} } }),
      told({ farewell: { kind: 'listener', who: 'nobody', gaze: 'left' } }, odissea),
      told({ farewell: { kind: 'shelf' } }, inTerminal({ thing: { ...terminal.thing, rows: ['.'] } })),
    ]],
    [canBeRead, [written(-1, 0.3), written(1, 0.98), written(3, 0.5), comesLate]],
  ]
  for (const [rule, samples] of wrong) samples.forEach((sample, i) => expect(rule(sample), `let through: ${rule.name}, sample ${i + 1}`).not.toEqual([]))
  for (const right of [moving(...seconds(8, 4), ...seconds(8, 9)), moving(...seconds(54, 0))]) expect(quietEnough(right)).toEqual([])
  expect(asToldOnly(coming([11.2, 14.4, 25.5, 32, 50.2]))).toEqual([])
  // At every size: the notes, that make room for the heart, do not stand in for it.
  expect(inTheTerminal(heartless)).toHaveLength(SIZES.length)
  expect(inCommon([serenata.show, odissea.show, serenata.show]).length).toBeGreaterThan(9)
})
