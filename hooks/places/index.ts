import type { Place, PlaceId, Song } from '../engine/contract'
import { ANTICO } from './antico'
import { CLUB } from './club'
import { DATACENTER } from './datacenter'
import { RAVE } from './rave'
import { ROMA } from './roma'
import { SERATA } from './serata'
import { TEATRO } from './teatro'

// Every place, by the name a song calls it with.
export const PLACES: Record<PlaceId, Place> = { club: CLUB, datacenter: DATACENTER, antico: ANTICO, serata: SERATA, rave: RAVE, roma: ROMA, teatro: TEATRO }

// The place a song is played in.
export const placeOf = (song: Song): Place => PLACES[song.place]
