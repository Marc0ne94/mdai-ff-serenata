import { short } from './svg'

// Pixel art written as rows of letters, one letter a colour and '.' none.

export type Pixels = { pixels: readonly string[]; colors: Readonly<Record<string, string>> }

// Its cells of one colour in one piece, each run of a row a box: a cell is one
// unit, and the middle of its last row stands at 0 0.
export function pixelArt({ pixels, colors }: Pixels) {
  const left = -(pixels[0]?.length ?? 0) / 2
  return Object.entries(colors)
    .map(([letter, fill]) => {
      const runs = pixels.flatMap((row, y) =>
        [...row.matchAll(new RegExp(`${letter}+`, 'g'))].map(run => `M${short(left + run.index)} ${y - pixels.length}h${run[0].length}v1h${-run[0].length}z`),
      )
      return runs.length ? `<path d="${runs.join('')}" fill="${fill}"/>` : ''
    })
    .join('')
}
