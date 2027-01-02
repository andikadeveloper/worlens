import type { Workshop } from './workshop.ts'
import { workshops as advanced } from './advanced.ts'
import { workshops as relations } from './relations.ts'
import { workshops as politicalEconomy } from './political-economy.ts'
import { workshops as empires } from './empires.ts'
import { workshops as ww1 } from './ww1.ts'
import { workshops as ww2 } from './ww2.ts'
import { workshops as coldWar } from './cold-war.ts'
import { workshops as decolonization } from './decolonization.ts'
import { workshops as usa } from './usa.ts'
import { workshops as china } from './china.ts'
import { workshops as russia } from './russia.ts'
import { workshops as india } from './india.ts'
import { workshops as eu } from './eu.ts'
import { workshops as middleEast } from './middle-east.ts'
import { workshops as southeastAsia } from './southeast-asia.ts'
import { workshops as indoPacific } from './indo-pacific.ts'
import { workshops as africa } from './africa.ts'
import { workshops as latinAmerica } from './latin-america.ts'
import { workshops as oil } from './oil.ts'
import { workshops as chips } from './chips.ts'
import { workshops as nuclearPolitics } from './nuclear-politics.ts'
import { workshops as supplyChains } from './supply-chains.ts'
import { workshops as waterFood } from './water-food.ts'
import { workshops as minerals } from './minerals.ts'
import { workshops as indonesia } from './indonesia.ts'
import { workshops as indonesiaPowers } from './indonesia-powers.ts'
import { workshops as nickel } from './nickel.ts'
import { workshops as maritimeIndonesia } from './maritime-indonesia.ts'
import { workshops as asean } from './asean.ts'

export const workshopCatalog: Record<string, Workshop[]> = {
  advanced,
  relations,
  'political-economy': politicalEconomy,
  empires,
  ww1,
  ww2,
  'cold-war': coldWar,
  decolonization,
  usa,
  china,
  russia,
  india,
  eu,
  'middle-east': middleEast,
  'southeast-asia': southeastAsia,
  'indo-pacific': indoPacific,
  africa,
  'latin-america': latinAmerica,
  oil,
  chips,
  'nuclear-politics': nuclearPolitics,
  'supply-chains': supplyChains,
  'water-food': waterFood,
  minerals,
  indonesia,
  'indonesia-powers': indonesiaPowers,
  nickel,
  'maritime-indonesia': maritimeIndonesia,
  asean,
}
