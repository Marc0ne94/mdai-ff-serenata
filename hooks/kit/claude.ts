import { ORANGE } from './colors'
import { box, EVER, IN_STEPS, move, n1 } from './svg'

// A Claude's eyes, in its own cells: 8 wide, 8 high, row 0 the top of its head.
export const EYES = '<path d="M1 1h1v1h-1zM6 1h1v1h-1z"/>'

// A small Claude: the band's own body, smaller, its feet at `feet`, its middle at `x`, in
// cells of `u`. `walk`: its legs step, a step every `step` seconds, between two begin and
// end lists. `front` is drawn over it, in its cells; `arms` and `eyes` instead of its own;
// and `skin`, where the light on it is another.
type Extra = { x: number; feet: number; u: number; walk?: { step: number; begin: string; end?: string }; front?: string; arms?: string; eyes?: string; skin?: string }
export function extra({ x, feet, u, walk, front = '', arms, eyes = EYES, skin = ORANGE }: Extra) {
  const legs = (at: readonly number[], values: string) =>
    `<g>${walk ? move('translate', values, walk.begin, 2 * walk.step, (walk.end ? ` end="${walk.end}"` : '') + IN_STEPS + EVER) : ''}${at.map(lx => box(lx, 6, 1, 2, skin)).join('')}</g>`
  return (
    `<g transform="translate(${n1(x - 4 * u)} ${n1(feet - 8 * u)}) scale(${u})" shape-rendering="crispEdges">` +
    box(0, 0, 8, 6, skin) + (arms ?? box(-1.5, 2, 1.5, 1.5, skin) + box(8, 2, 1.5, 1.5, skin)) +
    legs([0, 5], '0 0;0 -0.8') + legs([2, 7], '0 -0.8;0 0') + `${eyes}${front}</g>`
  )
}
