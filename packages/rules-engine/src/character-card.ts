import { SPECIES_NAMES } from './guided';
import type { CharacterSnapshot } from './persistence';
import type { WizardCharacterSnapshot } from './wizard-creation';
import type { WarlockCharacterSnapshot } from './warlock';
import type {DruidSnapshot} from './druid';
import type {MonkSnapshot} from './monk';
import type {PaladinSnapshot} from './paladin';
import type {BardSnapshot} from './bard';
import type {ClericSnapshot} from './cleric';
import {CLERIC_SUBCLASS} from './cleric-progression';
import type {RangerSnapshot} from './ranger';
import type {RogueSnapshot} from './rogue';
import type {BarbarianSnapshot} from './barbarian';
import {BARBARIAN_SUBCLASS} from './barbarian-progression';
import {ROGUE_SUBCLASS} from './rogue-progression';
import {PALADIN_SUBCLASS} from './paladin-progression';
import {RANGER_SUBCLASS} from './ranger-progression';

/** Metadatos de la galería derivados de la misma fuente que se guarda en PostgreSQL. */
export function getCharacterCardDetails(snapshot:CharacterSnapshot|WizardCharacterSnapshot|WarlockCharacterSnapshot|DruidSnapshot|MonkSnapshot|PaladinSnapshot|BarbarianSnapshot|RogueSnapshot|RangerSnapshot|ClericSnapshot|BardSnapshot){
 const {input}=snapshot;
 const species=SPECIES_NAMES[input.species]??String(input.species);
 const isWizard=snapshot.schemaVersion===3;
 return {
  species,
   subclass:snapshot.schemaVersion===12?null:snapshot.schemaVersion===11?(snapshot.input.subclass===CLERIC_SUBCLASS.id?CLERIC_SUBCLASS.name:null):snapshot.schemaVersion===10?(snapshot.input.subclass===RANGER_SUBCLASS.id?RANGER_SUBCLASS.name:null):snapshot.schemaVersion===9?(snapshot.input.subclass===ROGUE_SUBCLASS.id?ROGUE_SUBCLASS.name:null):snapshot.schemaVersion===8?(snapshot.input.subclass===BARBARIAN_SUBCLASS.id?BARBARIAN_SUBCLASS.name:null):snapshot.schemaVersion===7?(snapshot.input.subclass===PALADIN_SUBCLASS.id?PALADIN_SUBCLASS.name:null):snapshot.schemaVersion===6?(snapshot.input.subclass==='open_hand'?'Guerrero de la Mano Abierta':null):snapshot.schemaVersion===5?null:snapshot.schemaVersion===4?(input.level>=3?'Infernal':null):isWizard?(input.level>=3?'Evocación':null):(input.level>=3?'Campeón':null),
  portraitDataUrl:input.profile?.portraitDataUrl||undefined,
 };
}
