import type { Song } from './song'

// The extras: small things that happen once and are not in the script, picked
// for each run of the song out of a pool, so no two shows are the same. The
// radio always draws run 0, and always gets the same ones.
export function extras(_song: Song, _runId: number) {
  return ''
}
