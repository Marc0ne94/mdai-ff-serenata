import type { Band } from '../../engine/contract'
import type { Hand } from '../../engine/players'
import { bassPlayer, drumPlayer, inTheAir, letsGo, member, puffing, pushed, riser, strumming, twoHands, WILD } from '../../engine/players'
import { awake, refrains } from '../../engine/tuned'
import { box, cut, moments, move, oval, short } from '../../kit/svg'
import { CORNER, DRUMMER, KEYS } from '../../kit/where'
import { PLAYERS } from './terminal'

// The band's own instruments, as in its club: electric bass, drum kit,
// keyboard, and an amplifier in the corner.

function bassist() {
  const bass =
    `<polygon points="0.2,4.2 2.8,3.6 4.6,4.6 4.2,6.4 1.8,7 0,6" fill="#7c4dbd"/>` +
    `<polygon points="0.8,4.6 2.6,4.1 3.9,4.9 3.6,5.9 1.9,6.3 0.7,5.6" fill="#9b6fd6"/>` +
    box(1.4, 4.7, 1.3, 0.35, '#1d1424') +
    box(1.9, 5.5, 1.3, 0.35, '#1d1424') +
    box(0.9, 6.1, 0.4, 0.4, '#d9d0e6') +
    box(1.5, 6.4, 0.4, 0.4, '#d9d0e6') +
    `<line x1="4" y1="4.9" x2="11.2" y2="1.2" stroke="#2b1d22" stroke-width="0.7"/>` +
    `<line x1="4" y1="4.8" x2="11.2" y2="1.1" stroke="#e7def2" stroke-width="0.07"/>` +
    `<polygon points="11,0.7 12.6,-0.2 13,0.6 11.6,1.6" fill="#7c4dbd"/>` +
    box(11.7, -0.5, 0.4, 0.4, '#d9d0e6') +
    box(12.4, -0.8, 0.4, 0.4, '#d9d0e6')
  return bassPlayer(bass, strumming(), '2 5')
}

function drummer() {
  // The cymbals swing as the band goes into each refrain.
  const crashes = moments(...awake(refrains(), 'hands').map(([start]) => start))
  const held = (hand: Hand, ends: string) => `<line ${ends} stroke="#efd9a7" stroke-width="0.35">${letsGo(hand)}</line>`
  const stick = '<rect x="-13" y="-2" width="26" height="4" rx="2" fill="#efd9a7"/>'
  const { x, feet } = DRUMMER
  const crash = (cx: number, cy: number, rx: number) =>
    `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${feet}" stroke="#8c8c99" stroke-width="1.5"/>` +
    `<g transform="translate(${cx} ${cy})"><ellipse rx="${rx}" ry="${rx / 5}" fill="#f0c75e">${crashes && move('rotate', '0;-14;8;0', crashes, 0.7)}</ellipse></g>`
  const tom = (cx: number) => oval(cx, feet - 24, 8, 4.5, '#c2185b', ' stroke="#7a0b2e"')
  const kit =
    crash(x - 42, feet - 36, 10) +
    crash(x + 44, feet - 42, 12) +
    tom(x - 22) + tom(x + 22) +
    `<g transform="translate(${x} ${feet - 12})"><g>${pushed(1.1)}` +
    `<circle r="15" fill="#f1e6f7" stroke="#c2185b" stroke-width="3"/><use href="#heart" transform="translate(0 -6) scale(0.75)" fill="#ff6f91"/></g></g>`
  return (
    riser() +
    inTheAir('left', stick) +
    drumPlayer(held('left', 'x1="-1.5" y1="2.2" x2="-3.6" y2="0.4"'), held('right', 'x1="9.5" y1="2.2" x2="11.6" y2="0.4"')) +
    kit + inTheAir('right', stick)
  )
}

function keyboardist() {
  const { x, feet } = KEYS
  // Fourteen white keys; a black one after each but the third and seventh of an octave.
  let keys = ''
  for (let i = 0; i < 13; i++) if (i % 7 !== 2 && i % 7 !== 6) keys += `M${short(x - 37 + (i + 1) * 5.3 - 1.2, 1)} ${feet - 24}h2.4v2.8h-2.4z`
  const board =
    [-28, 28].map(side => `<line x1="${x + side}" y1="${feet}" x2="${x - side}" y2="${feet - 17}" stroke="#55556a" stroke-width="2"/>`).join('') +
    box(x - 40, feet - 26, 80, 10, '#1b1b22') +
    box(x - 37, feet - 24, 74, 5, '#f4f1ea') +
    cut(keys, '#1b1b22') +
    twoHands(x - 22, x + 13, feet - 30, 9, 16)
  return member({ seat: 3, blink: 3.2, arms: '', moves: WILD }) + board
}

const amp = () =>
  puffing(
    `<rect x="${CORNER.x}" y="176" width="${CORNER.wide}" height="38" rx="3" fill="#1e1a26" stroke="#3a3348"/>` +
      `<rect x="${CORNER.x + 4}" y="179" width="38" height="4" fill="#3a3348"/>` +
      `<g transform="translate(${CORNER.x + CORNER.wide / 2} 199)"><g>${pushed(1.15)}<circle r="11" fill="#2d2838" stroke="#4a4258" stroke-width="2"/><circle r="4" fill="#4a4258"/></g></g>`,
    '#b9aecb',
  )

export const POP: Band = { bass: bassist, drums: drummer, keys: keyboardist, corner: amp, terminal: PLAYERS }
