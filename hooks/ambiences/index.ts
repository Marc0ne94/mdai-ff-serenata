import type { Ambience } from '../draw'
import type { AmbienceId } from '../song'
import { ANTICO } from './antico'
import { CLUB } from './club'
import { DATACENTER } from './datacenter'
import { RAVE } from './rave'
import { ROMA } from './roma'
import { SERATA } from './serata'
import { TEATRO } from './teatro'

// Every ambience, by the name a collection gives in `ambience`.
export const AMBIENCES: Record<AmbienceId, Ambience> = { club: CLUB, antico: ANTICO, datacenter: DATACENTER, serata: SERATA, rave: RAVE, roma: ROMA, teatro: TEATRO }
