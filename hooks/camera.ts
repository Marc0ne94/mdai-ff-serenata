import type { Song } from './song'

// The camera: how the stage is framed while the song goes. Three planes, far
// (the room), mid (the band) and near (what passes in front), so a move has
// depth. In the drops and in the outro it is at rest, the planes aligned.
export type Plane = 'far' | 'mid' | 'near'

export function shot(_song: Song, _plane: Plane, content: string) {
  return content
}
