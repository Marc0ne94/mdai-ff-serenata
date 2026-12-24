import { ORANGE } from '../kit/colors'
import type { Pixels } from '../kit/pixels'
import { becomes, box, clip, downward, EVER, move, within } from '../kit/svg'
import { GLASS, HEIGHT, PIECE, WIDTH } from '../kit/where'
import { askedOf } from './asked'
import type { Layers, Moment, Place, Show, Song } from './contract'
import { sentence, shelf } from './farewell'
import { lights, sign } from './lights'
import { legsAt, touches } from './players'
import { always, castOf, scenesOf } from './script'
import { singer } from './singer'
import { tune } from './tuned'

// The stage the band draws while a song plays, back to front: the place with its
// window, the band, what the show puts there, the singer. Its timeline is the
// song's: every animation counts from the moment the drawing appears, as the
// audio does.

// The stage's size in its own units: whoever shows it keeps the proportions.
export const STAGE = { width: WIDTH, height: HEIGHT }

// What more than one place or show draws with.
const DEFS = `<defs>
<clipPath id="stage"><rect width="${WIDTH}" height="${HEIGHT}" rx="16"/></clipPath>
${clip('pane', GLASS)}
${downward('night', [[0, '#0b1030'], [1, '#2a1d52']])}
${downward('beamWhite', [[0, '#fff6d8', 0.45], [1, '#fff6d8', 0.05]])}
<filter id="neon" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="2.5" result="blur"/>
<feMerge><feMergeNode in="blur"/><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<path id="heart" d="M0 3 C -6 -3 -12 2 -6 8 L 0 13 L 6 8 C 12 2 6 -3 0 3 Z"/>
<path id="sparkle" d="M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5 Z"/>
</defs>`

// ---------- what a show puts on it ----------

// What a scene draws is on the stage from its moment to the end of it, and in no
// other: how it comes and how it goes, in between, is its own.
function seen(name: string, { from, to }: Moment, song: Song, art: string) {
  if (from <= 0) return `<g id="${name}">${art}</g>`
  return `<g id="${name}" opacity="0">${becomes('opacity', 1, from, to < song.duration ? to : undefined)}${art}</g>`
}

// Everything it draws, by where it goes.
function drawingsOf(show: Show) {
  const { song, stage } = show
  const scenes = scenesOf(show, stage).map(({ name, act, cast }) => ({ name, at: cast.at, layers: act(cast) }))
  const plane = (which: keyof Layers) => scenes.map(({ name, at, layers }) => (layers[which] ? seen(`${name}-${which}`, at, song, layers[which]) : '')).join('')
  const cast = castOf(show, always(song))
  return {
    window: `${within('pane', `${stage.window(cast)}${plane('window')}`)}${stage.frame}`,
    beyond: stage.beyond?.(cast) ?? '',
    piece: stage.piece(cast),
    back: plane('back'),
    middle: plane('middle'),
    front: plane('front'),
  }
}

// ---------- the stage ----------

// `earlier` are the things the album's earlier shows left on its shelf.
export function perform(runId: number, show: Show, place: Place, earlier: readonly Pixels[]) {
  const { song, sign: words, script: { farewell }, stage: { defs = '' } } = show
  const asked = askedOf(show)
  // Each part of the stage has its name: the tests measure it by that, and a show can
  // draw it once more with it. What the show brings, behind the band or in front of it,
  // is never in the way of a tap on it.
  const part = (name: string, ...art: (string | undefined)[]) => `<g id="part-${name}">${art.join('')}</g>`
  const untouched = (name: string, ...art: (string | undefined)[]) => `<g id="part-${name}" pointer-events="none">${art.join('')}</g>`
  return tune(asked, place, () => {
    const { window, beyond, piece, back, middle, front } = drawingsOf(show)
    const cast = { tempo: song, window, beyond, opens: asked.opens }
    // Quick taps on the band do not select the words on the stage, as a double
    // click would.
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" style="user-select:none"><!-- run ${runId} --><!-- song ${song.id} -->
${DEFS}${place.defs ?? ''}${defs}
<g clip-path="url(#stage)">
${part('room', place.room(cast))}
${untouched('back', back)}
${part('sign', sign(words))}
${part('lights', lights())}
${part('players', place.band.drums(), place.band.bass(), place.band.keys(), place.band.corner())}
${untouched('curtain', place.curtain?.(cast))}
${untouched('middle', farewell.kind === 'shelf' ? shelf(earlier) : '', farewell.kind === 'line' ? sentence(farewell) : '', middle)}
<g id="part-piece" pointer-events="none" transform="${PIECE}">${piece}</g>
${part('singer', singer())}
${untouched('crowd', place.front?.(cast))}
${untouched('front', front)}
${touches()}
</g>
</svg>`
  })
}

// The quiet band's small picture: Claude blinking beside a beating pixel heart.
// Drawn the same way as the stage, so the surface is ready when the song starts.
export function badge() {
  const u = 3.5
  const eye = (x: number) =>
    `<rect x="${x}" y="1" width="1" height="1" fill="#000"><animate attributeName="height" values="1;1;0.25;1" keyTimes="0;0.93;0.96;1" dur="4.3s"${EVER}/></rect>`
  const heart = [[1, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [2, 2], [3, 2], [2, 3]]
    .map(([x, y]) => box(x ?? 0, y ?? 0, 1, 1, '#ff4d78'))
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 32" width="64" height="32">
<g transform="translate(9 2) scale(${u})" shape-rendering="crispEdges">${box(0, 0, 8, 6, ORANGE)}${box(-2, 2, 2, 2, ORANGE)}${box(8, 2, 2, 2, ORANGE)}${legsAt(0, 2, 5, 7)}${eye(1)}${eye(6)}</g>
<g transform="translate(52 12)"><g shape-rendering="crispEdges">${move('scale', '2;2.4;2', 0, 1.2, EVER)}<g transform="translate(-2.5 -2)">${heart}</g></g></g>
</svg>`
}
