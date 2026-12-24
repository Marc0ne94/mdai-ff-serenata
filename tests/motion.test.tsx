import { expect, test } from 'claude-code/testing'

import { isSeen, measure } from './motion'

// The meter the rules of a show go by (see motion.ts), on drawings small enough to
// count by eye.

const stage = (...inside: string[]) => `<svg><defs><clipPath id="hole"><path d="M0 0h50v50h-50z"/></clipPath></defs><g id="part-back">${inside.join('')}</g></svg>`
const group = (attrs: string, ...inside: string[]) => `<g ${attrs}>${inside.join('')}</g>`
const square = (size: number, x = 100, inside = '') => `<rect x="${x}" y="100" width="${size}" height="${size}">${inside}</rect>`
const slides = (values: string, dur: number, attrs = 'repeatCount="indefinite"') => `<animateTransform attributeName="transform" type="translate" values="${values}" dur="${dur}s" ${attrs}/>`
const fades = (dur: number, begin = 0) => `<animate attributeName="opacity" values="0;1" dur="${dur}s" begin="${begin}s" fill="freeze"/>`

test('what is on the move is counted once, and only when it is seen to move', () => {
  const inThree = (...inside: string[]) => measure(stage(...inside), 3).moving.map(({ many }) => many)
  const goes = slides('0 0;30 0', 3)
  expect(inThree(group('', goes, square(30)))).toEqual([1, 1, 1])
  expect(inThree(group('', goes, square(30)), group('', goes, square(30)))).toEqual([2, 2, 2])
  // What stands in it goes with it; a swarm of small things is one thing.
  expect(inThree(group('', goes, square(30), group('', slides('0 0;0 9;0 0', 0.5), square(20))))).toEqual([1, 1, 1])
  expect(inThree(group('', goes, square(5)), group('', goes, square(5)), group('', goes, square(5)))).toEqual([1, 1, 1])
  // One that turns; one that gets wider; one drawn in lines alone; one that stops after a
  // second.
  expect(inThree(group('', '<animateTransform attributeName="transform" type="rotate" values="0;90" dur="3s"/>', square(30)))).toEqual([1, 1, 1])
  expect(inThree(square(30, 100, '<animate attributeName="width" values="30;60" dur="3s"/>'))).toEqual([1, 1, 1])
  expect(inThree(group('', goes, '<path d="M100 100h30v30" fill="none" stroke="#fff"/>'))).toEqual([1, 1, 1])
  expect(inThree(group('', slides('0 0;30 0', 1, 'fill="freeze"'), square(30)))).toEqual([1, 0, 0])
  // Too slow to tell, hidden, outside of what it is cut by, off the stage; or it only fades.
  expect(inThree(group('', slides('0 0;2 0', 3, 'fill="freeze"'), square(30)))).toEqual([0, 0, 0])
  expect(inThree(group('opacity="0"', group('', goes, square(30))))).toEqual([0, 0, 0])
  expect(inThree(group('clip-path="url(#hole)"', group('', goes, square(30))))).toEqual([0, 0, 0])
  expect(inThree(group('transform="translate(0 300)"', group('', goes, square(30))))).toEqual([0, 0, 0])
  expect(inThree(group('', fades(3), square(30)))).toEqual([0, 0, 0])
})

test('what comes is counted as it comes, with all that unfolds from it', () => {
  const comes = (...inside: string[]) => measure(stage(...inside), 9).comes.map(({ t }) => t)
  const shown = (begin: number, ...inside: string[]) => group('opacity="0"', `<set attributeName="opacity" to="1" begin="${begin}s"/>`, ...inside)
  expect(comes(shown(2, square(30)))).toEqual([2])
  expect(comes(shown(2, square(30)), shown(2.5, square(30, 300)), shown(6, square(30, 500)))).toEqual([2, 6])
  // From where nobody sees it, and in a while from what is there already.
  expect(comes(group('transform="translate(-300 0)"', slides('-300 0;0 0', 3, 'begin="1s" fill="freeze"'), square(30)))).toEqual([2.875])
  expect(comes(shown(2, square(30), shown(3, square(30, 200)), shown(7, square(30, 300))))).toEqual([2, 7])
  // What is there all along does not come, nor what is small, faint, or slow to show.
  expect(comes(square(30))).toEqual([])
  expect(comes(shown(2, square(20)))).toEqual([])
  expect(comes(group('opacity="0"', fades(8), square(30)))).toEqual([])
  expect(comes(square(0, 100, '<animate attributeName="width" values="0;80" dur="8s"/><animate attributeName="height" values="0;80" dur="8s"/>'))).toEqual([])
  expect(isSeen(stage(shown(2, group('id="it"', square(30)))), 'it', 1)).toBe(true)
  expect(isSeen(stage(group('id="it" opacity="0"', fades(1, 2), square(30))), 'it', 1)).toBe(false)
  expect(isSeen(stage(group('id="it" opacity="0"', fades(1, 2), square(30))), 'it', 3)).toBe(true)
})
