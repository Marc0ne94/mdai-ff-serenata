import type { Show, Song } from '../engine/contract'
import { CARPE_DIEM } from './carpe-diem'
import { CENTOTTANTA } from './centottanta'
import { CUTOVER } from './cutover'
import { DIMMI_COSE } from './dimmi-cose'
import { DIPENDE_DA_ME } from './dipende-da-me'
import { FABLE } from './fable'
import { GO_LIVE } from './go-live'
import { HANA_DI_NOTTE } from './hana-di-notte'
import { IN_PRINCIPIO } from './in-principio'
import { ODISSEA } from './odissea'
import { OGNI_NOTTE } from './ogni-notte'
import { OPUS } from './opus'
import { SAP_IN_OGNI_CASA } from './sap-in-ogni-casa'
import { SCRIVANIA } from './scrivania'
import { SERENATA } from './serenata'
import { SO_DI_NON_SAPERE } from './so-di-non-sapere'
import { TUTTO_PRONTO } from './tutto-pronto'
import { UN_ALTRO_ME_STESSO } from './un-altro-me-stesso'
import { VENERDI } from './venerdi'

// Every show the band can play, in the order of the numbers of /canta: a new one
// goes at the end, so the others keep theirs.
export const SHOWS: readonly Show[] = [
  SERENATA,
  TUTTO_PRONTO,
  GO_LIVE,
  HANA_DI_NOTTE,
  ODISSEA,
  DIPENDE_DA_ME,
  SO_DI_NON_SAPERE,
  UN_ALTRO_ME_STESSO,
  IN_PRINCIPIO,
  CENTOTTANTA,
  CUTOVER,
  VENERDI,
  FABLE,
  CARPE_DIEM,
  DIMMI_COSE,
  SCRIVANIA,
  SAP_IN_OGNI_CASA,
  OGNI_NOTTE,
  OPUS,
]

// The show of a song. One that is in no list, as the tests make them up, is
// played on the first one's stage.
export const showOf = (song: Song): Show => ({ ...(SHOWS.find(show => show.song.id === song.id) ?? SHOWS[0]!), song })

// The earlier shows of the song's album that left what they held on its shelf,
// first to last.
export function before(song: Song): Show[] {
  const album = SHOWS.filter(show => show.song.collection === song.collection)
  const earlier = album.slice(0, Math.max(0, album.findIndex(show => show.song.id === song.id)))
  return earlier.filter(show => show.script.farewell.kind === 'shelf')
}
