/** Catálogo REALMENTE común: unión deduplicada de todos los conjuros implementados.
 * Compartir el catálogo no concede a ninguna clase la facultad de aprender
 * conjuros ajenos a su lista; esa restricción pertenece al adaptador.
 */
import {WIZARD_SPELL_RULES} from './wizard-spell-details';
import {DRUID_SRD_SPELL_IDS} from './druid-spell-list';
import {DRUID_FIRST_LEVEL_NEW_RULES} from './druid-first-level';
import {DRUID_SECOND_LEVEL_NEW_RULES} from './druid-second-level';
import {DRUID_NINTH_LEVEL_NEW_RULES} from './druid-ninth-level';
import {DRUID_EIGHTH_LEVEL_NEW_RULES} from './druid-eighth-level';
import {DRUID_SEVENTH_LEVEL_NEW_RULES} from './druid-seventh-level';
import {DRUID_SIXTH_LEVEL_NEW_RULES} from './druid-sixth-level';
import {DRUID_FIFTH_LEVEL_NEW_RULES} from './druid-fifth-level';
import {DRUID_FOURTH_LEVEL_NEW_RULES} from './druid-fourth-level';
import {DRUID_THIRD_LEVEL_NEW_RULES} from './druid-third-level';
import {CIRCLE_LAND_SPELLS,DRUID_LANDS,circleLandSpellIds} from './druid-circle-land';
import {WARLOCK_LEVEL_ONE_CANTRIPS,WARLOCK_LEVEL_ONE_SPELLS,WARLOCK_LEVEL_TWO_SPELLS,WARLOCK_LEVEL_THREE_SPELLS,WARLOCK_LEVEL_FOUR_SPELLS,WARLOCK_LEVEL_FIVE_SPELLS,WARLOCK_LEVEL_SIX_SPELLS,WARLOCK_LEVEL_SEVEN_SPELLS,WARLOCK_LEVEL_EIGHT_SPELLS,WARLOCK_LEVEL_NINE_SPELLS,WARLOCK_FIEND_LEVEL_THREE_SPELLS,WARLOCK_FIEND_LEVEL_FIVE_SPELLS,WARLOCK_FIEND_LEVEL_SEVEN_SPELLS,WARLOCK_FIEND_LEVEL_NINE_SPELLS,TOME_EXTRA_SPELL_RULES} from './warlock-spells';
import {PALADIN_FIRST_LEVEL_RULES,BLESSED_WARRIOR_RULES,PALADIN_SRD_SPELL_IDS} from './paladin-spells';
import {PALADIN_FIFTH_LEVEL_RULES} from './paladin-fifth-level-spells';
import {PALADIN_FOURTH_LEVEL_RULES} from './paladin-fourth-level-spells';
import {PALADIN_THIRD_LEVEL_RULES} from './paladin-third-level-spells';
import {PALADIN_SECOND_LEVEL_RULES} from './paladin-second-level-spells';
import {RANGER_FIRST_LEVEL_RULES,RANGER_LEVEL_ONE_IDS,RANGER_LEVEL_TWO_IDS,RANGER_LEVEL_THREE_IDS,RANGER_LEVEL_FOUR_IDS,RANGER_LEVEL_FIVE_IDS,RANGER_SECOND_LEVEL_RULES} from './ranger-spells';
import {CLERIC_CANTRIP_IDS,CLERIC_LEVEL_ONE_IDS,CLERIC_FIRST_LEVEL_RULES,CLERIC_LEVEL_TWO_IDS,CLERIC_SECOND_LEVEL_RULES,CLERIC_LEVEL_THREE_IDS,CLERIC_THIRD_LEVEL_RULES,CLERIC_LEVEL_FOUR_IDS,CLERIC_LEVEL_FIVE_IDS,CLERIC_FIFTH_LEVEL_RULES,CLERIC_LEVEL_SIX_IDS,CLERIC_SIXTH_LEVEL_RULES,CLERIC_LEVEL_SEVEN_IDS,CLERIC_SEVENTH_LEVEL_RULES,CLERIC_LEVEL_EIGHT_IDS,CLERIC_EIGHTH_LEVEL_RULES,CLERIC_LEVEL_NINE_IDS,CLERIC_NINTH_LEVEL_RULES} from './cleric-spells';
import {BARD_CANTRIP_IDS,BARD_LEVEL_ONE_IDS,BARD_FIRST_LEVEL_RULES} from './bard-spells';
import type {WizardSpellRule} from './wizard-spell-details';

const warlockSpells=[...WARLOCK_LEVEL_ONE_CANTRIPS,...WARLOCK_LEVEL_ONE_SPELLS,...WARLOCK_LEVEL_TWO_SPELLS,...WARLOCK_LEVEL_THREE_SPELLS,...WARLOCK_LEVEL_FOUR_SPELLS,...WARLOCK_LEVEL_FIVE_SPELLS,...WARLOCK_LEVEL_SIX_SPELLS,...WARLOCK_LEVEL_SEVEN_SPELLS,...WARLOCK_LEVEL_EIGHT_SPELLS,...WARLOCK_LEVEL_NINE_SPELLS];
const combined=new Map<string,WizardSpellRule>([...WIZARD_SPELL_RULES,...warlockSpells,...WARLOCK_FIEND_LEVEL_THREE_SPELLS,...WARLOCK_FIEND_LEVEL_FIVE_SPELLS,...WARLOCK_FIEND_LEVEL_SEVEN_SPELLS,...WARLOCK_FIEND_LEVEL_NINE_SPELLS,...TOME_EXTRA_SPELL_RULES,...DRUID_SECOND_LEVEL_NEW_RULES,...DRUID_THIRD_LEVEL_NEW_RULES].map(rule=>[rule.id,rule]));
for(const rule of [...DRUID_FIRST_LEVEL_NEW_RULES,...DRUID_FOURTH_LEVEL_NEW_RULES,...DRUID_FIFTH_LEVEL_NEW_RULES,...DRUID_SIXTH_LEVEL_NEW_RULES,...DRUID_SEVENTH_LEVEL_NEW_RULES,...DRUID_EIGHTH_LEVEL_NEW_RULES,...DRUID_NINTH_LEVEL_NEW_RULES,...PALADIN_FIRST_LEVEL_RULES,...PALADIN_SECOND_LEVEL_RULES,...PALADIN_THIRD_LEVEL_RULES,...PALADIN_FOURTH_LEVEL_RULES,...PALADIN_FIFTH_LEVEL_RULES,...BLESSED_WARRIOR_RULES,...RANGER_FIRST_LEVEL_RULES,...RANGER_SECOND_LEVEL_RULES,...CLERIC_FIRST_LEVEL_RULES,...CLERIC_SECOND_LEVEL_RULES,...CLERIC_THIRD_LEVEL_RULES,...CLERIC_FIFTH_LEVEL_RULES,...CLERIC_SIXTH_LEVEL_RULES,...CLERIC_SEVENTH_LEVEL_RULES,...CLERIC_EIGHTH_LEVEL_RULES,...CLERIC_NINTH_LEVEL_RULES,...BARD_FIRST_LEVEL_RULES])if(!combined.has(rule.id))combined.set(rule.id,rule);
export const SHARED_SPELL_RULES=Object.freeze([...combined.values()].sort((a,b)=>a.level-b.level||a.name.localeCompare(b.name,'es')));
/** Índice único de fichas consultado tanto por las clases como por el libro público. */
export const SHARED_SPELL_BY_ID:ReadonlyMap<string,(typeof SHARED_SPELL_RULES)[number]>=new Map(SHARED_SPELL_RULES.map(rule=>[rule.id,rule]));
export function sharedSpellRule(id:string){return SHARED_SPELL_BY_ID.get(id);}
export const DRUID_SPELL_IDS=Object.freeze(SHARED_SPELL_RULES.filter(rule=>(DRUID_SRD_SPELL_IDS as readonly string[]).includes(rule.id)).map(rule=>rule.id));
export const DRUID_SPELL_RULES=Object.freeze(SHARED_SPELL_RULES.filter(rule=>DRUID_SPELL_IDS.includes(rule.id)));
export const DRUID_SPELLS_PENDING=Object.freeze(DRUID_SRD_SPELL_IDS.filter(id=>!combined.has(id)));
export const PALADIN_SPELL_IDS:readonly string[]=Object.freeze(PALADIN_SRD_SPELL_IDS.filter(id=>combined.has(id)));
export const SHARED_CLASS_SPELL_LISTS=Object.freeze([
 {id:'wizard',label:'Mago',spellIds:WIZARD_SPELL_RULES.map(rule=>rule.id)},
 {id:'warlock',label:'Brujo',spellIds:[...new Set(warlockSpells.map(rule=>rule.id))]},
 {id:'druid',label:'Druida',spellIds:DRUID_SPELL_IDS},
 {id:'paladin',label:'Paladín',spellIds:PALADIN_SPELL_IDS},
 {id:'cleric',label:'Clérigo',spellIds:[...CLERIC_CANTRIP_IDS,...CLERIC_LEVEL_ONE_IDS,...CLERIC_LEVEL_TWO_IDS,...CLERIC_LEVEL_THREE_IDS,...CLERIC_LEVEL_FOUR_IDS,...CLERIC_LEVEL_FIVE_IDS,...CLERIC_LEVEL_SIX_IDS,...CLERIC_LEVEL_SEVEN_IDS,...CLERIC_LEVEL_EIGHT_IDS,...CLERIC_LEVEL_NINE_IDS]},
 {id:'bard',label:'Bardo',spellIds:[...BARD_CANTRIP_IDS,...BARD_LEVEL_ONE_IDS]},
 {id:'ranger',label:'Explorador',spellIds:[...RANGER_LEVEL_ONE_IDS,...RANGER_LEVEL_TWO_IDS,...RANGER_LEVEL_THREE_IDS,...RANGER_LEVEL_FOUR_IDS,...RANGER_LEVEL_FIVE_IDS].filter(id=>combined.has(id))},
 {id:'fiend',label:'Patrón Infernal',spellIds:[...WARLOCK_FIEND_LEVEL_THREE_SPELLS,...WARLOCK_FIEND_LEVEL_FIVE_SPELLS,...WARLOCK_FIEND_LEVEL_SEVEN_SPELLS,...WARLOCK_FIEND_LEVEL_NINE_SPELLS].map(rule=>rule.id)},
 ...DRUID_LANDS.map(land=>({id:`land_${land}`,label:`Círculo de la Tierra · ${CIRCLE_LAND_SPELLS[land].label}`,spellIds:[...circleLandSpellIds(land,9)]})),
]);
export const WIZARD_SPELL_IDS=new Set(WIZARD_SPELL_RULES.map(rule=>rule.id));
export const WARLOCK_SPELL_IDS=new Set(warlockSpells.map(rule=>rule.id));
