import type { Band } from '../../engine/contract'
import type { Hand } from '../../engine/players'
import { bassPlayer, drumPlayer, inTheAir, letsGo, member, puffing, riser, twoHands, WILD } from '../../engine/players'
import { cycle, refrains, round, tuned } from '../../engine/tuned'
import { BRONZE, DARK_WOOD, GOLD, ORANGE, POSTER, STRING, WOOD } from '../../kit/colors'
import { IN_STEPS, moments, move, sec, stretched, written } from '../../kit/svg'
import { partsOf } from '../../kit/time'
import { CORNER, DRUMMER, KEYS } from '../../kit/where'
import { PLAYERS } from './terminal'

// The opera's band: double bass, kettledrums, harpsichord, and the cannon of the overtures.

const VARNISH = '#9c4415'

// The double bass, on its pin beside its player and half as tall again: one hand
// goes up and down its neck, the other draws the bow over the strings, to and fro
// in a bar, and in the refrains on every beat.
function contrabassist() {
  const { song, bassAt, bandEnd, pulse } = tuned()
  const bass =
    `<g transform="translate(9.4 8)rotate(4)" shape-rendering="auto" fill="none" stroke-linecap="round">` +
    `<path d="M-.4-7.4h.8C.6-6.6 2.4-6.9 2.3-4.9Q1.1-4.2 2.5-3.3C4.4-1 1.7-.8 0-.8S-4.4-1-2.5-3.3Q-1.1-4.2-2.3-4.9C-2.4-6.9-.6-6.6-.4-7.4z" fill="${VARNISH}" stroke="#4a1c08" stroke-width=".3"/>` +
    `<path d="M-1.3-4.3q.5.3.1.9t.1.9M1.3-4.3q-.5.3-.1.9t-.1.9" stroke="#2a0f06" stroke-width=".3"/>` +
    `<path d="M0-4.8V-12.4M0-1.3V-2.6" stroke="#24130e" stroke-width=".8"/><path d="M0-12.6v-.8" stroke="${VARNISH}" stroke-width="1.3"/>` +
    `<path d="M0 0v-.6M-1-12.4h2M-1-13.1h2M-1.7-5.6v-.2M-2.6-2.4v-.3M-.6-3.2h1.2" stroke="#f0b060" stroke-width=".35"/>` +
    `<path d="M-.3-2.6V-12M-.1-2.6V-12M.1-2.6V-12M.3-2.6V-12" stroke="${STRING}" stroke-width=".08"/></g>`
  const hand = `<g>${round('translate', '0 0;0 -1.2;0 .6;0 -.5', 2 * song.beat, [[bassAt, bandEnd]], 'hands', IN_STEPS)}<path d="M8.1 3.4L8.8.4V-.9h2V.6H10L9.6 3.4"/></g>`
  const bow =
    `<g>${round('translate', '-1.6;1.6;-1.6', song.bar, [[bassAt, bandEnd]], 'hands')}${round('translate', '-.8;.8;-.8', pulse, refrains(), 'hands')}` +
    `<path d="M-.4 3H5v1.5H-.4"/><path d="M5 3.5h8.4" stroke="#e0a458" stroke-width=".3"/><path d="M5 3.9h8.2" stroke="#fff" stroke-width=".2"/></g>`
  // His hands have an edge that tells them from what is behind, as on the keys.
  return bassPlayer(bass, `<g fill="${ORANGE}" stroke="#8f4c36" stroke-width=".14">${hand}${bow}</g>`, '9.4 8')
}

// The kettledrums, two copper bowls at the sides of the riser, their skins giving
// on every beat, played with felt mallets that go up in the air where the sticks
// do. He rolls in the bar before each refrain, and on the chords of the outro.
function kettledrums() {
  const { song, drumsAt, drumsEnd, pulse } = tuned()
  const { beat, bar, outroAt } = song
  // Half a bar each: two before a refrain; and in the outro, which ends three times, one on
  // the chords of the first end, one on those of the second, two on the last, which is held.
  const rolls = moments(...partsOf(song, 'drop').flatMap(({ start }) => [start - bar, start - bar / 2]), ...[0, 4, 7, 9].map(n => outroAt + n * beat))
  const drums =
    `<g id="operaDrum" transform="translate(${DRUMMER.x - 50} 104)"><path d="M-17 22l-7 24M17 22l7 24" stroke="#3a1a10" stroke-width="3"/>` +
    `<path d="M-27 0h54q0 30-27 30T-27 0z" fill="#b5541c"/><path d="M-20 9q3 10 11 14" fill="none" stroke="#ffc58a" stroke-width="3.5"/>` +
    `<path d="M-23 3v9M-9 6v9M9 6v9M23 3v9" stroke="${GOLD}" stroke-width="1.8"/><ellipse rx="27" ry="6.5" fill="#5a230c" stroke="${GOLD}" stroke-width="2.4"/>` +
    `<ellipse rx="25" ry="5.3" fill="#fbf6ea">${cycle('ry', '3.6;5.3', pulse, [[drumsAt, drumsEnd]], 'hands')}</ellipse></g><use href="#operaDrum" x="100"/>`
  const held = (hand: Hand, side: -1 | 1, roll: string) =>
    move('translate', roll, rolls, bar / 14, ` repeatDur="${sec(bar / 2)}"${IN_STEPS}`) +
    `<use href="#operaMallet" transform="translate(${4 + 4.5 * side} 2.9)scale(${side * 0.14} .14)">${letsGo(hand)}</use>`
  return (
    riser() + drums +
    inTheAir('left', `<g id="operaMallet"><path d="M0 0l14 5" stroke="${WOOD}" stroke-width="2.4"/><circle cx="16" cy="6" r="5.6" fill="#fffaf0" stroke="#cfc8dc"/></g>`) +
    drumPlayer(held('left', -1, '0 -.5;0 .6'), held('right', 1, '0 .6;0 -.5')) +
    inTheAir('right', '<use href="#operaMallet"/>')
  )
}

// The harpsichord, white and gold: its lid open behind the player, a landscape
// painted inside; two rows of keys, black where a piano's are white; candles.
function harpsichordist() {
  const x = KEYS.x
  const lid =
    `<path d="M829 141V91q0-7 7-7h20c22 0 26 22 58 24v33z" fill="#9fd0e0" stroke="${BRONZE}" stroke-width="4"/>` +
    `<path d="M832 116q14-12 34-4t46 6v22h-80z" fill="#7fb08c"/><path d="M832 126q20-8 40 2t40-4v16h-80z" fill="#4f8a44"/><path d="M838 122q-4-14 0-20q4 6 0 20" fill="#2f6b3a"/>`
  const front =
    `<path d="${[831, 867, 903].map(at => `M${at} 154h6l-2 4 2 2-3 8-3-8 2-2z`).join('')}M826 139h88v15h-88z" fill="#f2ead8" stroke="${BRONZE}" stroke-width="1.5"/>` +
    `<path d="M831 142h78v9h-78z" fill="#1b1420"/><path d="M833 144h72M833 148h72" stroke="#fffaf0" stroke-width="2" stroke-dasharray="2 3 2 8 2 3 2 3 2 8"/>` +
    `<path d="M911 139v-20M904 112q0 7 7 7t7-7" fill="none" stroke="${GOLD}" stroke-width="2"/><path d="M904 112v-7M918 112v-7" stroke="#fffaf0" stroke-width="3"/>` +
    `<path d="M904 104q-4-3 0-8q4 5 0 8M918 104q-4-3 0-8q4 5 0 8" fill="#ffb43c"/>`
  return lid + member({ seat: 3, blink: 3.2, arms: '', moves: WILD }) + front + twoHands(x - 22, x + 13, 140, 9, 16)
}

// The cannon of the overtures, on its wheels, its fuse unlit: it goes off, BUM!,
// on a tap only.
function cannon() {
  const gun =
    `<g transform="translate(${CORNER.x} 192)"><path d="M-23 13L-6-5h12l3 8L-18 13z" fill="${WOOD}"/><g transform="rotate(-27)">` +
    `<path d="M-13-13q-1-8-9-6" fill="none" stroke="${STRING}" stroke-width="1.5"/>` +
    `<path d="M-18-13.5L24-11.5v11L-18 1.5q-8-7.5 0-15z" fill="${BRONZE}"/>` +
    `<path d="M-10-13v14M6-12.5v13M25-13.5v15" stroke="#8a6a2a" stroke-width="3"/><path d="M-16-10L22-9" stroke="#fff0b8" stroke-width="2"/></g>` +
    `<path d="M-11 0a11 11 0 0 1 22 0a11 11 0 0 1-22 0h22M0-11v22M-8-8L8 8M8-8L-8 8" fill="none" stroke="${DARK_WOOD}" stroke-width="2.4"/></g>`
  const bang =
    `<g transform="translate(${CORNER.x + CORNER.wide / 2} 172)"><g transform="scale(0)">${move('scale', '.2;1;.9;1;0', 'tapAmp.click', 0.8)}` +
    `<path d="M24-16l4 10 9-5-4 10 10 4-10 4 4 9-9-4-4 10-4-10-9 4 4-9-10-4 10-4-4-10 9 5z" fill="#c8102e"/>` +
    `${written('BUM!', 2, 9, 17, GOLD, POSTER + stretched(40))}</g></g>`
  // What comes out does so from its mouth, not from the middle as in the others.
  return `<g transform="translate(23 9)">${puffing(gun, '#e8e2ee')}${bang}</g>`
}

export const OPERA: Band = { bass: contrabassist, drums: kettledrums, keys: harpsichordist, corner: cannon, terminal: PLAYERS }
