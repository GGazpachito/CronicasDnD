/** Progresión del Druida SRD 5.2.1: niveles 1 a 20.
 * Forma salvaje consulta exclusivamente el Bestiario compartido. Las decisiones
 * de partida no se ejecutan sin la confirmación del jugador.
 */
import {ABILITIES,abilityModifiers,proficiencyBonus,type Ability,type AbilityScores} from './abilities';
import {validateGeneratedAbilities,type AbilityGenerationMethod} from './ability-generation';
import {BACKGROUNDS,SPECIES_NAMES,type BackgroundId,type SpeciesId} from './guided';
import {calculateSkillBonuses,calculateSavingThrows,type Skill} from './proficiencies';
import {validateCompanionSheets,type CompanionSheet} from './companions';
import {BESTIARY_ENTRIES,challengeRatingValue,findBestiaryCreature,type BestiaryEntry} from './bestiary';
import {DRUID_SPELL_RULES,sharedSpellRule} from './shared-spell-catalog';
import {circleLandSpellIds,isDruidLand,druidNaturesWard,type DruidLand} from './druid-circle-land';
import {validateCharacterProfile,type CharacterProfile} from './character-profile';
import {ARMORS,calculateArmorClass,type ArmorId} from './defense';
import {equippedArmor,hasEquippedShield,type InventoryAction,type InventoryState} from './inventory';
import {collectMagicWardBonuses} from './magic-wards';
import {collectDamageDefenses} from './damage-defenses';
import type {IncomingDamageType} from './incoming';
import {spellRangeFeetForCharacter} from './wizard-spell-details';
import {druidInventory,type DruidEquipmentChoice} from './druid-inventory';
import type {BackgroundEquipmentChoice} from './background-equipment';
import {applyFighterAbilityImprovement,type FighterAbilityImprovement} from './progression';
import {grantsFromMagicInitiate,type SpellGrant} from './origin-magic';
import {validateHumanOriginFeat} from './origin-feats';
import {ALTERNATIVE_FEATS} from './feats';
import {EPIC_BOONS,type EpicBoonChoice} from './epic-boons';
import {applyLevel19Choice,type Level19Choice} from './level19-feats';

export const DRUID_SKILL_OPTIONS:readonly Skill[]=['animal_handling','arcana','insight','medicine','nature','perception','religion','survival'];
export type DruidElementalFury='potent_spellcasting'|'primal_strike';
export type PrimalOrder='magician'|'warden';
export type GuidedDruidInput=Readonly<{
 classId:'druid';level:1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20;name:string;background:BackgroundId;species:SpeciesId;
 assignedAbilities:AbilityScores;abilityGenerationMethod?:AbilityGenerationMethod;
 increaseMode:'two_plus_one'|'three_ones';plusTwoAbility:Ability;plusOneAbility:Ability;
 druidSkills:readonly Skill[];primalOrder:PrimalOrder;cantripIds:readonly string[];preparedIds:readonly string[];
 /** Una forma es un ID del Bestiario, nunca un bloque de estadísticas copiado. */
 knownForms?:readonly string[];level2HitDieRoll?:number;
 /** Nivel 3: Círculo de la Tierra, terreno renovable tras descanso largo. */
 circleLand?:DruidLand;level3HitDieRoll?:number;
 /** Se conserva la selección del nivel 2 para una bajada reversible. */
 previousLevel2PreparedIds?:readonly string[];previousLevel2CantripIds?:readonly string[];
 /** Nivel 4: dote transversal y decisiones previas para regresar exactamente a nivel 3. */
 level4Improvement?:FighterAbilityImprovement;level4HitDieRoll?:number;
 previousLevel3PreparedIds?:readonly string[];previousLevel3CantripIds?:readonly string[];previousLevel3KnownForms?:readonly string[];
 /** Nivel 5: nuevos conjuros, PG y registro de nivel 4 para descenso reversible. */
 level5HitDieRoll?:number;previousLevel4PreparedIds?:readonly string[];previousLevel4CantripIds?:readonly string[];previousLevel4KnownForms?:readonly string[];
 /** Nivel 6: Recuperación natural del Círculo de la Tierra y retorno exacto a nivel 5. */
 level6HitDieRoll?:number;previousLevel5PreparedIds?:readonly string[];previousLevel5CantripIds?:readonly string[];previousLevel5KnownForms?:readonly string[];
 /** Nivel 7: elección permanente de Furia elemental e historial de nivel 6. */
 elementalFury?:DruidElementalFury;level7HitDieRoll?:number;previousLevel6PreparedIds?:readonly string[];previousLevel6CantripIds?:readonly string[];previousLevel6KnownForms?:readonly string[];
 level8Improvement?:FighterAbilityImprovement;level8HitDieRoll?:number;previousLevel7PreparedIds?:readonly string[];previousLevel7CantripIds?:readonly string[];previousLevel7KnownForms?:readonly string[];
 /** Nivel 9: magia de nivel 5 e historial reversible del nivel 8. */
 level9HitDieRoll?:number;previousLevel8PreparedIds?:readonly string[];previousLevel8CantripIds?:readonly string[];previousLevel8KnownForms?:readonly string[];
 /** Nivel 10: nuevo truco y preparado, con historial de nivel 9. */
 level10HitDieRoll?:number;previousLevel9PreparedIds?:readonly string[];previousLevel9CantripIds?:readonly string[];previousLevel9KnownForms?:readonly string[];
 /** Nivel 11: magia de nivel 6. */
 level11HitDieRoll?:number;previousLevel10PreparedIds?:readonly string[];previousLevel10CantripIds?:readonly string[];previousLevel10KnownForms?:readonly string[];
 /** Nivel 12: tercera mejora de característica o dote y elecciones previas. */
 level12Improvement?:FighterAbilityImprovement;level12HitDieRoll?:number;previousLevel11PreparedIds?:readonly string[];previousLevel11CantripIds?:readonly string[];previousLevel11KnownForms?:readonly string[];
 /** Nivel 13: magia de nivel 7. */
 level13HitDieRoll?:number;previousLevel12PreparedIds?:readonly string[];previousLevel12CantripIds?:readonly string[];previousLevel12KnownForms?:readonly string[];
 /** Nivel 14: historial reversible, sin ampliar la capacidad de magia. */
 level14HitDieRoll?:number;previousLevel13PreparedIds?:readonly string[];previousLevel13CantripIds?:readonly string[];previousLevel13KnownForms?:readonly string[];
 /** Nivel 15: historial reversible y magia de nivel 8. */
 level15HitDieRoll?:number;previousLevel14PreparedIds?:readonly string[];previousLevel14CantripIds?:readonly string[];previousLevel14KnownForms?:readonly string[];
 /** Nivel 16: cuarta mejora y repertorios previos. */
 level16Improvement?:FighterAbilityImprovement;level16HitDieRoll?:number;previousLevel15PreparedIds?:readonly string[];previousLevel15CantripIds?:readonly string[];previousLevel15KnownForms?:readonly string[];
 /** Nivel 17: repertorios previos y dado de golpe. */
 level17HitDieRoll?:number;previousLevel16PreparedIds?:readonly string[];previousLevel16CantripIds?:readonly string[];previousLevel16KnownForms?:readonly string[];
 /** Nivel 18: historial reversible. */
 level18HitDieRoll?:number;previousLevel17PreparedIds?:readonly string[];previousLevel17CantripIds?:readonly string[];previousLevel17KnownForms?:readonly string[];
 /** Nivel 19: elección exclusiva transversal e historial reversible. */
 epicBoon?:EpicBoonChoice;level19Feat?:FighterAbilityImprovement;level19HitDieRoll?:number;previousLevel18PreparedIds?:readonly string[];previousLevel18CantripIds?:readonly string[];previousLevel18KnownForms?:readonly string[];
 level20HitDieRoll?:number;previousLevel19PreparedIds?:readonly string[];previousLevel19CantripIds?:readonly string[];previousLevel19KnownForms?:readonly string[];
 profile?:CharacterProfile;
 companions?:readonly CompanionSheet[];
 equipmentChoice?:DruidEquipmentChoice;backgroundEquipment?:BackgroundEquipmentChoice;inventoryActions?:readonly InventoryAction[];
}>;
export type DruidEquipmentDisposition='merged'|'dropped'|'worn';
export type DruidWildEquipment=Readonly<{armorId:ArmorId|null;armor:DruidEquipmentDisposition;shield:DruidEquipmentDisposition;armorInstanceId?:string;shieldInstanceId?:string}>;
export type DruidTemporaryHpChoice='best'|'keep'|'replace';
/** La regla general SRD redondea hacia abajo; no hay reloj de combate automático. */
export function druidWildShapeDurationHours(level:number):number{wildShapeLimits(level);return level<2?0:Math.floor(level/2);}
export function clearDruidWildShapeEquipment(state:DruidState):DruidState{
 if(!state.wildShape.equipment)return state;
 const {equipment,...wildShape}=state.wildShape;void equipment;
 return {...state,wildShape};
}
export type WildShapeState=Readonly<{remaining:number;activeShapeId:string|null;equipment?:DruidWildEquipment}>;
function validDruidEquipmentDisposition(value:unknown):value is DruidEquipmentDisposition{return value==='merged'||value==='dropped'||value==='worn';}
/** Si la transformación deja de estar activa, descartar su declaración de equipo. */
function wildShapeWithActiveForm(wild:WildShapeState,activeShapeId:string|null,remaining=wild.remaining):WildShapeState{
 return activeShapeId?{...wild,remaining,activeShapeId}:{remaining,activeShapeId:null};
}
export type DruidDeathMarks=Readonly<{successes:readonly [boolean,boolean,boolean];failures:readonly [boolean,boolean,boolean]}>;
export type DruidSanctuaryState=Readonly<{roundsRemaining:number;inside:boolean}>;
export type DruidSanctuaryAction='activate'|'end'|'advanceRound'|'enter'|'leave';
export type DruidState=Readonly<{hitPointsCurrent:number;temporaryHitPoints:number;spellSlotsSpent:readonly boolean[];wildShape:WildShapeState;heroicInspiration:boolean;manualDeathMarks?:DruidDeathMarks;
 /** Indicador histórico de uso diario de Resurgimiento salvaje (compatible con esquema 5). */
 wildResurgenceSlotRestored?:boolean;
 /** Ranura adicional de nivel 1: ausencia en guardados antiguos no implica una ranura nueva. */
 wildResurgenceSlotSpent?:boolean;
 /** Familiar feérico concedido por Compañero salvaje. */
 wildCompanion?:Readonly<{formId:string;dismissed:boolean}>;
 /** Recuperación natural del Círculo: dos beneficios independientes, cada uno 1/descanso largo. */
 naturalRecoveryFreeCastUsed?:boolean;naturalRecoverySlotsUsed?:boolean;
 /** Zona activa, duración y presencia indicadas por el jugador; sin mapa de combate. */
 sanctuary?:DruidSanctuaryState;
 /** La iluminación es una circunstancia declarada por el jugador. */
 nightSpiritDimLight?:boolean;
 /** Ranura adicional de Archidruida: su presencia registra el uso diario. */
 archdruidSlot?:Readonly<{level:2|4|6|8;spent:boolean}>;}>;
export type DruidSnapshot=Readonly<{schemaVersion:5;ruleset:'dnd-2024';input:GuidedDruidInput;druidState:DruidState}>;
export type CalculatedDruid=Readonly<{
 level:1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20;abilityScores:AbilityScores;abilityModifiers:Record<Ability,number>;proficiencyBonus:number;
 savingThrowBonuses:Record<Ability,number>;skillBonuses:Record<Skill,number>;trainedSkills:ReadonlySet<Skill>;trainedSaves:ReadonlySet<Ability>;
 maximumHitPoints:number;armorClass:number;initiative:number;spellSaveDC:number;spellAttackBonus:number;
 armorDescription:string;inventory:InventoryState;
 cantripCount:number;preparedCount:number;slotCount:number;wildShapeMaximum:number;features:readonly string[];
 damageResistances:readonly string[];conditionImmunities:readonly string[];truesightFeet:number;
 featIds:readonly string[];featSpells:readonly SpellGrant[];featToolIds:readonly string[];
}>;
const DRUID_SPELLS=new Map(DRUID_SPELL_RULES.map(spell=>[spell.id,spell]));
export const DRUID_DEFAULT_FORMS=['rat','riding_horse','spider','wolf'] as const;
export const DRUID_DEFAULT_CANTRIPS=['druidcraft','produce_flame'] as const;
export const DRUID_DEFAULT_PREPARED=['charm_person','detect_magic','jump','thunderwave'] as const;

export function wildShapeLimits(level:number){
 if(!Number.isInteger(level)||level<1||level>20)throw new RangeError('Nivel de Druida inválido');
 return {known:level>=8?8:level>=4?6:level>=2?4:0,
  maximum:level>=17?4:level>=6?3:level>=2?2:0,
  maxChallengeRating:level>=8?1:level>=4?0.5:0.25,fly:level>=8};
}
/** No se consideran bestias los dragones, feéricos ni los bloques de enjambre.
 * Tampoco se ofrece el alias antiguo de la serpiente por duplicado.
 */
export function druidBestiaryBeasts():readonly BestiaryEntry[]{
 return BESTIARY_ENTRIES.filter(entry=>entry.sheet.creatureType==='Bestia'&&entry.id!=='poisonous_snake');
}
export function druidShapeAdvice(level:number,entry:BestiaryEntry):readonly string[]{
 const reasons:string[]=[];
 if(level<2)reasons.push('Forma salvaje se desbloquea en el nivel 2.');
 if(entry.sheet.creatureType!=='Bestia')reasons.push('La criatura no es una Bestia.');
 const limits=wildShapeLimits(level);
 if(challengeRatingValue(entry.sheet.challengeRating)>limits.maxChallengeRating)reasons.push(`El máximo recomendado es VD ${limits.maxChallengeRating}.`);
 if(!limits.fly&&/vuelo/i.test(entry.sheet.speed))reasons.push('El vuelo se desbloquea en el nivel 8.');
 return reasons;
}
function uniqueSpells(ids:readonly string[],level:0|1|2|3|4|5|6|7|8|9){
 if(!Array.isArray(ids)||new Set(ids).size!==ids.length||ids.some(id=>{const spell=DRUID_SPELLS.get(id);return !spell||(level===0?spell.level!==0:spell.level<1||spell.level>level);}))throw new RangeError('Selección de conjuros del Druida no válida');
}
export function calculateDruid(input:GuidedDruidInput):CalculatedDruid{
 if(!input||input.classId!=='druid'||![1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20].includes(input.level))throw new RangeError('Solo se admite Druida de niveles 1 a 20 en este paquete');
 if(typeof input.name!=='string'||input.name.trim().length<1||input.name.length>120)throw new RangeError('Introduce el nombre del Druida');
 validateGeneratedAbilities(input.assignedAbilities,input.abilityGenerationMethod??'standard_array');
 if(input.profile!==undefined)validateCharacterProfile(input.profile);
 const background=BACKGROUNDS[input.background];
 if(!background||!Object.hasOwn(SPECIES_NAMES,input.species))throw new RangeError('Trasfondo o especie no disponibles');
 const available:readonly Ability[]=background.abilities;
 if(input.increaseMode!=='two_plus_one'&&input.increaseMode!=='three_ones')throw new RangeError('Método de mejora de trasfondo inválido');
 if(input.increaseMode==='two_plus_one'&&(!available.includes(input.plusTwoAbility)||!available.includes(input.plusOneAbility)||input.plusTwoAbility===input.plusOneAbility))throw new RangeError('Elige dos características diferentes del trasfondo');
 const scores={...input.assignedAbilities};
 if(input.increaseMode==='three_ones')for(const a of available)scores[a]+=1;
 else {scores[input.plusTwoAbility]+=2;scores[input.plusOneAbility]+=1;}
 if(ABILITIES.some(a=>scores[a]>20))throw new RangeError('Las mejoras del trasfondo no pueden superar 20');
 if(!Array.isArray(input.druidSkills)||input.druidSkills.length!==2||new Set(input.druidSkills).size!==2||input.druidSkills.some(skill=>!DRUID_SKILL_OPTIONS.includes(skill)||background.skills.includes(skill as never)))throw new RangeError('Selecciona dos habilidades distintas del Druida no concedidas por el trasfondo');
 if(input.companions!==undefined)validateCompanionSheets(input.companions);
 if(input.primalOrder!=='magician'&&input.primalOrder!=='warden')throw new RangeError('Selecciona la Orden Primordial');
 uniqueSpells(input.cantripIds,0);uniqueSpells(input.preparedIds,input.level>=17?9:input.level>=15?8:input.level>=13?7:input.level>=11?6:input.level>=9?5:input.level>=7?4:input.level>=5?3:input.level>=3?2:1);
 if(input.cantripIds.length!==(input.primalOrder==='magician'?3:2)+(input.level>=4?1:0)+(input.level>=10?1:0))throw new RangeError('Selección de trucos: el Druida aprende un truco adicional en niveles 4 y 10; Mago de la naturaleza añade otro');
 const preparedMaximum=input.level===1?4:input.level===2?5:input.level===3?6:input.level===4?7:input.level===5?9:input.level===6?10:input.level===7?11:input.level===8?12:input.level===9?14:input.level===10?15:input.level>=20?22:input.level>=19?21:input.level>=18?20:input.level>=17?19:input.level>=15?18:input.level>=13?17:16;
 if(input.preparedIds.length!==preparedMaximum)throw new RangeError(`El Druida de nivel ${input.level} prepara ${preparedMaximum} conjuros ordinarios`);
 if(input.level===1&&(input.knownForms!==undefined||input.level2HitDieRoll!==undefined))throw new RangeError('Forma salvaje no está disponible en nivel 1');
 if(input.level>=2){
  if(input.knownForms===undefined||input.knownForms.length!==wildShapeLimits(input.level).known||new Set(input.knownForms).size!==input.knownForms.length||input.knownForms.some(id=>!druidBestiaryBeasts().some(entry=>entry.id===id)))throw new RangeError(`El Druida debe registrar ${input.level>=8?'ocho':input.level>=4?'seis':'cuatro'} formas distintas del bestiario`);
  if(input.level2HitDieRoll!==undefined&&(!Number.isInteger(input.level2HitDieRoll)||input.level2HitDieRoll<1||input.level2HitDieRoll>8))throw new RangeError('Dado de golpe d8 inválido');
 }
 if(input.level<3&&(input.circleLand!==undefined||input.level3HitDieRoll!==undefined||input.previousLevel2PreparedIds!==undefined||input.previousLevel2CantripIds!==undefined))throw new RangeError('El Círculo de la Tierra se desbloquea en nivel 3');
 if(input.level>=3){
  if(!isDruidLand(input.circleLand))throw new RangeError('Elige un terreno del Círculo de la Tierra');
  if(input.level3HitDieRoll!==undefined&&(!Number.isInteger(input.level3HitDieRoll)||input.level3HitDieRoll<1||input.level3HitDieRoll>8))throw new RangeError('Dado de golpe de nivel 3 inválido');
  if(!input.previousLevel2PreparedIds||!input.previousLevel2CantripIds||input.previousLevel2PreparedIds.length!==5||input.previousLevel2CantripIds.length!==(input.primalOrder==='magician'?3:2))throw new RangeError('Faltan las elecciones anteriores del Druida');
  uniqueSpells(input.previousLevel2PreparedIds,1);uniqueSpells(input.previousLevel2CantripIds,0);
 }
 if(input.level<4&&(input.level4Improvement!==undefined||input.level4HitDieRoll!==undefined||input.previousLevel3PreparedIds!==undefined||input.previousLevel3CantripIds!==undefined||input.previousLevel3KnownForms!==undefined))throw new RangeError('La mejora de nivel 4 aún no está disponible');
 const featSpells:SpellGrant[]=[];
 const featToolIds:string[]=[];
 const trainedSkills=new Set<Skill>([...background.skills,...input.druidSkills]);
 if(input.level>=4){
  if(input.level4HitDieRoll!==undefined&&(!Number.isInteger(input.level4HitDieRoll)||input.level4HitDieRoll<1||input.level4HitDieRoll>8))throw new RangeError('Dado de golpe de nivel 4 inválido');
  if(!input.previousLevel3PreparedIds||!input.previousLevel3CantripIds||!input.previousLevel3KnownForms||input.previousLevel3PreparedIds.length!==6||input.previousLevel3CantripIds.length!==(input.primalOrder==='magician'?3:2)||input.previousLevel3KnownForms.length!==4)throw new RangeError('Faltan las elecciones anteriores del Druida de nivel 3');
  uniqueSpells(input.previousLevel3PreparedIds,2);uniqueSpells(input.previousLevel3CantripIds,0);
  if(new Set(input.previousLevel3KnownForms).size!==4||input.previousLevel3KnownForms.some(id=>!druidBestiaryBeasts().some(entry=>entry.id===id)))throw new RangeError('Historial de Forma salvaje inválido');
  const improved=applyFighterAbilityImprovement(scores,input.level4Improvement!,4,{classId:'druid',backgroundFeat:background.feat});
  Object.assign(scores,improved);
  const feat=input.level4Improvement;
  if(feat?.mode==='feat'){
   if(feat.feat==='skilled'){
    const granted=validateHumanOriginFeat('skilled',feat.details,4);
    for(const skill of granted.skillProficiencies){if(trainedSkills.has(skill))throw new RangeError(`Competente no puede repetir ${skill}`);trainedSkills.add(skill);}
    featToolIds.push(...granted.toolProficiencies);
   }
   if(feat.feat==='magic_initiate'){
    const granted=validateHumanOriginFeat('magic_initiate',feat.details,4);
    if(granted.magicInitiate)featSpells.push(...grantsFromMagicInitiate(granted.magicInitiate,'level_feat').map(spell=>({...spell,sourceInstance:'nivel 4'})));
   }
  }
 }
 if(input.level<5&&(input.level5HitDieRoll!==undefined||input.previousLevel4PreparedIds!==undefined||input.previousLevel4CantripIds!==undefined||input.previousLevel4KnownForms!==undefined))throw new RangeError('Resurgimiento salvaje y los registros de nivel 5 aún no están disponibles');
 if(input.level>=5){
  if(input.level5HitDieRoll!==undefined&&(!Number.isInteger(input.level5HitDieRoll)||input.level5HitDieRoll<1||input.level5HitDieRoll>8))throw new RangeError('Dado de golpe de nivel 5 inválido');
  if(!input.previousLevel4PreparedIds||!input.previousLevel4CantripIds||!input.previousLevel4KnownForms||input.previousLevel4PreparedIds.length!==7||input.previousLevel4CantripIds.length!==(input.primalOrder==='magician'?4:3)||input.previousLevel4KnownForms.length!==6)throw new RangeError('Faltan las elecciones anteriores del Druida de nivel 4');
  uniqueSpells(input.previousLevel4PreparedIds,2);uniqueSpells(input.previousLevel4CantripIds,0);
  if(new Set(input.previousLevel4KnownForms).size!==6||input.previousLevel4KnownForms.some(id=>!druidBestiaryBeasts().some(entry=>entry.id===id)))throw new RangeError('Historial de Forma salvaje de nivel 4 inválido');
 }
 if(input.level<6&&(input.level6HitDieRoll!==undefined||input.previousLevel5PreparedIds!==undefined||input.previousLevel5CantripIds!==undefined||input.previousLevel5KnownForms!==undefined))throw new RangeError('La Recuperación natural y el historial de nivel 6 aún no están disponibles');
 if(input.level>=6){
  if(input.level6HitDieRoll!==undefined&&(!Number.isInteger(input.level6HitDieRoll)||input.level6HitDieRoll<1||input.level6HitDieRoll>8))throw new RangeError('Dado de golpe de nivel 6 inválido');
  if(!input.previousLevel5PreparedIds||!input.previousLevel5CantripIds||!input.previousLevel5KnownForms||input.previousLevel5PreparedIds.length!==9||input.previousLevel5CantripIds.length!==(input.primalOrder==='magician'?4:3)||input.previousLevel5KnownForms.length!==6)throw new RangeError('Faltan las elecciones anteriores del Druida de nivel 5');
  uniqueSpells(input.previousLevel5PreparedIds,3);uniqueSpells(input.previousLevel5CantripIds,0);
  if(new Set(input.previousLevel5KnownForms).size!==6||input.previousLevel5KnownForms.some(id=>!druidBestiaryBeasts().some(entry=>entry.id===id)))throw new RangeError('Historial de Forma salvaje de nivel 5 inválido');
 }
 if(input.level<7&&(input.elementalFury!==undefined||input.level7HitDieRoll!==undefined||input.previousLevel6PreparedIds!==undefined||input.previousLevel6CantripIds!==undefined||input.previousLevel6KnownForms!==undefined))throw new RangeError('Furia elemental se desbloquea en nivel 7');
 if(input.level>=7){
  if(input.elementalFury!=='potent_spellcasting'&&input.elementalFury!=='primal_strike')throw new RangeError('Elige Furia elemental de nivel 7');
  if(input.level7HitDieRoll!==undefined&&(!Number.isInteger(input.level7HitDieRoll)||input.level7HitDieRoll<1||input.level7HitDieRoll>8))throw new RangeError('Dado de golpe de nivel 7 inválido');
  if(!input.previousLevel6PreparedIds||!input.previousLevel6CantripIds||!input.previousLevel6KnownForms||input.previousLevel6PreparedIds.length!==10||input.previousLevel6CantripIds.length!==(input.primalOrder==='magician'?4:3)||input.previousLevel6KnownForms.length!==6)throw new RangeError('Faltan las elecciones anteriores del Druida de nivel 6');
  uniqueSpells(input.previousLevel6PreparedIds,3);uniqueSpells(input.previousLevel6CantripIds,0);
  if(new Set(input.previousLevel6KnownForms).size!==6||input.previousLevel6KnownForms.some(id=>!druidBestiaryBeasts().some(entry=>entry.id===id)))throw new RangeError('Historial de Forma salvaje de nivel 6 inválido');
 }
 if(input.level<8&&(input.level8Improvement!==undefined||input.level8HitDieRoll!==undefined||input.previousLevel7PreparedIds!==undefined||input.previousLevel7CantripIds!==undefined||input.previousLevel7KnownForms!==undefined))throw new RangeError('La mejora de nivel 8 aún no está disponible');
 if(input.level>=8){
  if(input.level8HitDieRoll!==undefined&&(!Number.isInteger(input.level8HitDieRoll)||input.level8HitDieRoll<1||input.level8HitDieRoll>8))throw new RangeError('Dado de golpe de nivel 8 inválido');
  if(!input.previousLevel7PreparedIds||!input.previousLevel7CantripIds||!input.previousLevel7KnownForms||input.previousLevel7PreparedIds.length!==11||input.previousLevel7CantripIds.length!==(input.primalOrder==='magician'?4:3)||input.previousLevel7KnownForms.length!==6)throw new RangeError('Faltan las elecciones anteriores del Druida de nivel 7');
  uniqueSpells(input.previousLevel7PreparedIds,4);uniqueSpells(input.previousLevel7CantripIds,0);
  if(new Set(input.previousLevel7KnownForms).size!==6||input.previousLevel7KnownForms.some(id=>!druidBestiaryBeasts().some(entry=>entry.id===id)))throw new RangeError('Historial de Forma salvaje de nivel 7 inválido');
  const feat=input.level8Improvement;
  if(!feat)throw new RangeError('Elige una mejora o dote de nivel 8');
  Object.assign(scores,applyFighterAbilityImprovement(scores,feat,8,{classId:'druid',backgroundFeat:background.feat,otherFeats:[input.level4Improvement]}));
  if(feat.mode==='feat'&&feat.feat==='skilled'){
   const granted=validateHumanOriginFeat('skilled',feat.details,8);
   for(const skill of granted.skillProficiencies){if(trainedSkills.has(skill))throw new RangeError(`Competente no puede repetir ${skill}`);trainedSkills.add(skill);}
   for(const tool of granted.toolProficiencies){if(featToolIds.includes(tool))throw new RangeError(`Competente no puede repetir ${tool}`);featToolIds.push(tool);}
  }
  if(feat.mode==='feat'&&feat.feat==='magic_initiate'){
   const granted=validateHumanOriginFeat('magic_initiate',feat.details,8);
   if(granted.magicInitiate)featSpells.push(...grantsFromMagicInitiate(granted.magicInitiate,'level_feat').map(spell=>({...spell,sourceInstance:'nivel 8'})));
  }
 }
 if(input.level<9&&(input.level9HitDieRoll!==undefined||input.previousLevel8PreparedIds!==undefined||input.previousLevel8CantripIds!==undefined||input.previousLevel8KnownForms!==undefined))throw new RangeError('El historial de nivel 9 aún no está disponible');
 if(input.level>=9){
  if(input.level9HitDieRoll!==undefined&&(!Number.isInteger(input.level9HitDieRoll)||input.level9HitDieRoll<1||input.level9HitDieRoll>8))throw new RangeError('Dado de golpe de nivel 9 inválido');
  if(!input.previousLevel8PreparedIds||!input.previousLevel8CantripIds||!input.previousLevel8KnownForms||input.previousLevel8PreparedIds.length!==12||input.previousLevel8CantripIds.length!==(input.primalOrder==='magician'?4:3)||input.previousLevel8KnownForms.length!==8)throw new RangeError('Faltan las elecciones anteriores del Druida de nivel 8');
  uniqueSpells(input.previousLevel8PreparedIds,4);uniqueSpells(input.previousLevel8CantripIds,0);
  if(new Set(input.previousLevel8KnownForms).size!==8||input.previousLevel8KnownForms.some(id=>!druidBestiaryBeasts().some(entry=>entry.id===id)))throw new RangeError('Historial de Forma salvaje de nivel 8 inválido');
 }
 if(input.level<10&&(input.level10HitDieRoll!==undefined||input.previousLevel9PreparedIds!==undefined||input.previousLevel9CantripIds!==undefined||input.previousLevel9KnownForms!==undefined))throw new RangeError('El historial de nivel 10 aún no está disponible');
 if(input.level>=10){
  if(input.level10HitDieRoll!==undefined&&(!Number.isInteger(input.level10HitDieRoll)||input.level10HitDieRoll<1||input.level10HitDieRoll>8))throw new RangeError('Dado de golpe de nivel 10 inválido');
  if(!input.previousLevel9PreparedIds||!input.previousLevel9CantripIds||!input.previousLevel9KnownForms||input.previousLevel9PreparedIds.length!==14||input.previousLevel9CantripIds.length!==(input.primalOrder==='magician'?4:3)||input.previousLevel9KnownForms.length!==8)throw new RangeError('Faltan las elecciones anteriores del Druida de nivel 9');
  uniqueSpells(input.previousLevel9PreparedIds,5);uniqueSpells(input.previousLevel9CantripIds,0);
  if(new Set(input.previousLevel9KnownForms).size!==8||input.previousLevel9KnownForms.some(id=>!druidBestiaryBeasts().some(entry=>entry.id===id)))throw new RangeError('Historial de Forma salvaje de nivel 9 inválido');
 }
 if(input.level<11&&(input.level11HitDieRoll!==undefined||input.previousLevel10PreparedIds!==undefined||input.previousLevel10CantripIds!==undefined||input.previousLevel10KnownForms!==undefined))throw new RangeError('El historial de nivel 11 aún no está disponible');
 if(input.level>=11){
  if(input.level11HitDieRoll!==undefined&&(!Number.isInteger(input.level11HitDieRoll)||input.level11HitDieRoll<1||input.level11HitDieRoll>8))throw new RangeError('Dado de golpe de nivel 11 inválido');
  if(!input.previousLevel10PreparedIds||!input.previousLevel10CantripIds||!input.previousLevel10KnownForms||input.previousLevel10PreparedIds.length!==15||input.previousLevel10CantripIds.length!==(input.primalOrder==='magician'?5:4)||input.previousLevel10KnownForms.length!==8)throw new RangeError('Faltan las elecciones anteriores del Druida de nivel 10');
  uniqueSpells(input.previousLevel10PreparedIds,5);uniqueSpells(input.previousLevel10CantripIds,0);
  if(new Set(input.previousLevel10KnownForms).size!==8||input.previousLevel10KnownForms.some(id=>!druidBestiaryBeasts().some(entry=>entry.id===id)))throw new RangeError('Historial de Forma salvaje de nivel 10 inválido');
 }
 if(input.level<12&&(input.level12Improvement!==undefined||input.level12HitDieRoll!==undefined||input.previousLevel11PreparedIds!==undefined||input.previousLevel11CantripIds!==undefined||input.previousLevel11KnownForms!==undefined))throw new RangeError('La mejora de nivel 12 aún no está disponible');
 if(input.level>=12){
  if(input.level12HitDieRoll!==undefined&&(!Number.isInteger(input.level12HitDieRoll)||input.level12HitDieRoll<1||input.level12HitDieRoll>8))throw new RangeError('Dado de golpe de nivel 12 inválido');
  if(!input.previousLevel11PreparedIds||!input.previousLevel11CantripIds||!input.previousLevel11KnownForms||input.previousLevel11PreparedIds.length!==16||input.previousLevel11CantripIds.length!==(input.primalOrder==='magician'?5:4)||input.previousLevel11KnownForms.length!==8)throw new RangeError('Faltan las elecciones anteriores del Druida de nivel 11');
  uniqueSpells(input.previousLevel11PreparedIds,6);uniqueSpells(input.previousLevel11CantripIds,0);
  if(new Set(input.previousLevel11KnownForms).size!==8||input.previousLevel11KnownForms.some(id=>!druidBestiaryBeasts().some(entry=>entry.id===id)))throw new RangeError('Historial de Forma salvaje de nivel 11 inválido');
  const feat=input.level12Improvement;
  if(!feat)throw new RangeError('Elige una mejora o dote de nivel 12');
  Object.assign(scores,applyFighterAbilityImprovement(scores,feat,12,{classId:'druid',backgroundFeat:background.feat,otherFeats:[input.level4Improvement,input.level8Improvement]}));
  if(feat.mode==='feat'&&feat.feat==='skilled'){
   const granted=validateHumanOriginFeat('skilled',feat.details,12);
   for(const skill of granted.skillProficiencies){if(trainedSkills.has(skill))throw new RangeError(`Competente no puede repetir ${skill}`);trainedSkills.add(skill);}
   for(const tool of granted.toolProficiencies){if(featToolIds.includes(tool))throw new RangeError(`Competente no puede repetir ${tool}`);featToolIds.push(tool);}
  }
  if(feat.mode==='feat'&&feat.feat==='magic_initiate'){
   const granted=validateHumanOriginFeat('magic_initiate',feat.details,12);
   if(granted.magicInitiate)featSpells.push(...grantsFromMagicInitiate(granted.magicInitiate,'level_feat').map(spell=>({...spell,sourceInstance:'nivel 12'})));
  }
 }
 if(input.level<13&&(input.level13HitDieRoll!==undefined||input.previousLevel12PreparedIds!==undefined||input.previousLevel12CantripIds!==undefined||input.previousLevel12KnownForms!==undefined))throw new RangeError('El historial de nivel 13 aún no está disponible');
 if(input.level>=13){
  if(input.level13HitDieRoll!==undefined&&(!Number.isInteger(input.level13HitDieRoll)||input.level13HitDieRoll<1||input.level13HitDieRoll>8))throw new RangeError('Dado de golpe de nivel 13 inválido');
  if(!input.previousLevel12PreparedIds||!input.previousLevel12CantripIds||!input.previousLevel12KnownForms||input.previousLevel12PreparedIds.length!==16||input.previousLevel12CantripIds.length!==(input.primalOrder==='magician'?5:4)||input.previousLevel12KnownForms.length!==8)throw new RangeError('Faltan las elecciones anteriores del Druida de nivel 12');
  uniqueSpells(input.previousLevel12PreparedIds,6);uniqueSpells(input.previousLevel12CantripIds,0);
  if(new Set(input.previousLevel12KnownForms).size!==8||input.previousLevel12KnownForms.some(id=>!druidBestiaryBeasts().some(entry=>entry.id===id)))throw new RangeError('Historial de Forma salvaje de nivel 12 inválido');
 }
 if(input.level<14&&(input.level14HitDieRoll!==undefined||input.previousLevel13PreparedIds!==undefined||input.previousLevel13CantripIds!==undefined||input.previousLevel13KnownForms!==undefined))throw new RangeError('El historial de nivel 14 aún no está disponible');
 if(input.level>=14){
  if(input.level14HitDieRoll!==undefined&&(!Number.isInteger(input.level14HitDieRoll)||input.level14HitDieRoll<1||input.level14HitDieRoll>8))throw new RangeError('Dado de golpe de nivel 14 inválido');
  if(!input.previousLevel13PreparedIds||!input.previousLevel13CantripIds||!input.previousLevel13KnownForms||input.previousLevel13PreparedIds.length!==17||input.previousLevel13CantripIds.length!==(input.primalOrder==='magician'?5:4)||input.previousLevel13KnownForms.length!==8)throw new RangeError('Faltan las elecciones anteriores del Druida de nivel 13');
  uniqueSpells(input.previousLevel13PreparedIds,7);uniqueSpells(input.previousLevel13CantripIds,0);
  if(new Set(input.previousLevel13KnownForms).size!==8||input.previousLevel13KnownForms.some(id=>!druidBestiaryBeasts().some(entry=>entry.id===id)))throw new RangeError('Historial de Forma salvaje de nivel 13 inválido');
 }
 if(input.level<15&&(input.level15HitDieRoll!==undefined||input.previousLevel14PreparedIds!==undefined||input.previousLevel14CantripIds!==undefined||input.previousLevel14KnownForms!==undefined))throw new RangeError('El historial de nivel 15 aún no está disponible');
 if(input.level>=15){
  if(input.level15HitDieRoll!==undefined&&(!Number.isInteger(input.level15HitDieRoll)||input.level15HitDieRoll<1||input.level15HitDieRoll>8))throw new RangeError('Dado de golpe de nivel 15 inválido');
  if(!input.previousLevel14PreparedIds||!input.previousLevel14CantripIds||!input.previousLevel14KnownForms||input.previousLevel14PreparedIds.length!==17||input.previousLevel14CantripIds.length!==(input.primalOrder==='magician'?5:4)||input.previousLevel14KnownForms.length!==8)throw new RangeError('Faltan las elecciones anteriores del Druida de nivel 14');
  uniqueSpells(input.previousLevel14PreparedIds,7);uniqueSpells(input.previousLevel14CantripIds,0);
  if(new Set(input.previousLevel14KnownForms).size!==8||input.previousLevel14KnownForms.some(id=>!druidBestiaryBeasts().some(entry=>entry.id===id)))throw new RangeError('Historial de Forma salvaje de nivel 14 inválido');
 }
 if(input.level<16&&(input.level16Improvement!==undefined||input.level16HitDieRoll!==undefined||input.previousLevel15PreparedIds!==undefined||input.previousLevel15CantripIds!==undefined||input.previousLevel15KnownForms!==undefined))throw new RangeError('La mejora de nivel 16 aún no está disponible');
 if(input.level>=16){
  if(input.level16HitDieRoll!==undefined&&(!Number.isInteger(input.level16HitDieRoll)||input.level16HitDieRoll<1||input.level16HitDieRoll>8))throw new RangeError('Dado de golpe de nivel 16 inválido');
  if(!input.previousLevel15PreparedIds||!input.previousLevel15CantripIds||!input.previousLevel15KnownForms||input.previousLevel15PreparedIds.length!==18||input.previousLevel15CantripIds.length!==(input.primalOrder==='magician'?5:4)||input.previousLevel15KnownForms.length!==8)throw new RangeError('Faltan las elecciones anteriores del Druida de nivel 15');
  uniqueSpells(input.previousLevel15PreparedIds,8);uniqueSpells(input.previousLevel15CantripIds,0);
  if(new Set(input.previousLevel15KnownForms).size!==8||input.previousLevel15KnownForms.some(id=>!druidBestiaryBeasts().some(entry=>entry.id===id)))throw new RangeError('Historial de Forma salvaje de nivel 15 inválido');
  const feat=input.level16Improvement;
  if(!feat)throw new RangeError('Elige una mejora o dote de nivel 16');
  Object.assign(scores,applyFighterAbilityImprovement(scores,feat,16,{classId:'druid',backgroundFeat:background.feat,otherFeats:[input.level4Improvement,input.level8Improvement,input.level12Improvement]}));
  if(feat.mode==='feat'&&feat.feat==='skilled'){
   const granted=validateHumanOriginFeat('skilled',feat.details,16);
   for(const skill of granted.skillProficiencies){if(trainedSkills.has(skill))throw new RangeError(`Competente no puede repetir ${skill}`);trainedSkills.add(skill);}
   for(const tool of granted.toolProficiencies){if(featToolIds.includes(tool))throw new RangeError(`Competente no puede repetir ${tool}`);featToolIds.push(tool);}
  }
  if(feat.mode==='feat'&&feat.feat==='magic_initiate'){
   const granted=validateHumanOriginFeat('magic_initiate',feat.details,16);
   if(granted.magicInitiate)featSpells.push(...grantsFromMagicInitiate(granted.magicInitiate,'level_feat').map(spell=>({...spell,sourceInstance:'nivel 16'})));
  }
 }
 if(input.level<17&&(input.level17HitDieRoll!==undefined||input.previousLevel16PreparedIds!==undefined||input.previousLevel16CantripIds!==undefined||input.previousLevel16KnownForms!==undefined))throw new RangeError('El historial de nivel 17 aún no está disponible');
 if(input.level>=17){
  if(input.level17HitDieRoll!==undefined&&(!Number.isInteger(input.level17HitDieRoll)||input.level17HitDieRoll<1||input.level17HitDieRoll>8))throw new RangeError('Dado de golpe de nivel 17 inválido');
  if(!input.previousLevel16PreparedIds||!input.previousLevel16CantripIds||!input.previousLevel16KnownForms||input.previousLevel16PreparedIds.length!==18||input.previousLevel16CantripIds.length!==(input.primalOrder==='magician'?5:4)||input.previousLevel16KnownForms.length!==8)throw new RangeError('Faltan las elecciones anteriores del Druida de nivel 16');
  uniqueSpells(input.previousLevel16PreparedIds,8);uniqueSpells(input.previousLevel16CantripIds,0);
  if(new Set(input.previousLevel16KnownForms).size!==8||input.previousLevel16KnownForms.some(id=>!druidBestiaryBeasts().some(entry=>entry.id===id)))throw new RangeError('Historial de Forma salvaje de nivel 16 inválido');
 }
 if(input.level<18&&(input.level18HitDieRoll!==undefined||input.previousLevel17PreparedIds!==undefined||input.previousLevel17CantripIds!==undefined||input.previousLevel17KnownForms!==undefined))throw new RangeError('El historial de nivel 18 aún no está disponible');
 if(input.level>=18){
  if(input.level18HitDieRoll!==undefined&&(!Number.isInteger(input.level18HitDieRoll)||input.level18HitDieRoll<1||input.level18HitDieRoll>8))throw new RangeError('Dado de golpe de nivel 18 inválido');
  if(!input.previousLevel17PreparedIds||!input.previousLevel17CantripIds||!input.previousLevel17KnownForms||input.previousLevel17PreparedIds.length!==19||input.previousLevel17CantripIds.length!==(input.primalOrder==='magician'?5:4)||input.previousLevel17KnownForms.length!==8)throw new RangeError('Faltan las elecciones anteriores del Druida de nivel 17');
  uniqueSpells(input.previousLevel17PreparedIds,9);uniqueSpells(input.previousLevel17CantripIds,0);
  if(new Set(input.previousLevel17KnownForms).size!==8||input.previousLevel17KnownForms.some(id=>!druidBestiaryBeasts().some(entry=>entry.id===id)))throw new RangeError('Historial de Forma salvaje de nivel 17 inválido');
 }
 if(input.level<19&&(input.epicBoon!==undefined||input.level19Feat!==undefined||input.level19HitDieRoll!==undefined||input.previousLevel18PreparedIds!==undefined||input.previousLevel18CantripIds!==undefined||input.previousLevel18KnownForms!==undefined))throw new RangeError('La mejora de nivel 19 aún no está disponible');
 if(input.level>=19){
  if(input.level19HitDieRoll!==undefined&&(!Number.isInteger(input.level19HitDieRoll)||input.level19HitDieRoll<1||input.level19HitDieRoll>8))throw new RangeError('Dado de golpe de nivel 19 inválido');
  if(!input.previousLevel18PreparedIds||!input.previousLevel18CantripIds||!input.previousLevel18KnownForms||input.previousLevel18PreparedIds.length!==20||input.previousLevel18CantripIds.length!==(input.primalOrder==='magician'?5:4)||input.previousLevel18KnownForms.length!==8)throw new RangeError('Faltan las elecciones anteriores del Druida de nivel 18');
  uniqueSpells(input.previousLevel18PreparedIds,9);uniqueSpells(input.previousLevel18CantripIds,0);
  if(new Set(input.previousLevel18KnownForms).size!==8||input.previousLevel18KnownForms.some(id=>!druidBestiaryBeasts().some(entry=>entry.id===id)))throw new RangeError('Historial de Forma salvaje de nivel 18 inválido');
  const feat=input.level19Feat;
  Object.assign(scores,applyLevel19Choice(scores,{epicBoon:input.epicBoon,level19Feat:feat},{classId:'druid',backgroundFeat:background.feat,otherFeats:[input.level4Improvement,input.level8Improvement,input.level12Improvement,input.level16Improvement]}));
  if(feat?.mode==='feat'&&feat.feat==='skilled'){
   const granted=validateHumanOriginFeat('skilled',feat.details,19);
   for(const skill of granted.skillProficiencies){if(trainedSkills.has(skill))throw new RangeError(`Competente no puede repetir ${skill}`);trainedSkills.add(skill);}
   for(const tool of granted.toolProficiencies){if(featToolIds.includes(tool))throw new RangeError(`Competente no puede repetir ${tool}`);featToolIds.push(tool);}
  }
  if(feat?.mode==='feat'&&feat.feat==='magic_initiate'){
   const granted=validateHumanOriginFeat('magic_initiate',feat.details,19);
   if(granted.magicInitiate)featSpells.push(...grantsFromMagicInitiate(granted.magicInitiate,'level_feat').map(spell=>({...spell,sourceInstance:'nivel 19'})));
  }
 }
 if(input.level<20&&(input.level20HitDieRoll!==undefined||input.previousLevel19PreparedIds!==undefined||input.previousLevel19CantripIds!==undefined||input.previousLevel19KnownForms!==undefined))throw new RangeError('Archidruida aún no disponible');
 if(input.level===20){
  if(input.level20HitDieRoll!==undefined&&(!Number.isInteger(input.level20HitDieRoll)||input.level20HitDieRoll<1||input.level20HitDieRoll>8))throw new RangeError('Dado de golpe de nivel 20 inválido');
  if(!input.previousLevel19PreparedIds||!input.previousLevel19CantripIds||!input.previousLevel19KnownForms||input.previousLevel19PreparedIds.length!==21||input.previousLevel19CantripIds.length!==(input.primalOrder==='magician'?5:4)||input.previousLevel19KnownForms.length!==8)throw new RangeError('Faltan las elecciones anteriores del Druida de nivel 19');
  uniqueSpells(input.previousLevel19PreparedIds,9);uniqueSpells(input.previousLevel19CantripIds,0);
  if(new Set(input.previousLevel19KnownForms).size!==8||input.previousLevel19KnownForms.some(id=>!druidBestiaryBeasts().some(entry=>entry.id===id)))throw new RangeError('Historial de Forma salvaje de nivel 19 inválido');
 }
 const ward=druidNaturesWard(input.level,input.circleLand);
 const abilityMods=abilityModifiers(scores) as Record<Ability,number>;
 const pb=proficiencyBonus(input.level);
 const skillBonuses={...calculateSkillBonuses(scores,input.level,{skills:[...trainedSkills]})};
 if(input.primalOrder==='magician')for(const skill of ['arcana','nature'] as const)skillBonuses[skill]+=Math.max(1,abilityMods.wisdom);
 const trainedSaves=new Set<Ability>(['intelligence','wisdom']);
 const slotCount=input.level===1?2:input.level===2?3:input.level===3?6:input.level===4?7:input.level===5?9:input.level===6?10:input.level===7?11:input.level===8?12:input.level===9?14:input.level===10?15:input.level>=20?22:input.level>=19?21:input.level>=18?20:input.level>=17?19:input.level>=15?18:input.level>=13?17:16;
 const maximumHitPoints=8+abilityMods.constitution+(input.level>=2?Math.max(1,(input.level2HitDieRoll??5)+abilityMods.constitution):0)+(input.level>=3?Math.max(1,(input.level3HitDieRoll??5)+abilityMods.constitution):0)+(input.level>=4?Math.max(1,(input.level4HitDieRoll??5)+abilityMods.constitution):0)+(input.level>=5?Math.max(1,(input.level5HitDieRoll??5)+abilityMods.constitution):0)+(input.level>=6?Math.max(1,(input.level6HitDieRoll??5)+abilityMods.constitution):0)+(input.level>=7?Math.max(1,(input.level7HitDieRoll??5)+abilityMods.constitution):0)+(input.level>=8?Math.max(1,(input.level8HitDieRoll??5)+abilityMods.constitution):0)+(input.level>=9?Math.max(1,(input.level9HitDieRoll??5)+abilityMods.constitution):0)+(input.level>=10?Math.max(1,(input.level10HitDieRoll??5)+abilityMods.constitution):0)+(input.level>=11?Math.max(1,(input.level11HitDieRoll??5)+abilityMods.constitution):0)+(input.level>=12?Math.max(1,(input.level12HitDieRoll??5)+abilityMods.constitution):0)+(input.level>=13?Math.max(1,(input.level13HitDieRoll??5)+abilityMods.constitution):0)+(input.level>=14?Math.max(1,(input.level14HitDieRoll??5)+abilityMods.constitution):0)+(input.level>=15?Math.max(1,(input.level15HitDieRoll??5)+abilityMods.constitution):0)+(input.level>=16?Math.max(1,(input.level16HitDieRoll??5)+abilityMods.constitution):0)+(input.level>=17?Math.max(1,(input.level17HitDieRoll??5)+abilityMods.constitution):0)+(input.level>=18?Math.max(1,(input.level18HitDieRoll??5)+abilityMods.constitution):0)+(input.level>=19?Math.max(1,(input.level19HitDieRoll??5)+abilityMods.constitution):0)+(input.level>=20?Math.max(1,(input.level20HitDieRoll??5)+abilityMods.constitution):0)+(input.species==='dwarf'?input.level:0);
 const inventory=druidInventory(input);
 const armor=equippedArmor(inventory),shieldEquipped=hasEquippedShield(inventory);
 const magicBonuses=collectMagicWardBonuses(inventory.magicItems);
 const magicSavingBonus=magicBonuses.reduce((sum,item)=>sum+item.savingThrows,0);
 const armorClass=calculateArmorClass({strengthScore:scores.strength,dexterityScore:scores.dexterity,armor,
  shieldEquipped,shieldTrained:true,additionalBonus:magicBonuses.reduce((sum,item)=>sum+item.armorClass,0)}).value;
 const savingThrowBonuses={...calculateSavingThrows(scores,input.level,{savingThrows:[...trainedSaves]})};
 for(const ability of ABILITIES)savingThrowBonuses[ability]+=magicSavingBonus;
 return {level:input.level,abilityScores:scores,abilityModifiers:abilityMods,proficiencyBonus:pb,
  savingThrowBonuses,skillBonuses,
  trainedSkills,trainedSaves,maximumHitPoints,armorClass,armorDescription:(armor?`Armadura equipada${shieldEquipped?' y escudo':''}`:shieldEquipped?'Sin armadura y con escudo':'Sin armadura')+(magicBonuses.some(item=>item.armorClass>0)?' · bonificadores mágicos activos':''),inventory,initiative:abilityMods.dexterity+((background.feat==='alert'||input.level4Improvement?.mode==='feat'&&input.level4Improvement.feat==='alert'||input.level8Improvement?.mode==='feat'&&input.level8Improvement.feat==='alert'||input.level12Improvement?.mode==='feat'&&input.level12Improvement.feat==='alert'||input.level16Improvement?.mode==='feat'&&input.level16Improvement.feat==='alert'||input.level19Feat?.mode==='feat'&&input.level19Feat.feat==='alert')?pb:0),
  spellSaveDC:8+pb+abilityMods.wisdom,spellAttackBonus:pb+abilityMods.wisdom,
  cantripCount:input.cantripIds.length,preparedCount:input.preparedIds.length,slotCount,
  wildShapeMaximum:wildShapeLimits(input.level).maximum,
  features:['Lanzamiento de conjuros','Druídico',`Orden Primordial: ${input.primalOrder==='magician'?'Mago de la naturaleza':'Guardián'}`,...(input.level>=2?['Forma salvaje','Compañero salvaje']:[]),...(input.level>=3?['Círculo de la Tierra','Conjuros del círculo','Auxilio de la Tierra']:[]),...(input.level>=4?['Mejora de característica',...(input.level4Improvement?.mode==='feat'?[`Dote: ${ALTERNATIVE_FEATS[input.level4Improvement.feat!]}`]:[])]:[]),...(input.level>=5?['Resurgimiento salvaje']:[]),...(input.level>=6?['Recuperación natural']:[]),...(input.level>=7?['Furia elemental']:[]),...(input.level>=8?['Mejora de característica de nivel 8',...(input.level8Improvement?.mode==='feat'?[`Dote: ${ALTERNATIVE_FEATS[input.level8Improvement.feat!]}`]:[])]:[]),...(input.level>=10?['Protección de la naturaleza','Auxilio de la Tierra mejorado']:[]),...(input.level>=12?['Mejora de característica de nivel 12',...(input.level12Improvement?.mode==='feat'?[`Dote: ${ALTERNATIVE_FEATS[input.level12Improvement.feat!]}`]:[])]:[]),...(input.level>=14?['Santuario de la naturaleza','Auxilio de la Tierra 4d6']:[]),...(input.level>=15?['Furia elemental mejorada']:[]),...(input.level>=16?['Mejora de característica de nivel 16',...(input.level16Improvement?.mode==='feat'?[`Dote: ${ALTERNATIVE_FEATS[input.level16Improvement.feat!]}`]:[])]:[]),...(input.level>=18?['Conjuros de bestia']:[]),...(input.level>=19?[input.epicBoon?EPIC_BOONS[input.epicBoon.id]:input.level19Feat?.mode==='feat'?`Dote de nivel 19: ${ALTERNATIVE_FEATS[input.level19Feat.feat!]}`:'Mejora de característica de nivel 19']:[]),...(input.level>=20?['Archidruida','Forma salvaje perpetua','Mago de la naturaleza (Archidruida)','Longevidad']:[])],
  damageResistances:ward.damageResistances,conditionImmunities:ward.conditionImmunities,truesightFeet:input.epicBoon?.id==='truesight'?60:0,
  featIds:[input.level4Improvement,input.level8Improvement,input.level12Improvement,input.level16Improvement,input.level19Feat].flatMap(feat=>feat?.mode==='feat'?[feat.feat!]:[]),featSpells,featToolIds,
 };
}
export function initialDruidState(input:GuidedDruidInput):DruidState{
 const sheet=calculateDruid(input);
 return {hitPointsCurrent:sheet.maximumHitPoints,temporaryHitPoints:0,spellSlotsSpent:Array.from({length:sheet.slotCount},()=>false),
  wildShape:{remaining:sheet.wildShapeMaximum,activeShapeId:null},heroicInspiration:false,...(input.level>=6?{naturalRecoveryFreeCastUsed:false,naturalRecoverySlotsUsed:false}:{})};
}
export function validateDruidState(input:GuidedDruidInput,state:DruidState):void{
 const sheet=calculateDruid(input);
 if(!state||!Number.isInteger(state.hitPointsCurrent)||state.hitPointsCurrent<0||state.hitPointsCurrent>sheet.maximumHitPoints||!Number.isInteger(state.temporaryHitPoints)||state.temporaryHitPoints<0||state.temporaryHitPoints>9999)throw new RangeError('Puntos de golpe de Druida inválidos');
 if(!Array.isArray(state.spellSlotsSpent)||state.spellSlotsSpent.length!==sheet.slotCount||state.spellSlotsSpent.some(x=>typeof x!=='boolean'))throw new RangeError('Ranuras mágicas del Druida inválidas');
 const wild=state.wildShape;
 if(!wild||!Number.isInteger(wild.remaining)||wild.remaining<0||wild.remaining>sheet.wildShapeMaximum||wild.activeShapeId!==null&&(!input.knownForms?.includes(wild.activeShapeId)||input.level<2))throw new RangeError('Recursos de Forma salvaje inválidos');
 if(wild.equipment!==undefined){const gear=wild.equipment;if(!wild.activeShapeId||!gear||typeof gear!=='object'||Array.isArray(gear)||Object.keys(gear).some(key=>!['armorId','armor','shield','armorInstanceId','shieldInstanceId'].includes(key))||!validDruidEquipmentDisposition(gear.armor)||!validDruidEquipmentDisposition(gear.shield)||!(gear.armorId===null||typeof gear.armorId==='string'&&Object.hasOwn(ARMORS,gear.armorId))||gear.armorId===null&&gear.armor!=='merged'||[gear.armorInstanceId,gear.shieldInstanceId].some(id=>id!==undefined&&(typeof id!=='string'||!/^ward-[1-9]\d{0,4}$/.test(id)))||gear.armorId===null&&gear.armorInstanceId!==undefined)throw new RangeError('Equipo de Forma salvaje inválido');}

 if(typeof state.heroicInspiration!=='boolean')throw new RangeError('Inspiración heroica inválida');
 if(state.wildResurgenceSlotRestored!==undefined&&(input.level<5||typeof state.wildResurgenceSlotRestored!=='boolean'))throw new RangeError('Estado de Resurgimiento salvaje inválido');
 if(state.wildResurgenceSlotSpent!==undefined&&(input.level<5||state.wildResurgenceSlotRestored!==true||typeof state.wildResurgenceSlotSpent!=='boolean'))throw new RangeError('Ranura adicional de Resurgimiento salvaje inválida');
 if(state.wildCompanion!==undefined){const companion=state.wildCompanion;if(input.level<2||!companion||typeof companion!=='object'||Array.isArray(companion)||Object.keys(companion).some(key=>!['formId','dismissed'].includes(key))||!druidWildCompanionForms().some(entry=>entry.id===companion.formId)||typeof companion.dismissed!=='boolean')throw new RangeError('Compañero salvaje inválido');}
 if(state.naturalRecoveryFreeCastUsed!==undefined&&(input.level<6||typeof state.naturalRecoveryFreeCastUsed!=='boolean'))throw new RangeError('Estado del lanzamiento gratuito de Recuperación natural inválido');
 if(state.naturalRecoverySlotsUsed!==undefined&&(input.level<6||typeof state.naturalRecoverySlotsUsed!=='boolean'))throw new RangeError('Estado de ranuras de Recuperación natural inválido');
 if(state.nightSpiritDimLight!==undefined&&(input.level<19||input.epicBoon?.id!=='night_spirit'||typeof state.nightSpiritDimLight!=='boolean'))throw new RangeError('Estado de Espíritu nocturno inválido');
 if(state.archdruidSlot!==undefined){
  const slot=state.archdruidSlot;
  if(input.level!==20||!slot||typeof slot!=='object'||Array.isArray(slot)||Object.keys(slot).some(key=>!['level','spent'].includes(key))||![2,4,6,8].includes(slot.level)||typeof slot.spent!=='boolean')throw new RangeError('Ranura de Archidruida inválida');
 }
 if(state.sanctuary!==undefined){
  const zone=state.sanctuary;
  if(input.level<14||!input.circleLand||!zone||typeof zone!=='object'||Array.isArray(zone)||Object.keys(zone).some(key=>!['roundsRemaining','inside'].includes(key))||!Number.isInteger(zone.roundsRemaining)||zone.roundsRemaining<1||zone.roundsRemaining>10||typeof zone.inside!=='boolean')throw new RangeError('Estado de Santuario de la naturaleza inválido');
 }
 if(state.manualDeathMarks){
  if(Object.keys(state.manualDeathMarks).some(key=>!['successes','failures'].includes(key))||!['successes','failures'].every(key=>Array.isArray(state.manualDeathMarks?.[key as keyof DruidDeathMarks])&&state.manualDeathMarks[key as keyof DruidDeathMarks].length===3&&state.manualDeathMarks[key as keyof DruidDeathMarks].every(value=>typeof value==='boolean')))throw new RangeError('Salvaciones de muerte inválidas');
 }
}
export function makeDruidSnapshot(input:GuidedDruidInput,state:DruidState):DruidSnapshot{
 validateDruidState(input,state);
 return {schemaVersion:5,ruleset:'dnd-2024',input,druidState:state};
}
export function validateDruidSnapshot(raw:unknown):DruidSnapshot{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new RangeError('Guardado de Druida inválido');
 const source=raw as Record<string,unknown>;
 if(source.schemaVersion!==5||source.ruleset!=='dnd-2024'||Object.keys(source).some(key=>!['schemaVersion','ruleset','input','druidState'].includes(key)))throw new RangeError('Versión o estructura de Druida incompatible');
 const allowed=['classId','level','name','background','species','assignedAbilities','abilityGenerationMethod','increaseMode','plusTwoAbility','plusOneAbility','druidSkills','primalOrder','cantripIds','preparedIds','knownForms','level2HitDieRoll','circleLand','level3HitDieRoll','previousLevel2PreparedIds','previousLevel2CantripIds','level4Improvement','level4HitDieRoll','previousLevel3PreparedIds','previousLevel3CantripIds','previousLevel3KnownForms','level5HitDieRoll','previousLevel4PreparedIds','previousLevel4CantripIds','previousLevel4KnownForms','level6HitDieRoll','previousLevel5PreparedIds','previousLevel5CantripIds','previousLevel5KnownForms','elementalFury','level7HitDieRoll','previousLevel6PreparedIds','previousLevel6CantripIds','previousLevel6KnownForms','level8Improvement','level8HitDieRoll','previousLevel7PreparedIds','previousLevel7CantripIds','previousLevel7KnownForms','level9HitDieRoll','previousLevel8PreparedIds','previousLevel8CantripIds','previousLevel8KnownForms','level10HitDieRoll','previousLevel9PreparedIds','previousLevel9CantripIds','previousLevel9KnownForms','level11HitDieRoll','previousLevel10PreparedIds','previousLevel10CantripIds','previousLevel10KnownForms','level12Improvement','level12HitDieRoll','previousLevel11PreparedIds','previousLevel11CantripIds','previousLevel11KnownForms','level13HitDieRoll','previousLevel12PreparedIds','previousLevel12CantripIds','previousLevel12KnownForms','level14HitDieRoll','previousLevel13PreparedIds','previousLevel13CantripIds','previousLevel13KnownForms','level15HitDieRoll','previousLevel14PreparedIds','previousLevel14CantripIds','previousLevel14KnownForms','level16Improvement','level16HitDieRoll','previousLevel15PreparedIds','previousLevel15CantripIds','previousLevel15KnownForms','level17HitDieRoll','previousLevel16PreparedIds','previousLevel16CantripIds','previousLevel16KnownForms','level18HitDieRoll','previousLevel17PreparedIds','previousLevel17CantripIds','previousLevel17KnownForms','epicBoon','level19Feat','level19HitDieRoll','previousLevel18PreparedIds','previousLevel18CantripIds','previousLevel18KnownForms','level20HitDieRoll','previousLevel19PreparedIds','previousLevel19CantripIds','previousLevel19KnownForms','profile','companions','equipmentChoice','backgroundEquipment','inventoryActions'];
 if(!source.input||typeof source.input!=='object'||Array.isArray(source.input)||Object.keys(source.input).some(key=>!allowed.includes(key)))throw new RangeError('Elecciones del Druida desconocidas');
 if(!source.druidState||typeof source.druidState!=='object'||Array.isArray(source.druidState)||Object.keys(source.druidState).some(key=>!['hitPointsCurrent','temporaryHitPoints','spellSlotsSpent','wildShape','heroicInspiration','manualDeathMarks','wildResurgenceSlotRestored','wildResurgenceSlotSpent','wildCompanion','naturalRecoveryFreeCastUsed','naturalRecoverySlotsUsed','sanctuary','nightSpiritDimLight','archdruidSlot'].includes(key)))throw new RangeError('Estado del Druida desconocido');
 const input=source.input as GuidedDruidInput,state=source.druidState as DruidState;
 makeDruidSnapshot(input,state);
 if(Object.keys(state.wildShape).some(key=>!['remaining','activeShapeId','equipment'].includes(key)))throw new RangeError('Datos extraños de Forma salvaje');
 return JSON.parse(JSON.stringify(source)) as DruidSnapshot;
}
export function advanceDruidToLevelTwo(input:GuidedDruidInput,state:DruidState,choices:{knownForms:readonly string[];preparedIds:readonly string[];level2HitDieRoll?:number}){
 if(input.level!==1)throw new RangeError('La transición es exclusivamente de nivel 1 a 2');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:2,knownForms:[...choices.knownForms],preparedIds:[...choices.preparedIds],level2HitDieRoll:choices.level2HitDieRoll};
 const sheet=calculateDruid(next),old=calculateDruid(input);
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent)),spellSlotsSpent:[...state.spellSlotsSpent,false],wildShape:{remaining:2,activeShapeId:null}};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelOne(input:GuidedDruidInput,state:DruidState){
 if(input.level!==2)throw new RangeError('Solo puedes descender del nivel 2 al 1');
 validateDruidState(input,state);
 const {knownForms,level2HitDieRoll,...rest}=input;void knownForms;void level2HitDieRoll;
 const previous:GuidedDruidInput={...rest,level:1,preparedIds:input.preparedIds.slice(0,4)};
 const sheet=calculateDruid(previous),old=calculateDruid(input);
 const {wildCompanion,...remainingState}=state;void wildCompanion;
 const out:DruidState={...remainingState,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:state.spellSlotsSpent.slice(0,2),wildShape:{remaining:0,activeShapeId:null}};
 validateDruidState(previous,out);return {input:previous,state:out};
}
export function advanceDruidToLevelThree(input:GuidedDruidInput,state:DruidState,choices:{circleLand:DruidLand;preparedIds:readonly string[];cantripIds?:readonly string[];level3HitDieRoll?:number}){
 if(input.level!==2)throw new RangeError('La transición es exclusivamente del nivel 2 al 3');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:3,circleLand:choices.circleLand,preparedIds:[...choices.preparedIds],cantripIds:[...(choices.cantripIds??input.cantripIds)],level3HitDieRoll:choices.level3HitDieRoll,
  previousLevel2PreparedIds:[...input.preparedIds],previousLevel2CantripIds:[...input.cantripIds]};
 const sheet=calculateDruid(next),old=calculateDruid(input);
 // Nivel 3: se añade una ranura de nivel 1 y dos de nivel 2.
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent)),spellSlotsSpent:[...state.spellSlotsSpent,false,false,false]};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelTwo(input:GuidedDruidInput,state:DruidState){
 if(input.level!==3)throw new RangeError('Solo puedes descender del nivel 3 al 2');
 validateDruidState(input,state);
 const {circleLand,level3HitDieRoll,previousLevel2PreparedIds,previousLevel2CantripIds,...rest}=input;
 void circleLand;void level3HitDieRoll;
 const previous:GuidedDruidInput={...rest,level:2,preparedIds:[...(previousLevel2PreparedIds??[])],cantripIds:[...(previousLevel2CantripIds??[])]};
 const sheet=calculateDruid(previous),old=calculateDruid(input);
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:state.spellSlotsSpent.slice(0,3)};
 validateDruidState(previous,out);return {input:previous,state:out};
}
export function advanceDruidToLevelFour(input:GuidedDruidInput,state:DruidState,choices:{improvement:FighterAbilityImprovement;knownForms:readonly string[];preparedIds:readonly string[];cantripIds:readonly string[];level4HitDieRoll?:number}){
 if(input.level!==3)throw new RangeError('La transición es exclusivamente del nivel 3 al 4');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:4,level4Improvement:choices.improvement,level4HitDieRoll:choices.level4HitDieRoll,
  knownForms:[...choices.knownForms],preparedIds:[...choices.preparedIds],cantripIds:[...choices.cantripIds],
  previousLevel3PreparedIds:[...input.preparedIds],previousLevel3CantripIds:[...input.cantripIds],previousLevel3KnownForms:[...(input.knownForms??[])]};
 const sheet=calculateDruid(next),old=calculateDruid(input);
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent,false]};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelThree(input:GuidedDruidInput,state:DruidState){
 if(input.level!==4)throw new RangeError('Solo puedes descender del nivel 4 al 3');
 validateDruidState(input,state);
 const {level4Improvement,level4HitDieRoll,previousLevel3PreparedIds,previousLevel3CantripIds,previousLevel3KnownForms,...rest}=input;
 void level4Improvement;void level4HitDieRoll;
 const previous:GuidedDruidInput={...rest,level:3,preparedIds:[...(previousLevel3PreparedIds??[])],cantripIds:[...(previousLevel3CantripIds??[])],knownForms:[...(previousLevel3KnownForms??[])]};
 const sheet=calculateDruid(previous),old=calculateDruid(input);
 const active=state.wildShape.activeShapeId;
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:state.spellSlotsSpent.slice(0,6),
  wildShape:wildShapeWithActiveForm(state.wildShape,active&&previous.knownForms?.includes(active)?active:null)};
 validateDruidState(previous,out);return {input:previous,state:out};
}
export function advanceDruidToLevelFive(input:GuidedDruidInput,state:DruidState,choices:{preparedIds:readonly string[];cantripIds?:readonly string[];level5HitDieRoll?:number}){
 if(input.level!==4)throw new RangeError('La transición es exclusivamente del nivel 4 al 5');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:5,preparedIds:[...choices.preparedIds],cantripIds:[...(choices.cantripIds??input.cantripIds)],level5HitDieRoll:choices.level5HitDieRoll,
  previousLevel4PreparedIds:[...input.preparedIds],previousLevel4CantripIds:[...input.cantripIds],previousLevel4KnownForms:[...(input.knownForms??[])]};
 const sheet=calculateDruid(next),old=calculateDruid(input);
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent,false,false],wildResurgenceSlotRestored:false};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelFour(input:GuidedDruidInput,state:DruidState){
 if(input.level!==5)throw new RangeError('Solo puedes descender del nivel 5 al 4');
 validateDruidState(input,state);
 const {level5HitDieRoll,previousLevel4PreparedIds,previousLevel4CantripIds,previousLevel4KnownForms,...rest}=input;
 void level5HitDieRoll;
 const previous:GuidedDruidInput={...rest,level:4,preparedIds:[...(previousLevel4PreparedIds??[])],cantripIds:[...(previousLevel4CantripIds??[])],knownForms:[...(previousLevel4KnownForms??[])]};
 const sheet=calculateDruid(previous),old=calculateDruid(input);
 const active=state.wildShape.activeShapeId;
 const {wildResurgenceSlotRestored,wildResurgenceSlotSpent,...stateWithoutResurgence}=state;
 void wildResurgenceSlotRestored;void wildResurgenceSlotSpent;
 const out:DruidState={...stateWithoutResurgence,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:state.spellSlotsSpent.slice(0,7),
  wildShape:wildShapeWithActiveForm(state.wildShape,active&&previous.knownForms?.includes(active)?active:null)};
 validateDruidState(previous,out);return {input:previous,state:out};
}
export function advanceDruidToLevelSix(input:GuidedDruidInput,state:DruidState,choices:{preparedIds:readonly string[];cantripIds?:readonly string[];level6HitDieRoll?:number}){
 if(input.level!==5)throw new RangeError('La transición es exclusivamente del nivel 5 al 6');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:6,preparedIds:[...choices.preparedIds],cantripIds:[...(choices.cantripIds??input.cantripIds)],level6HitDieRoll:choices.level6HitDieRoll,
  previousLevel5PreparedIds:[...input.preparedIds],previousLevel5CantripIds:[...input.cantripIds],previousLevel5KnownForms:[...(input.knownForms??[])]};
 const sheet=calculateDruid(next),old=calculateDruid(input);
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent,false],
  wildShape:{...state.wildShape,remaining:Math.min(sheet.wildShapeMaximum,state.wildShape.remaining+1)},naturalRecoveryFreeCastUsed:false,naturalRecoverySlotsUsed:false};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelFive(input:GuidedDruidInput,state:DruidState){
 if(input.level!==6)throw new RangeError('Solo puedes descender del nivel 6 al 5');
 validateDruidState(input,state);
 const {level6HitDieRoll,previousLevel5PreparedIds,previousLevel5CantripIds,previousLevel5KnownForms,...rest}=input;
 void level6HitDieRoll;
 const previous:GuidedDruidInput={...rest,level:5,preparedIds:[...(previousLevel5PreparedIds??[])],cantripIds:[...(previousLevel5CantripIds??[])],knownForms:[...(previousLevel5KnownForms??[])]};
 const sheet=calculateDruid(previous),old=calculateDruid(input);
 const {naturalRecoveryFreeCastUsed,naturalRecoverySlotsUsed,...stateWithoutNaturalRecovery}=state;
 void naturalRecoveryFreeCastUsed;void naturalRecoverySlotsUsed;
 const active=state.wildShape.activeShapeId;
 const out:DruidState={...stateWithoutNaturalRecovery,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:state.spellSlotsSpent.slice(0,9),
  wildShape:wildShapeWithActiveForm(state.wildShape,active&&previous.knownForms?.includes(active)?active:null,Math.max(0,state.wildShape.remaining-1))};
 validateDruidState(previous,out);return {input:previous,state:out};
}
export function advanceDruidToLevelSeven(input:GuidedDruidInput,state:DruidState,choices:{elementalFury:DruidElementalFury;preparedIds:readonly string[];cantripIds?:readonly string[];level7HitDieRoll?:number}){
 if(input.level!==6)throw new RangeError('La transición es exclusivamente del nivel 6 al 7');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:7,elementalFury:choices.elementalFury,preparedIds:[...choices.preparedIds],cantripIds:[...(choices.cantripIds??input.cantripIds)],level7HitDieRoll:choices.level7HitDieRoll,
  previousLevel6PreparedIds:[...input.preparedIds],previousLevel6CantripIds:[...input.cantripIds],previousLevel6KnownForms:[...(input.knownForms??[])]};
 const sheet=calculateDruid(next),old=calculateDruid(input);
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent,false]};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelSix(input:GuidedDruidInput,state:DruidState){
 if(input.level!==7)throw new RangeError('Solo puedes descender del nivel 7 al 6');
 validateDruidState(input,state);
 const {elementalFury,level7HitDieRoll,previousLevel6PreparedIds,previousLevel6CantripIds,previousLevel6KnownForms,...rest}=input;
 void elementalFury;void level7HitDieRoll;
 const previous:GuidedDruidInput={...rest,level:6,preparedIds:[...(previousLevel6PreparedIds??[])],cantripIds:[...(previousLevel6CantripIds??[])],knownForms:[...(previousLevel6KnownForms??[])]};
 const sheet=calculateDruid(previous),old=calculateDruid(input);
 const active=state.wildShape.activeShapeId;
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:state.spellSlotsSpent.slice(0,10),wildShape:wildShapeWithActiveForm(state.wildShape,active&&previous.knownForms?.includes(active)?active:null)};
 validateDruidState(previous,out);return {input:previous,state:out};
}
export function advanceDruidToLevelEight(input:GuidedDruidInput,state:DruidState,choices:{improvement:FighterAbilityImprovement;knownForms:readonly string[];preparedIds:readonly string[];cantripIds?:readonly string[];level8HitDieRoll?:number}){
 if(input.level!==7)throw new RangeError('La transición es exclusivamente del nivel 7 al 8');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:8,level8Improvement:choices.improvement,level8HitDieRoll:choices.level8HitDieRoll,knownForms:[...choices.knownForms],preparedIds:[...choices.preparedIds],cantripIds:[...(choices.cantripIds??input.cantripIds)],previousLevel7PreparedIds:[...input.preparedIds],previousLevel7CantripIds:[...input.cantripIds],previousLevel7KnownForms:[...(input.knownForms??[])]};
 const sheet=calculateDruid(next),old=calculateDruid(input),active=state.wildShape.activeShapeId;
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent,false],wildShape:wildShapeWithActiveForm(state.wildShape,active&&next.knownForms?.includes(active)?active:null)};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelSeven(input:GuidedDruidInput,state:DruidState){
 if(input.level!==8)throw new RangeError('Solo puedes descender del nivel 8 al 7');
 validateDruidState(input,state);
 const {level8Improvement,level8HitDieRoll,previousLevel7PreparedIds,previousLevel7CantripIds,previousLevel7KnownForms,...rest}=input;
 void level8Improvement;void level8HitDieRoll;
 const previous:GuidedDruidInput={...rest,level:7,preparedIds:[...(previousLevel7PreparedIds??[])],cantripIds:[...(previousLevel7CantripIds??[])],knownForms:[...(previousLevel7KnownForms??[])]};
 const sheet=calculateDruid(previous),old=calculateDruid(input),active=state.wildShape.activeShapeId;
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:state.spellSlotsSpent.slice(0,11),wildShape:wildShapeWithActiveForm(state.wildShape,active&&previous.knownForms?.includes(active)?active:null)};
 validateDruidState(previous,out);return {input:previous,state:out};
}
export function advanceDruidToLevelNine(input:GuidedDruidInput,state:DruidState,choices:{preparedIds:readonly string[];cantripIds?:readonly string[];level9HitDieRoll?:number}){
 if(input.level!==8)throw new RangeError('La transición es exclusivamente del nivel 8 al 9');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:9,level9HitDieRoll:choices.level9HitDieRoll,preparedIds:[...choices.preparedIds],cantripIds:[...(choices.cantripIds??input.cantripIds)],previousLevel8PreparedIds:[...input.preparedIds],previousLevel8CantripIds:[...input.cantripIds],previousLevel8KnownForms:[...(input.knownForms??[])]};
 const sheet=calculateDruid(next),old=calculateDruid(input);
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent,false,false]};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelEight(input:GuidedDruidInput,state:DruidState){
 if(input.level!==9)throw new RangeError('Solo puedes descender del nivel 9 al 8');
 validateDruidState(input,state);
 const {level9HitDieRoll,previousLevel8PreparedIds,previousLevel8CantripIds,previousLevel8KnownForms,...rest}=input;
 void level9HitDieRoll;
 const previous:GuidedDruidInput={...rest,level:8,preparedIds:[...(previousLevel8PreparedIds??[])],cantripIds:[...(previousLevel8CantripIds??[])],knownForms:[...(previousLevel8KnownForms??[])]};
 const sheet=calculateDruid(previous),old=calculateDruid(input),active=state.wildShape.activeShapeId;
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:state.spellSlotsSpent.slice(0,12),wildShape:wildShapeWithActiveForm(state.wildShape,active&&previous.knownForms?.includes(active)?active:null)};
 validateDruidState(previous,out);return {input:previous,state:out};
}
export function advanceDruidToLevelTen(input:GuidedDruidInput,state:DruidState,choices:{preparedIds:readonly string[];cantripIds:readonly string[];level10HitDieRoll?:number}){
 if(input.level!==9)throw new RangeError('La transición es exclusivamente del nivel 9 al 10');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:10,level10HitDieRoll:choices.level10HitDieRoll,preparedIds:[...choices.preparedIds],cantripIds:[...choices.cantripIds],previousLevel9PreparedIds:[...input.preparedIds],previousLevel9CantripIds:[...input.cantripIds],previousLevel9KnownForms:[...(input.knownForms??[])]};
 const sheet=calculateDruid(next),old=calculateDruid(input);
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent,false]};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelNine(input:GuidedDruidInput,state:DruidState){
 if(input.level!==10)throw new RangeError('Solo puedes descender del nivel 10 al 9');
 validateDruidState(input,state);
 const {level10HitDieRoll,previousLevel9PreparedIds,previousLevel9CantripIds,previousLevel9KnownForms,...rest}=input;
 void level10HitDieRoll;
 const previous:GuidedDruidInput={...rest,level:9,preparedIds:[...(previousLevel9PreparedIds??[])],cantripIds:[...(previousLevel9CantripIds??[])],knownForms:[...(previousLevel9KnownForms??[])]};
 const sheet=calculateDruid(previous),old=calculateDruid(input),active=state.wildShape.activeShapeId;
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:state.spellSlotsSpent.slice(0,14),wildShape:wildShapeWithActiveForm(state.wildShape,active&&previous.knownForms?.includes(active)?active:null)};
 validateDruidState(previous,out);return {input:previous,state:out};
}
export function advanceDruidToLevelEleven(input:GuidedDruidInput,state:DruidState,choices:{preparedIds:readonly string[];cantripIds:readonly string[];level11HitDieRoll?:number}){
 if(input.level!==10)throw new RangeError('La transición es exclusivamente del nivel 10 al 11');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:11,level11HitDieRoll:choices.level11HitDieRoll,preparedIds:[...choices.preparedIds],cantripIds:[...choices.cantripIds],previousLevel10PreparedIds:[...input.preparedIds],previousLevel10CantripIds:[...input.cantripIds],previousLevel10KnownForms:[...(input.knownForms??[])]};
 const sheet=calculateDruid(next),old=calculateDruid(input);
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent,false]};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelTen(input:GuidedDruidInput,state:DruidState){
 if(input.level!==11)throw new RangeError('Solo puedes descender del nivel 11 al 10');
 validateDruidState(input,state);
 const {level11HitDieRoll,previousLevel10PreparedIds,previousLevel10CantripIds,previousLevel10KnownForms,...rest}=input;
 void level11HitDieRoll;
 const previous:GuidedDruidInput={...rest,level:10,preparedIds:[...(previousLevel10PreparedIds??[])],cantripIds:[...(previousLevel10CantripIds??[])],knownForms:[...(previousLevel10KnownForms??[])]};
 const sheet=calculateDruid(previous),old=calculateDruid(input),active=state.wildShape.activeShapeId;
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:state.spellSlotsSpent.slice(0,15),wildShape:wildShapeWithActiveForm(state.wildShape,active&&previous.knownForms?.includes(active)?active:null)};
 validateDruidState(previous,out);return {input:previous,state:out};
}
export function advanceDruidToLevelTwelve(input:GuidedDruidInput,state:DruidState,choices:{improvement:FighterAbilityImprovement;preparedIds:readonly string[];cantripIds:readonly string[];level12HitDieRoll?:number}){
 if(input.level!==11)throw new RangeError('La transición es exclusivamente del nivel 11 al 12');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:12,level12Improvement:choices.improvement,level12HitDieRoll:choices.level12HitDieRoll,preparedIds:[...choices.preparedIds],cantripIds:[...choices.cantripIds],previousLevel11PreparedIds:[...input.preparedIds],previousLevel11CantripIds:[...input.cantripIds],previousLevel11KnownForms:[...(input.knownForms??[])]};
 const sheet=calculateDruid(next),old=calculateDruid(input);
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent]};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelEleven(input:GuidedDruidInput,state:DruidState){
 if(input.level!==12)throw new RangeError('Solo puedes descender del nivel 12 al 11');
 validateDruidState(input,state);
 const {level12Improvement,level12HitDieRoll,previousLevel11PreparedIds,previousLevel11CantripIds,previousLevel11KnownForms,...rest}=input;
 void level12Improvement;void level12HitDieRoll;
 const previous:GuidedDruidInput={...rest,level:11,preparedIds:[...(previousLevel11PreparedIds??[])],cantripIds:[...(previousLevel11CantripIds??[])],knownForms:[...(previousLevel11KnownForms??[])]};
 const sheet=calculateDruid(previous),old=calculateDruid(input),active=state.wildShape.activeShapeId;
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent],wildShape:wildShapeWithActiveForm(state.wildShape,active&&previous.knownForms?.includes(active)?active:null)};
 validateDruidState(previous,out);return {input:previous,state:out};
}
export function advanceDruidToLevelThirteen(input:GuidedDruidInput,state:DruidState,choices:{preparedIds:readonly string[];cantripIds:readonly string[];level13HitDieRoll?:number}){
 if(input.level!==12)throw new RangeError('La transición es exclusivamente del nivel 12 al 13');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:13,level13HitDieRoll:choices.level13HitDieRoll,preparedIds:[...choices.preparedIds],cantripIds:[...choices.cantripIds],previousLevel12PreparedIds:[...input.preparedIds],previousLevel12CantripIds:[...input.cantripIds],previousLevel12KnownForms:[...(input.knownForms??[])]};
 const sheet=calculateDruid(next),old=calculateDruid(input);
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent,false]};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelTwelve(input:GuidedDruidInput,state:DruidState){
 if(input.level!==13)throw new RangeError('Solo puedes descender del nivel 13 al 12');
 validateDruidState(input,state);
 const {level13HitDieRoll,previousLevel12PreparedIds,previousLevel12CantripIds,previousLevel12KnownForms,...rest}=input;
 void level13HitDieRoll;
 const previous:GuidedDruidInput={...rest,level:12,preparedIds:[...(previousLevel12PreparedIds??[])],cantripIds:[...(previousLevel12CantripIds??[])],knownForms:[...(previousLevel12KnownForms??[])]};
 const sheet=calculateDruid(previous),old=calculateDruid(input),active=state.wildShape.activeShapeId;
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:state.spellSlotsSpent.slice(0,16),wildShape:wildShapeWithActiveForm(state.wildShape,active&&previous.knownForms?.includes(active)?active:null)};
 validateDruidState(previous,out);return {input:previous,state:out};
}
/** Nivel 14: conserva las 17 ranuras y preparados. La selección puede revisarse. */
export function advanceDruidToLevelFourteen(input:GuidedDruidInput,state:DruidState,choices:{preparedIds:readonly string[];cantripIds:readonly string[];level14HitDieRoll?:number}){
 if(input.level!==13)throw new RangeError('La transición es exclusivamente del nivel 13 al 14');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:14,level14HitDieRoll:choices.level14HitDieRoll,preparedIds:[...choices.preparedIds],cantripIds:[...choices.cantripIds],previousLevel13PreparedIds:[...input.preparedIds],previousLevel13CantripIds:[...input.cantripIds],previousLevel13KnownForms:[...(input.knownForms??[])]};
 const sheet=calculateDruid(next),old=calculateDruid(input);
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent]};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelThirteen(input:GuidedDruidInput,state:DruidState){
 if(input.level!==14)throw new RangeError('Solo puedes descender del nivel 14 al 13');
 validateDruidState(input,state);
 const {level14HitDieRoll,previousLevel13PreparedIds,previousLevel13CantripIds,previousLevel13KnownForms,...rest}=input;
 void level14HitDieRoll;
 const previous:GuidedDruidInput={...rest,level:13,preparedIds:[...(previousLevel13PreparedIds??[])],cantripIds:[...(previousLevel13CantripIds??[])],knownForms:[...(previousLevel13KnownForms??[])]};
 const sheet=calculateDruid(previous),old=calculateDruid(input),active=state.wildShape.activeShapeId;
 const out:DruidState={...withoutDruidSanctuary(state),hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent],wildShape:wildShapeWithActiveForm(state.wildShape,active&&previous.knownForms?.includes(active)?active:null)};
 validateDruidState(previous,out);return {input:previous,state:out};
}
export function advanceDruidToLevelFifteen(input:GuidedDruidInput,state:DruidState,choices:{preparedIds:readonly string[];cantripIds:readonly string[];level15HitDieRoll?:number}){
 if(input.level!==14)throw new RangeError('La transición es exclusivamente del nivel 14 al 15');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:15,level15HitDieRoll:choices.level15HitDieRoll,preparedIds:[...choices.preparedIds],cantripIds:[...choices.cantripIds],previousLevel14PreparedIds:[...input.preparedIds],previousLevel14CantripIds:[...input.cantripIds],previousLevel14KnownForms:[...(input.knownForms??[])]};
 const sheet=calculateDruid(next),old=calculateDruid(input);
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent,false]};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelFourteen(input:GuidedDruidInput,state:DruidState){
 if(input.level!==15)throw new RangeError('Solo puedes descender del nivel 15 al 14');
 validateDruidState(input,state);
 const {level15HitDieRoll,previousLevel14PreparedIds,previousLevel14CantripIds,previousLevel14KnownForms,...rest}=input;
 void level15HitDieRoll;
 const previous:GuidedDruidInput={...rest,level:14,preparedIds:[...(previousLevel14PreparedIds??[])],cantripIds:[...(previousLevel14CantripIds??[])],knownForms:[...(previousLevel14KnownForms??[])]};
 const sheet=calculateDruid(previous),old=calculateDruid(input),active=state.wildShape.activeShapeId;
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:state.spellSlotsSpent.slice(0,17),wildShape:wildShapeWithActiveForm(state.wildShape,active&&previous.knownForms?.includes(active)?active:null)};
 validateDruidState(previous,out);return {input:previous,state:out};
}
export function advanceDruidToLevelSixteen(input:GuidedDruidInput,state:DruidState,choices:{improvement:FighterAbilityImprovement;preparedIds:readonly string[];cantripIds:readonly string[];level16HitDieRoll?:number}){
 if(input.level!==15)throw new RangeError('La transición es exclusivamente del nivel 15 al 16');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:16,level16Improvement:choices.improvement,level16HitDieRoll:choices.level16HitDieRoll,preparedIds:[...choices.preparedIds],cantripIds:[...choices.cantripIds],previousLevel15PreparedIds:[...input.preparedIds],previousLevel15CantripIds:[...input.cantripIds],previousLevel15KnownForms:[...(input.knownForms??[])]};
 const sheet=calculateDruid(next),old=calculateDruid(input);
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent]};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelFifteen(input:GuidedDruidInput,state:DruidState){
 if(input.level!==16)throw new RangeError('Solo puedes descender del nivel 16 al 15');
 validateDruidState(input,state);
 const {level16Improvement,level16HitDieRoll,previousLevel15PreparedIds,previousLevel15CantripIds,previousLevel15KnownForms,...rest}=input;
 void level16Improvement;void level16HitDieRoll;
 const previous:GuidedDruidInput={...rest,level:15,preparedIds:[...(previousLevel15PreparedIds??[])],cantripIds:[...(previousLevel15CantripIds??[])],knownForms:[...(previousLevel15KnownForms??[])]};
 const sheet=calculateDruid(previous),old=calculateDruid(input),active=state.wildShape.activeShapeId;
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent],wildShape:wildShapeWithActiveForm(state.wildShape,active&&previous.knownForms?.includes(active)?active:null)};
 validateDruidState(previous,out);return {input:previous,state:out};
}
export function advanceDruidToLevelSeventeen(input:GuidedDruidInput,state:DruidState,choices:{preparedIds:readonly string[];cantripIds:readonly string[];level17HitDieRoll?:number}){
 if(input.level!==16)throw new RangeError('La transición es exclusivamente del nivel 16 al 17');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:17,level17HitDieRoll:choices.level17HitDieRoll,preparedIds:[...choices.preparedIds],cantripIds:[...choices.cantripIds],previousLevel16PreparedIds:[...input.preparedIds],previousLevel16CantripIds:[...input.cantripIds],previousLevel16KnownForms:[...(input.knownForms??[])]};
 const sheet=calculateDruid(next),old=calculateDruid(input);
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent,false],wildShape:{...state.wildShape,remaining:Math.min(sheet.wildShapeMaximum,state.wildShape.remaining+1)}};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelSixteen(input:GuidedDruidInput,state:DruidState){
 if(input.level!==17)throw new RangeError('Solo puedes descender del nivel 17 al 16');
 validateDruidState(input,state);
 const {level17HitDieRoll,previousLevel16PreparedIds,previousLevel16CantripIds,previousLevel16KnownForms,...rest}=input;
 void level17HitDieRoll;
 const previous:GuidedDruidInput={...rest,level:16,preparedIds:[...(previousLevel16PreparedIds??[])],cantripIds:[...(previousLevel16CantripIds??[])],knownForms:[...(previousLevel16KnownForms??[])]};
 const sheet=calculateDruid(previous),old=calculateDruid(input),active=state.wildShape.activeShapeId;
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:state.spellSlotsSpent.slice(0,18),wildShape:wildShapeWithActiveForm(state.wildShape,active&&previous.knownForms?.includes(active)?active:null,Math.max(0,state.wildShape.remaining-1))};
 validateDruidState(previous,out);return {input:previous,state:out};
}
export function advanceDruidToLevelEighteen(input:GuidedDruidInput,state:DruidState,choices:{preparedIds:readonly string[];cantripIds:readonly string[];level18HitDieRoll?:number}){
 if(input.level!==17)throw new RangeError('La transición es exclusivamente del nivel 17 al 18');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:18,level18HitDieRoll:choices.level18HitDieRoll,preparedIds:[...choices.preparedIds],cantripIds:[...choices.cantripIds],previousLevel17PreparedIds:[...input.preparedIds],previousLevel17CantripIds:[...input.cantripIds],previousLevel17KnownForms:[...(input.knownForms??[])]};
 const sheet=calculateDruid(next),old=calculateDruid(input);
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent.slice(0,15),false,...state.spellSlotsSpent.slice(15)]};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelSeventeen(input:GuidedDruidInput,state:DruidState){
 if(input.level!==18)throw new RangeError('Solo puedes descender del nivel 18 al 17');
 validateDruidState(input,state);
 const {level18HitDieRoll,previousLevel17PreparedIds,previousLevel17CantripIds,previousLevel17KnownForms,...rest}=input;
 void level18HitDieRoll;
 const previous:GuidedDruidInput={...rest,level:17,preparedIds:[...(previousLevel17PreparedIds??[])],cantripIds:[...(previousLevel17CantripIds??[])],knownForms:[...(previousLevel17KnownForms??[])]};
 const sheet=calculateDruid(previous),old=calculateDruid(input),active=state.wildShape.activeShapeId;
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent.slice(0,15),...state.spellSlotsSpent.slice(16)],wildShape:wildShapeWithActiveForm(state.wildShape,active&&previous.knownForms?.includes(active)?active:null)};
 validateDruidState(previous,out);return {input:previous,state:out};
}
export function advanceDruidToLevelNineteen(input:GuidedDruidInput,state:DruidState,choices:Level19Choice&{preparedIds:readonly string[];cantripIds:readonly string[];level19HitDieRoll?:number}){
 if(input.level!==18)throw new RangeError('La transición es exclusivamente del nivel 18 al 19');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:19,...(choices.epicBoon!==undefined?{epicBoon:choices.epicBoon}:{}),...(choices.level19Feat!==undefined?{level19Feat:choices.level19Feat}:{}),level19HitDieRoll:choices.level19HitDieRoll,preparedIds:[...choices.preparedIds],cantripIds:[...choices.cantripIds],previousLevel18PreparedIds:[...input.preparedIds],previousLevel18CantripIds:[...input.cantripIds],previousLevel18KnownForms:[...(input.knownForms??[])]};
 const sheet=calculateDruid(next),old=calculateDruid(input);
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent.slice(0,17),false,...state.spellSlotsSpent.slice(17)]};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelEighteen(input:GuidedDruidInput,state:DruidState){
 if(input.level!==19)throw new RangeError('Solo puedes descender del nivel 19 al 18');
 validateDruidState(input,state);
 const {epicBoon,level19Feat,level19HitDieRoll,previousLevel18PreparedIds,previousLevel18CantripIds,previousLevel18KnownForms,...rest}=input;
 void level19HitDieRoll;void epicBoon;void level19Feat;
 const previous:GuidedDruidInput={...rest,level:18,preparedIds:[...(previousLevel18PreparedIds??[])],cantripIds:[...(previousLevel18CantripIds??[])],knownForms:[...(previousLevel18KnownForms??[])]};
 const sheet=calculateDruid(previous),old=calculateDruid(input),active=state.wildShape.activeShapeId;
 const {nightSpiritDimLight,...remainingState}=state;void nightSpiritDimLight;
 const out:DruidState={...remainingState,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent.slice(0,17),...state.spellSlotsSpent.slice(18)],wildShape:wildShapeWithActiveForm(state.wildShape,active&&previous.knownForms?.includes(active)?active:null)};
 validateDruidState(previous,out);return {input:previous,state:out};
}
/** La cobertura no modifica las puntuaciones ni la CA base. Solo la proyección contextual. */
export function druidSanctuaryCoverBonus(input:GuidedDruidInput,state:DruidState):number{
 return input.level>=14&&input.circleLand&&state.sanctuary?.inside&&state.sanctuary.roundsRemaining>0?2:0;
}
function withoutDruidSanctuary(state:DruidState):DruidState{const {sanctuary,...rest}=state;void sanctuary;return rest;}
/** Las rondas, la presencia y el fin por incapacitación o muerte son confirmaciones del jugador. */
export function updateDruidSanctuary(input:GuidedDruidInput,state:DruidState,action:DruidSanctuaryAction):DruidState{
 validateDruidState(input,state);
 if(input.level<14||!input.circleLand)throw new RangeError('Santuario de la naturaleza se desbloquea en nivel 14');
 if(action==='activate'){
  if(state.wildShape.remaining<1)throw new RangeError('No quedan cargas de Forma salvaje');
  return {...state,wildShape:{...state.wildShape,remaining:state.wildShape.remaining-1},sanctuary:{roundsRemaining:10,inside:false}};
 }
 const zone=state.sanctuary;
 if(!zone)throw new RangeError('No hay un Santuario de la naturaleza activo');
 if(action==='end'||action==='advanceRound'&&zone.roundsRemaining===1)return withoutDruidSanctuary(state);
 if(action==='advanceRound')return {...state,sanctuary:{...zone,roundsRemaining:zone.roundsRemaining-1}};
 if(action==='enter'||action==='leave')return {...state,sanctuary:{...zone,inside:action==='enter'}};
 throw new RangeError('Acción de Santuario desconocida');
}
/** Confirma un lanzamiento de conjuro preparado del terreno sin consumir ranura; 1/descanso largo. */
export function druidNaturalRecoveryFreeCast(input:GuidedDruidInput,state:DruidState,spellId:string):DruidState{
 validateDruidState(input,state);
 if(input.level<6||!input.circleLand)throw new RangeError('Recuperación natural se desbloquea en el nivel 6 del Círculo de la Tierra');
 if(state.naturalRecoveryFreeCastUsed)throw new RangeError('Ya utilizaste el lanzamiento gratuito durante este descanso largo');
 const rule=sharedSpellRule(spellId);
 if(!circleLandSpellIds(input.circleLand,input.level).includes(spellId)||!rule||rule.level<1)throw new RangeError('Elige un conjuro de nivel 1 o superior siempre preparado por tu terreno');
 return {...state,naturalRecoveryFreeCastUsed:true};
}
/** Tras un descanso corto: recupera ranuras gastadas de nivel total <= ceil(nivel/2). */
export function druidNaturalRecoveryRestoreSlots(input:GuidedDruidInput,state:DruidState,slotIndices:readonly number[]):DruidState{
 validateDruidState(input,state);
 if(input.level<6)throw new RangeError('Recuperación natural se desbloquea en el nivel 6 del Círculo de la Tierra');
 if(state.naturalRecoverySlotsUsed)throw new RangeError('Ya recuperaste ranuras con este rasgo durante este descanso largo');
 if(!Array.isArray(slotIndices)||slotIndices.length===0||new Set(slotIndices).size!==slotIndices.length)throw new RangeError('Selecciona ranuras gastadas distintas para recuperar');
 const slotLevel=(index:number)=>druidResourceSlotLevel(input.level,state,index);
 const extraIndex=state.spellSlotsSpent.length;
 const resources=druidResourceSlots(input.level,state);
 if(slotIndices.some(index=>!Number.isInteger(index)||!resources.some(slot=>slot.index===index&&slot.spent)))throw new RangeError('Solo puedes recuperar ranuras realmente gastadas');
 if(slotIndices.some(index=>slotLevel(index)>=6))throw new RangeError('Recuperación natural no recupera ranuras de nivel 6 o superior');
 if(slotIndices.reduce((total,index)=>total+slotLevel(index),0)>Math.ceil(input.level/2))throw new RangeError(`La suma de niveles de ranura no puede superar ${Math.ceil(input.level/2)}`);
 return {...state,spellSlotsSpent:state.spellSlotsSpent.map((spent,index)=>slotIndices.includes(index)?false:spent),...(state.archdruidSlot&&slotIndices.includes(extraIndex)?{archdruidSlot:{...state.archdruidSlot,spent:false}}:{}),...(state.wildResurgenceSlotSpent!==undefined&&slotIndices.includes(extraIndex+1)?{wildResurgenceSlotSpent:false}:{}),naturalRecoverySlotsUsed:true};
}
/** Nivel de una ranura en el vector persistido, agrupado por nivel de conjuro. */
export function druidSlotLevel(level:number,index:number):number{
 const counts=[level===1?2:level===2?3:4,level>=4?3:level===3?2:0,level>=6?3:level===5?2:0,level>=9?3:level>=8?2:level>=7?1:0,level>=18?3:level>=10?2:level>=9?1:0,level>=19?2:level>=11?1:0,level>=20?2:level>=13?1:0,level>=15?1:0,level>=17?1:0];
 if(!Number.isInteger(index)||index<0)throw new RangeError('Índice de ranura inválido');
 let offset=index;
 for(let i=0;i<counts.length;i++){if(offset<counts[i]!)return i+1;offset-=counts[i]!;}
 throw new RangeError('Índice de ranura inválido');
}
/** Recursos adicionales fuera del vector ordinario. Archidruida usa N; Resurgimiento N+1. */
export function druidResourceSlots(level:number,state:DruidState):readonly Readonly<{index:number;level:number;spent:boolean;source:"ordinary"|"archdruid"|"resurgence"}>[]{
 const slots:{index:number;level:number;spent:boolean;source:"ordinary"|"archdruid"|"resurgence"}[]=state.spellSlotsSpent.map((spent,index)=>({index,level:druidSlotLevel(level,index),spent,source:"ordinary"}));
 if(level===20&&state.archdruidSlot)slots.push({index:state.spellSlotsSpent.length,level:state.archdruidSlot.level,spent:state.archdruidSlot.spent,source:"archdruid"});
 if(level>=5&&state.wildResurgenceSlotSpent!==undefined)slots.push({index:state.spellSlotsSpent.length+1,level:1,spent:state.wildResurgenceSlotSpent,source:"resurgence"});
 return slots;
}
export function druidResourceSlotLevel(level:number,state:DruidState,index:number):number{
 if(level===20&&index===state.spellSlotsSpent.length&&state.archdruidSlot)return state.archdruidSlot.level;
 if(level>=5&&index===state.spellSlotsSpent.length+1&&state.wildResurgenceSlotSpent!==undefined)return 1;
 return druidSlotLevel(level,index);
}
/** Furia elemental solo modifica el daño de trucos que el Druida tiene por su clase. */
export function druidCantripDamageBonus(input:GuidedDruidInput,spellId:string,wisdomModifier:number):number{
 if(input.level<7||input.elementalFury!=='potent_spellcasting')return 0;
 const isClassCantrip=input.cantripIds.includes(spellId)||(input.circleLand!==undefined&&circleLandSpellIds(input.circleLand,input.level).includes(spellId));
 const spell=sharedSpellRule(spellId);
 return isClassCantrip&&spell?.level===0&&spell.rolls.some(roll=>/^daño\b/i.test(roll.label))?wisdomModifier:0;
}
/** Dados adicionales de Golpe primigenio. El impacto y el crítico los confirma el jugador. */
export function druidPrimalStrikeDice(level:number,critical=false):number{
 return (level>=15?2:level>=7?1:0)*(critical?2:1);
}
/** Alcance efectivo de un truco conocido por clase o terreno; sin alterar la ficha maestra. */
export function druidCantripImprovedRange(input:GuidedDruidInput,spellId:string):number|undefined{
 if(input.level<15||input.elementalFury!=='potent_spellcasting')return undefined;
 if(!input.cantripIds.includes(spellId)&&!(input.circleLand&&circleLandSpellIds(input.circleLand,input.level).includes(spellId)))return undefined;
 const spell=sharedSpellRule(spellId);
 if(spell?.level!==0)return undefined;
 const feet=spellRangeFeetForCharacter(spell,input.level);
 return feet!==undefined&&feet>=10?feet+300:undefined;
}
/** Resurgimiento salvaje: consume una ranura disponible para recuperar un uso cuando quedan cero. */
export function druidResurgeWildShapeFromSlot(input:GuidedDruidInput,state:DruidState,slotIndex:number):DruidState{
 validateDruidState(input,state);
 if(input.level<5)throw new RangeError('Resurgimiento salvaje se desbloquea en nivel 5');
 if(state.wildShape.remaining!==0)throw new RangeError('Solo recuperas Forma salvaje con esta capacidad cuando no te quedan usos');
 if(slotIndex===state.spellSlotsSpent.length&&input.level===20&&state.archdruidSlot&&!state.archdruidSlot.spent)return {...state,archdruidSlot:{...state.archdruidSlot,spent:true},wildShape:{...state.wildShape,remaining:1}};
 if(slotIndex===state.spellSlotsSpent.length+1&&state.wildResurgenceSlotSpent===false)return {...state,wildResurgenceSlotSpent:true,wildShape:{...state.wildShape,remaining:1}};
 if(!Number.isInteger(slotIndex)||slotIndex<0||slotIndex>=state.spellSlotsSpent.length||state.spellSlotsSpent[slotIndex])throw new RangeError('Elige una ranura disponible para gastar');
 return {...state,spellSlotsSpent:state.spellSlotsSpent.map((spent,index)=>index===slotIndex?true:spent),wildShape:{...state.wildShape,remaining:1}};
}
/** Resurgimiento salvaje crea una ranura adicional de nivel 1, 1/descanso largo. */
export function druidResurgeLevelOneSlotFromWildShape(input:GuidedDruidInput,state:DruidState):DruidState{
 validateDruidState(input,state);
 if(input.level<5)throw new RangeError('Resurgimiento salvaje se desbloquea en nivel 5');
 if(state.wildResurgenceSlotRestored)throw new RangeError('Ya has creado una ranura de nivel 1 en este descanso largo');
 if(state.wildShape.remaining<1)throw new RangeError('Necesitas una carga de Forma salvaje disponible');
 return {...state,wildShape:{...state.wildShape,remaining:state.wildShape.remaining-1},wildResurgenceSlotRestored:true,wildResurgenceSlotSpent:false};
}
export function druidSetResurgenceSlotSpent(input:GuidedDruidInput,state:DruidState,spent:boolean):DruidState{
 validateDruidState(input,state);
 if(input.level<5||state.wildResurgenceSlotSpent===undefined||typeof spent!=='boolean')throw new RangeError('No existe una ranura adicional de Resurgimiento salvaje');
 return {...state,wildResurgenceSlotSpent:spent};
}
export function activateDruidWildShape(input:GuidedDruidInput,state:DruidState,formId:string,temporaryChoice:DruidTemporaryHpChoice='best'):DruidState{
 validateDruidState(input,state);
 if(input.level<2||!input.knownForms?.includes(formId)||!findBestiaryCreature(formId))throw new RangeError('La forma no figura entre las conocidas');
 if(state.wildShape.remaining<1)throw new RangeError('No quedan usos de Forma salvaje; consulta al director de juego');
 if(temporaryChoice!=='best'&&temporaryChoice!=='keep'&&temporaryChoice!=='replace')throw new RangeError('Elección de PG temporales inválida');
 const temporaryHitPoints=temporaryChoice==='replace'?input.level:temporaryChoice==='keep'&&state.temporaryHitPoints>0?state.temporaryHitPoints:Math.max(state.temporaryHitPoints,input.level);
 return {...state,temporaryHitPoints,wildShape:{remaining:state.wildShape.remaining-1,activeShapeId:formId}};
}
export function dismissDruidWildShape(state:DruidState):DruidState{return {...state,wildShape:wildShapeWithActiveForm(state.wildShape,null)};}
/** Declaración de mesa: el equipo natural no se modifica ni se redimensiona. */
export function setDruidWildShapeEquipment(input:GuidedDruidInput,state:DruidState,choice:Pick<DruidWildEquipment,'armor'|'shield'>):DruidState{
 validateDruidState(input,state);
 if(!state.wildShape.activeShapeId||!choice||!validDruidEquipmentDisposition(choice.armor)||!validDruidEquipmentDisposition(choice.shield))throw new RangeError('Equipo de Forma salvaje inválido');
 const inventory=calculateDruid(input).inventory,armorId=equippedArmor(inventory);
 const armorInstanceId=inventory.magicItems.find(item=>item.itemId==='armor_enhancement'&&item.worn)?.instanceId;
 const shieldInstanceId=inventory.magicItems.find(item=>item.itemId==='shield_enhancement'&&item.worn)?.instanceId;
 const equipment:DruidWildEquipment={armorId,armor:armorId?choice.armor:'merged',shield:hasEquippedShield(inventory)?choice.shield:'merged',...(armorInstanceId?{armorInstanceId}:{}),...(shieldInstanceId?{shieldInstanceId}:{})};
 const result:DruidState={...state,wildShape:{...state.wildShape,equipment}};validateDruidState(input,result);return result;
}
/** Ajuste explícito para registrar gastos/recuperaciones acordados en la mesa. */
export function adjustDruidWildShapeUses(input:GuidedDruidInput,state:DruidState,delta:-1|1):DruidState{
 validateDruidState(input,state);
 return {...state,wildShape:{...state.wildShape,remaining:Math.max(0,Math.min(wildShapeLimits(input.level).maximum,state.wildShape.remaining+delta))}};
}
export function shortRestDruid(input:GuidedDruidInput,state:DruidState):DruidState{
 validateDruidState(input,state);
 return {...withoutDruidSanctuary(state),wildShape:{...state.wildShape,remaining:Math.min(wildShapeLimits(input.level).maximum,state.wildShape.remaining+1)}};
}
export function longRestDruid(input:GuidedDruidInput,state:DruidState):DruidState{
 validateDruidState(input,state);
 const {archdruidSlot,wildResurgenceSlotSpent,wildCompanion,...rest}=state;void archdruidSlot;void wildResurgenceSlotSpent;void wildCompanion;
 return {...withoutDruidSanctuary(rest),hitPointsCurrent:calculateDruid(input).maximumHitPoints,temporaryHitPoints:0,spellSlotsSpent:state.spellSlotsSpent.map(()=>false),wildShape:{remaining:wildShapeLimits(input.level).maximum,activeShapeId:null},...(input.level>=5?{wildResurgenceSlotRestored:false}:{}),...(input.level>=6?{naturalRecoveryFreeCastUsed:false,naturalRecoverySlotsUsed:false}:{})};
}

/** Protección condicional: la mesa declara penumbra/oscuridad. No aplica daño automáticamente. */
export function druidEffectiveDamageResistances(input:GuidedDruidInput,state:DruidState):readonly string[]{
 const base=druidNaturesWard(input.level,input.circleLand).damageResistances;
 if(input.level<19||input.epicBoon?.id!=='night_spirit'||!state.nightSpiritDimLight)return base;
 return [...new Set([...base,'Ácido','Contundente','Frío','Fuego','Fuerza','Relámpago','Necrótico','Perforante','Veneno','Cortante','Trueno'])];
}

/** Defensas de la ficha NATURAL. Las de la forma activa se proyectan por separado.
 * Se reutiliza el catálogo de equipo, sin decidir ni aplicar daño recibido. */
const DRUID_DAMAGE_NAMES:Record<IncomingDamageType,string>={acid:'Ácido',bludgeoning:'Contundente',cold:'Frío',fire:'Fuego',force:'Fuerza',lightning:'Relámpago',necrotic:'Necrótico',piercing:'Perforante',poison:'Veneno',psychic:'Psíquico',radiant:'Radiante',slashing:'Cortante',thunder:'Trueno'};
export function druidNaturalDefenses(input:GuidedDruidInput,state:DruidState,inventory:InventoryState){
 const grants=collectDamageDefenses({species:input.species,inventory});
 const damageImmunities=[...new Set(grants.filter(grant=>grant.kind==='immunity').map(grant=>DRUID_DAMAGE_NAMES[grant.damageType]))];
 const damageResistances=[...new Set([...druidEffectiveDamageResistances(input,state),...grants.filter(grant=>grant.kind==='resistance').map(grant=>DRUID_DAMAGE_NAMES[grant.damageType])])].filter(name=>!damageImmunities.includes(name));
 return {damageResistances,damageImmunities,conditionImmunities:druidNaturesWard(input.level,input.circleLand).conditionImmunities};
}

/** Paso 120: progresión y recurso adicional, sin alterar los índices ordinarios. */
export function advanceDruidToLevelTwenty(input:GuidedDruidInput,state:DruidState,choices:{preparedIds:readonly string[];cantripIds:readonly string[];level20HitDieRoll?:number}){
 if(input.level!==19)throw new RangeError('La transición es exclusivamente del nivel 19 al 20');
 validateDruidState(input,state);
 const next:GuidedDruidInput={...input,level:20,level20HitDieRoll:choices.level20HitDieRoll,preparedIds:[...choices.preparedIds],cantripIds:[...choices.cantripIds],previousLevel19PreparedIds:[...input.preparedIds],previousLevel19CantripIds:[...input.cantripIds],previousLevel19KnownForms:[...(input.knownForms??[])]};
 const sheet=calculateDruid(next),old=calculateDruid(input);
 const out:DruidState={...state,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent.slice(0,19),false,...state.spellSlotsSpent.slice(19)]};
 validateDruidState(next,out);return {input:next,state:out};
}
export function lowerDruidToLevelNineteen(input:GuidedDruidInput,state:DruidState){
 if(input.level!==20)throw new RangeError('Solo puedes descender del nivel 20 al 19');
 validateDruidState(input,state);
 const {level20HitDieRoll,previousLevel19PreparedIds,previousLevel19CantripIds,previousLevel19KnownForms,...rest}=input;void level20HitDieRoll;
 const previous:GuidedDruidInput={...rest,level:19,preparedIds:[...(previousLevel19PreparedIds??[])],cantripIds:[...(previousLevel19CantripIds??[])],knownForms:[...(previousLevel19KnownForms??[])]};
 const sheet=calculateDruid(previous),old=calculateDruid(input),active=state.wildShape.activeShapeId;
 const {archdruidSlot,...remainingState}=state;void archdruidSlot;
 const out:DruidState={...remainingState,hitPointsCurrent:Math.max(0,Math.min(sheet.maximumHitPoints,sheet.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))),spellSlotsSpent:[...state.spellSlotsSpent.slice(0,19),...state.spellSlotsSpent.slice(20)],wildShape:wildShapeWithActiveForm(state.wildShape,active&&previous.knownForms?.includes(active)?active:null)};
 validateDruidState(previous,out);return {input:previous,state:out};
}
/** Llamar únicamente tras una tirada de iniciativa real o su confirmación manual. */
export function druidEvergreenWildShape(input:GuidedDruidInput,state:DruidState):DruidState{
 return input.level===20&&state.wildShape.remaining===0?{...state,wildShape:{...state.wildShape,remaining:1}}:state;
}
export function druidCreateArchdruidSlot(input:GuidedDruidInput,state:DruidState,uses:number):DruidState{
 validateDruidState(input,state);
 if(input.level!==20)throw new RangeError('Archidruida se desbloquea en nivel 20');
 if(state.archdruidSlot)throw new RangeError('Ya utilizaste Mago de la naturaleza desde el último descanso largo');
 if(!Number.isInteger(uses)||uses<1||uses>4||uses>state.wildShape.remaining)throw new RangeError('Elige entre una y cuatro cargas disponibles');
 return {...state,wildShape:{...state.wildShape,remaining:state.wildShape.remaining-uses},archdruidSlot:{level:(uses*2) as 2|4|6|8,spent:false}};
}
export function druidSetArchdruidSlotSpent(input:GuidedDruidInput,state:DruidState,spent:boolean):DruidState{
 validateDruidState(input,state);
 if(input.level!==20||!state.archdruidSlot||typeof spent!=='boolean')throw new RangeError('No existe una ranura adicional de Archidruida');
 return {...state,archdruidSlot:{...state.archdruidSlot,spent}};
}

/** Compañero salvaje: formas de Encontrar familiar, SRD pp. 43 y 130. */
const WILD_COMPANION_NAMED_FORMS=new Set(['bat','cat','frog','hawk','lizard','octopus','owl','rat','raven','spider','weasel']);
export function druidWildCompanionForms():readonly BestiaryEntry[]{return druidBestiaryBeasts().filter(entry=>WILD_COMPANION_NAMED_FORMS.has(entry.id)||challengeRatingValue(entry.sheet.challengeRating)===0);}
export function summonDruidWildCompanion(input:GuidedDruidInput,state:DruidState,formId:string,resource:'wild_shape'|number):DruidState{
 validateDruidState(input,state);
 if(input.level<2||!druidWildCompanionForms().some(entry=>entry.id===formId))throw new RangeError('Forma de Compañero salvaje no válida');
 const companion={formId,dismissed:false};
 if(resource==='wild_shape'){
  if(state.wildShape.remaining<1)throw new RangeError('No quedan cargas de Forma salvaje');
  return {...state,wildCompanion:companion,wildShape:{...state.wildShape,remaining:state.wildShape.remaining-1}};
 }
 const slot=druidResourceSlots(input.level,state).find(item=>item.index===resource&&!item.spent);
 if(!slot)throw new RangeError('Selecciona una ranura disponible');
 if(slot.source==='archdruid')return {...druidSetArchdruidSlotSpent(input,state,true),wildCompanion:companion};
 if(slot.source==='resurgence')return {...druidSetResurgenceSlotSpent(input,state,true),wildCompanion:companion};
 return {...state,wildCompanion:companion,spellSlotsSpent:state.spellSlotsSpent.map((spent,index)=>index===slot.index?true:spent)};
}
export function setDruidWildCompanionPresence(input:GuidedDruidInput,state:DruidState,present:boolean):DruidState{
 validateDruidState(input,state);
 if(!state.wildCompanion||typeof present!=='boolean')throw new RangeError('No hay un Compañero salvaje registrado');
 return {...state,wildCompanion:{...state.wildCompanion,dismissed:!present}};
}
export function dismissDruidWildCompanion(input:GuidedDruidInput,state:DruidState):DruidState{
 validateDruidState(input,state);const {wildCompanion,...rest}=state;void wildCompanion;return rest;
}
