import type { Album, Place, PlaceId, Song } from '../engine/contract'
import { ANTICO } from './antico'
import { CLUB } from './club'
import { DATACENTER } from './datacenter'
import { RAVE } from './rave'
import { ROMA } from './roma'
import { SERATA } from './serata'
import { TEATRO } from './teatro'

// Every place, by its name.
export const PLACES: Record<PlaceId, Place> = { club: CLUB, datacenter: DATACENTER, antico: ANTICO, serata: SERATA, rave: RAVE, roma: ROMA, teatro: TEATRO }

// The collections (albums) the songs are gathered in, in the menu's order: the
// band's own songs, played in its club; HANA, songs of the SAP world, played in
// a data center; Odissea, songs of the ancient world and of its philosophers,
// played in a temple; MDO, the Serenata's own love story and two songs in the
// manner of heavy metal, played on an evening of its own; Carica, songs that give
// a charge, played at a rave; Roma, the Latin poets, played in the dining room of
// a house in Pompeii; and Opera prima, as the Italians call a debut, played in an
// opera house.
export const COLLECTIONS: readonly Album[] = [
  { id: 'band', label: 'La band', place: 'club' },
  { id: 'hana', label: 'HANA', place: 'datacenter' },
  { id: 'odissea', label: 'Odissea', place: 'antico' },
  { id: 'mdo', label: 'MDO', place: 'serata' },
  { id: 'carica', label: 'Carica', place: 'rave' },
  { id: 'roma', label: 'Roma', place: 'roma' },
  { id: 'opera', label: 'Opera prima', place: 'teatro' },
]

// The place a song is played in: its album's.
export const placeIdOf = (song: Song): PlaceId => COLLECTIONS.find(album => album.id === song.collection)?.place ?? 'club'
export const placeOf = (song: Song): Place => PLACES[placeIdOf(song)]
