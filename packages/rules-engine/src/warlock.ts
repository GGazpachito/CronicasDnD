import {optionalExhaustion,exhaustionAfterRest,ensureExhaustionRestAllowed,type ExhaustionState} from './exhaustion';
/** Brujo Infernal niveles 1 a 20, reglas D&D 2024.
 * Elecciones, proyección, acciones y estado persistido están separados.
 * Patrón Infernal se elige en nivel 3: no concede rasgos prematuros.
 */
import {ABILITIES,abilityModifiers,type Ability,type AbilityScores} from './abilities';
import {validateGeneratedAbilities,type AbilityGenerationMethod} from './ability-generation';
import {validateCompanionSheets,type CompanionSheet} from './companions';
import {SKILLS,calculateSkillBonuses,calculateSavingThrows,type Skill} from './proficiencies';
import {BACKGROUNDS,SPECIES_NAMES,type BackgroundId,type SpeciesId,type ElfLineage} from './guided';
import {EMPTY_CHARACTER_PROFILE,validateCharacterProfile,type CharacterProfile} from './character-profile';
import {calculateArmorClass} from './defense';
import {equippedArmor,type InventoryAction,type InventoryState} from './inventory';
import {WEAPONS,type WeaponId} from './martial';
import {WEAPON_STATS} from './attacks';
import {WARLOCK_LEVEL_ONE_CANTRIPS,WARLOCK_LEVEL_ONE_SPELLS,WARLOCK_SPELLS_THROUGH_LEVEL_TWO,WARLOCK_SPELLS_THROUGH_LEVEL_THREE,WARLOCK_SPELLS_THROUGH_LEVEL_FOUR,WARLOCK_SPELLS_THROUGH_LEVEL_FIVE,WARLOCK_SIXTH_LEVEL_IDS,WARLOCK_SEVENTH_LEVEL_IDS,WARLOCK_EIGHTH_LEVEL_IDS,WARLOCK_NINTH_LEVEL_IDS,WARLOCK_FIEND_LEVEL_THREE_IDS,WARLOCK_FIEND_THROUGH_LEVEL_FIVE_IDS,WARLOCK_FIEND_THROUGH_LEVEL_SEVEN_IDS,WARLOCK_FIEND_ALWAYS_PREPARED_IDS,TOME_CANTRIP_OPTIONS,TOME_RITUAL_OPTIONS,warlockSpellRule} from './warlock-spells';
import {warlockInventory,type WarlockEquipmentChoice} from './warlock-inventory';
import {applyFighterAbilityImprovement,type FighterAbilityImprovement} from './progression';
import type {WarlockEpicBoonChoice} from './warlock-epic-boons';
import {applyLevel19Choice,type Level19AlternativeFeat} from './level19-feats';
import type {BackgroundEquipmentChoice} from './background-equipment';
import {selectedAlternativeFeats,type AbilityImprovementChoice} from './feats';
import {ORIGIN_FEATS,validateHumanOriginFeat,type HumanFeatDetails,type OriginFeatId} from './origin-feats';
import {grantsFromMagicInitiate,type SpellGrant} from './origin-magic';

export const WARLOCK_SKILL_OPTIONS=['arcana','deception','history','intimidation','investigation','nature','religion'] as const satisfies readonly Skill[];
export type WarlockSkill=(typeof WARLOCK_SKILL_OPTIONS)[number];
export const WARLOCK_INVOCATIONS={
 armor_of_shadows:{minLevel:1,name:'Armadura de sombras',summary:'Armadura de mago sobre ti sin consumir ranura; el jugador activa el conjuro.'},
 eldritch_mind:{minLevel:1,name:'Mente sobrenatural',summary:'Ventaja en salvaciones de Constitución para mantener la concentración.'},
 pact_of_blade:{minLevel:1,name:'Pacto de la Hoja',summary:'Arma cuerpo a cuerpo vinculada; competencia y Carisma para ataque y daño, si está equipada.'},
 pact_of_chain:{minLevel:1,name:'Pacto de la Cadena',summary:'Encontrar familiar sin gastar ranura; puede tener formas especiales.'},
 pact_of_tome:{minLevel:1,name:'Pacto del Tomo',summary:'Libro de las sombras con tres trucos y dos rituales de nivel 1, mientras lo lleves.'},
 agonizing_blast:{minLevel:2,name:'Descarga agonizante',summary:'Añade Carisma al daño del truco dañino elegido; Descarga sobrenatural se calcula automáticamente.'},
 devils_sight:{minLevel:2,name:'Vista del diablo',summary:'Ves normalmente en luz tenue y oscuridad, incluso mágica, hasta 120 pies.'},
 eldritch_spear:{minLevel:2,name:'Lanza sobrenatural',summary:'Aumenta el alcance del truco dañino elegido 30 pies por nivel de Brujo.'},
 fiendish_vigor:{minLevel:2,name:'Vigor infernal',summary:'Puedes lanzar Vida falsa sobre ti sin gastar ranura y obtienes el máximo de los dados de PG temporales.'},
 lessons_of_the_first_ones:{minLevel:2,name:'Lecciones de los Primeros',summary:'Adquieres una dote de origen del SRD; repetible con una dote distinta en cada elección.'},
 mask_of_many_faces:{minLevel:2,name:'Máscara de muchos rostros',summary:'Puedes lanzar Disfrazarse sin consumir una ranura.'},
 misty_visions:{minLevel:2,name:'Visiones brumosas',summary:'Puedes lanzar Imagen silenciosa sin gastar ranura.'},
 otherworldly_leap:{minLevel:2,name:'Salto sobrenatural',summary:'Puedes lanzar Salto sobre ti sin gastar ranura.'},
 repelling_blast:{minLevel:2,name:'Descarga repelente',summary:'El truco dañino elegido puede empujar hasta 10 pies al impactar (resolución manual).'},
 ascendant_step:{minLevel:5,name:'Paso ascendente',summary:'Puedes lanzar Levitar sobre ti sin gastar ranura.'},
 eldritch_smite:{minLevel:5,name:'Castigo sobrenatural',summary:'Al golpear con el arma del pacto, puedes gastar una ranura para causar 1d8 de fuerza + 1d8 por nivel de ranura, una vez por turno. Puedes derribar a criaturas enormes o menores.'},
 gaze_of_two_minds:{minLevel:5,name:'Mirada de dos mentes',summary:'Conectas tus sentidos a una criatura voluntaria y puedes lanzar conjuros desde su espacio si está a 60 pies o menos; el vínculo se mantiene manualmente.'},
 gift_of_the_depths:{minLevel:5,name:'Don de las profundidades',summary:'Respiras bajo el agua, ganas velocidad de nado igual a tu velocidad y puedes lanzar Respirar bajo el agua una vez por descanso largo.'},
 investment_of_the_chain_master:{minLevel:5,name:'Investidura del Señor de la Cadena',summary:'El familiar obtiene velocidad de vuelo o nado 40 pies; puede atacar con tu acción adicional, usar tu CD de salvación y recibir resistencia con tu reacción.'},
 master_of_myriad_forms:{minLevel:5,name:'Señor de las múltiples formas',summary:'Puedes lanzar Alterar el propio aspecto sin gastar ranura.'},
 one_with_shadows:{minLevel:5,name:'Uno con las sombras',summary:'En luz tenue u oscuridad puedes lanzar Invisibilidad sobre ti sin gastar ranura.'},
 thirsting_blade:{minLevel:5,name:'Hoja sedienta',summary:'Al usar la acción de Atacar con tu arma del pacto equipada, puedes hacer dos ataques en lugar de uno.'},
 whispers_of_the_grave:{minLevel:7,name:'Susurros de la tumba',summary:'Puedes lanzar Hablar con los muertos sin gastar ranura. El diálogo con el cadáver se resuelve con el director de juego.'},
 gift_of_the_protectors:{minLevel:9,name:'Don de los protectores',summary:'Requiere Pacto del Tomo. Inscribes nombres en el Libro de las Sombras; una vez por descanso largo, una criatura inscrita que caería a 0 PG queda a 1 PG (se resuelve manualmente).'},
 lifedrinker:{minLevel:9,name:'Bebedor de vida',summary:'Requiere Pacto de la Hoja. Una vez por turno, un impacto con el arma del pacto inflige 1d6 extra de daño necrótico, psíquico o radiante; puedes gastar un dado de golpe para recuperarte (gestión manual).'},
 visions_of_distant_realms:{minLevel:9,name:'Visiones de reinos distantes',summary:'Puedes lanzar Ojo arcano a voluntad, sin gastar ranura ni componentes materiales.'},
 devouring_blade:{minLevel:12,name:'Hoja devoradora',summary:'Requiere Hoja sedienta; al usar la acción de Atacar con tu arma del pacto equipada, realizas tres ataques en lugar de dos.'},
 witch_sight:{minLevel:15,name:'Vista de bruja',summary:'Obtienes visión verdadera en un radio de 30 pies. El jugador y el director resuelven las ilusiones y criaturas que percibes.'}
} as const;
export type WarlockInvocationId=keyof typeof WARLOCK_INVOCATIONS;
/** Solo estas cuatro invocaciones pueden repetirse, cada vez con una elección diferente. */
export const WARLOCK_REPEATABLE_INVOCATIONS:readonly WarlockInvocationId[]=['agonizing_blast','eldritch_spear','repelling_blast','lessons_of_the_first_ones'];
/** Parámetros por posición: dos invocaciones iguales no pierden su propia elección. */
export type WarlockInvocationOption=Readonly<{cantripId?:string;featId?:OriginFeatId;featDetails?:HumanFeatDetails}>;
export function hasValidWarlockInvocationMultiplicity(invocations:readonly WarlockInvocationId[]):boolean{
 return invocations.every((id,index)=>!invocations.slice(0,index).includes(id)||WARLOCK_REPEATABLE_INVOCATIONS.includes(id));
}
/** Las opciones antiguas sin parámetros siguen apuntando a Descarga sobrenatural.
 * Las nuevas selecciones llevan la elección por posición, incluso al repetirse un ID.
 */
export function resolveWarlockInvocationOptions(input:Pick<GuidedWarlockInput,'invocations'|'invocationOptions'|'lessonsFeat'>,nextInvocations:readonly WarlockInvocationId[],selected?:readonly WarlockInvocationOption[]):readonly WarlockInvocationOption[]|undefined{
 if(selected!==undefined)return selected;
 if(input.invocationOptions===undefined)return undefined;
 const used=new Set<number>();
 return nextInvocations.map(id=>{
  const index=input.invocations.findIndex((original,i)=>original===id&&!used.has(i));
  if(index===-1)return {};
  used.add(index);
  return input.invocationOptions?.[index]??{};
 });
}
/** Cuenta las invocaciones mantenidas como multiconjunto: las repeticiones no
 * permiten eludir el límite de una sustitución por subida de nivel.
 */
export function preservedWarlockInvocations(previous:readonly WarlockInvocationId[],next:readonly WarlockInvocationId[]):number{
 const remaining=[...previous];let count=0;
 for(const id of next){const index=remaining.indexOf(id);if(index!==-1){remaining.splice(index,1);count++;}}
 return count;
}
export const WARLOCK_INVOCATION_PREREQUISITES:Partial<Record<WarlockInvocationId,WarlockInvocationId>>={
 eldritch_smite:'pact_of_blade',thirsting_blade:'pact_of_blade',investment_of_the_chain_master:'pact_of_chain',
 gift_of_the_protectors:'pact_of_tome',lifedrinker:'pact_of_blade',devouring_blade:'thirsting_blade'
};
export const WARLOCK_LEVEL_ONE_INVOCATIONS=(Object.keys(WARLOCK_INVOCATIONS) as WarlockInvocationId[]).filter(id=>WARLOCK_INVOCATIONS[id].minLevel===1);
export const WARLOCK_LEVEL_TWO_INVOCATIONS=(Object.keys(WARLOCK_INVOCATIONS) as WarlockInvocationId[]).filter(id=>WARLOCK_INVOCATIONS[id].minLevel<=2);
export const WARLOCK_LEVEL_FIVE_INVOCATIONS=(Object.keys(WARLOCK_INVOCATIONS) as WarlockInvocationId[]).filter(id=>WARLOCK_INVOCATIONS[id].minLevel<=5);
export const WARLOCK_LEVEL_SEVEN_INVOCATIONS=(Object.keys(WARLOCK_INVOCATIONS) as WarlockInvocationId[]).filter(id=>WARLOCK_INVOCATIONS[id].minLevel<=7);
export const WARLOCK_LEVEL_NINE_INVOCATIONS=(Object.keys(WARLOCK_INVOCATIONS) as WarlockInvocationId[]).filter(id=>WARLOCK_INVOCATIONS[id].minLevel<=9);
export const WARLOCK_LEVEL_TWELVE_INVOCATIONS=(Object.keys(WARLOCK_INVOCATIONS) as WarlockInvocationId[]).filter(id=>WARLOCK_INVOCATIONS[id].minLevel<=12);
export const WARLOCK_LEVEL_FIFTEEN_INVOCATIONS=(Object.keys(WARLOCK_INVOCATIONS) as WarlockInvocationId[]).filter(id=>WARLOCK_INVOCATIONS[id].minLevel<=15);
export const WARLOCK_FAMILIARS={
 imp:'Diablillo',pseudodragon:'Pseudodragón',quasit:'Quasit',skeleton:'Esqueleto',
 sphinx_of_wonder:'Esfinge de las maravillas',
 sprite:'Duende',venomous_snake:'Serpiente venenosa',
 bat:'Murciélago',cat:'Gato',crab:'Cangrejo',frog:'Rana',hawk:'Halcón',
 lizard:'Lagarto',octopus:'Pulpo',owl:'Búho',poisonous_snake:'Serpiente',
 fish:'Pez',rat:'Rata',raven:'Cuervo',sea_horse:'Caballito de mar',
 spider:'Araña',weasel:'Comadreja'
} as const;
export type FamiliarForm=keyof typeof WARLOCK_FAMILIARS;
const SIMPLE_WEAPONS=new Set<WeaponId>(['club','dagger','greatclub','handaxe','javelin','light_hammer','mace','quarterstaff','sickle','spear','dart','light_crossbow','shortbow','sling']);

/** Historial de elecciones y efectos del nivel 2, para un descenso 3→2 reversible. */
export type WarlockLevelTwoHistory=Readonly<{
 invocations:readonly WarlockInvocationId[];cantripIds:readonly string[];preparedIds:readonly string[];
 invocationOptions?:readonly WarlockInvocationOption[];
 lessonsFeat?:'alert'|'savage_attacker';pactWeaponId?:WeaponId;
 tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
 mageArmorActive:boolean;tomePresent:boolean;familiarForm:FamiliarForm|null;familiarName:string;
}>;
/** Restauración de las elecciones de nivel 3 tras descender de nivel 4. */
export type WarlockLevelThreeHistory=WarlockLevelTwoHistory;
/** Elecciones de nivel 4, antes de obtener las invocaciones y conjuros del nivel 5. */
export type WarlockLevelFourHistory=WarlockLevelTwoHistory;
/** Elecciones de nivel 5 para restaurar exactamente una bajada 6→5. */
export type WarlockLevelFiveHistory=WarlockLevelTwoHistory&Readonly<{
 familiarInvestmentMovement?:'fly'|'swim';giftOfDepthsUsed?:boolean;
}>;
export type WarlockLevelSixHistory=WarlockLevelFiveHistory&Readonly<{darkOnesOwnLuckUsed?:number}>;
/** Estado previo al nivel 8, reversible sin descartar los vínculos del pacto. */
export type WarlockLevelSevenHistory=WarlockLevelSixHistory;
/** Elecciones en nivel 8, antes de la séptima invocación y Contactar con el patrón. */
export type WarlockLevelEightHistory=WarlockLevelSevenHistory;
/** Elecciones del nivel 9 previas al cuarto truco y a Resistencia infernal. */
export type WarlockLevelNineHistory=WarlockLevelEightHistory;
/** Configuración exacta del nivel 10 antes de adquirir el Arcanum. */
export type WarlockLevelTenHistory=WarlockLevelNineHistory&Readonly<{fiendishResilienceType?:WarlockFiendDamageType|null;fiendishResiliencePending?:boolean}>;
/** Elecciones exactas del nivel 11 para una bajada 12→11 reversible. */
export type WarlockLevelElevenHistory=WarlockLevelTenHistory&Readonly<{mysticArcanum6Id:typeof WARLOCK_SIXTH_LEVEL_IDS[number]}>;
/** Opciones del nivel 12 previas a la adquisición del segundo Arcanum místico. */
export type WarlockLevelTwelveHistory=WarlockLevelElevenHistory;
/** Elecciones originales de nivel 13 antes de recibir Arrojar al infierno. */
export type WarlockLevelThirteenHistory=WarlockLevelTwelveHistory&Readonly<{mysticArcanum7Id:typeof WARLOCK_SEVENTH_LEVEL_IDS[number]}>;
/** Nivel 14 previo a la novena invocación y al tercer Arcanum. */
export type WarlockLevelFourteenHistory=WarlockLevelThirteenHistory;
/** Configuración previa al cuarto aumento de característica (15→16). */
export type WarlockLevelFifteenHistory=WarlockLevelFourteenHistory&Readonly<{mysticArcanum8Id:typeof WARLOCK_EIGHTH_LEVEL_IDS[number]}>;
/** Opciones del nivel 16, previas a la cuarta ranura y último Arcanum. */
export type WarlockLevelSixteenHistory=WarlockLevelFifteenHistory;
export type WarlockLevelSeventeenHistory=WarlockLevelSixteenHistory&Readonly<{mysticArcanum9Id:typeof WARLOCK_NINTH_LEVEL_IDS[number]}>;
export type WarlockLevelEighteenHistory=WarlockLevelSeventeenHistory;
/** Repertorio previo a Maestro sobrenatural; mantiene el beneficio épico en el input. */
export type WarlockLevelNineteenHistory=WarlockLevelEighteenHistory;
export const WARLOCK_FIEND_DAMAGE_TYPES={acid:'Ácido',bludgeoning:'Contundente',cold:'Frío',fire:'Fuego',lightning:'Relámpago',necrotic:'Necrótico',piercing:'Perforante',poison:'Veneno',psychic:'Psíquico',radiant:'Radiante',slashing:'Cortante',thunder:'Trueno'} as const;
export type WarlockFiendDamageType=keyof typeof WARLOCK_FIEND_DAMAGE_TYPES;
export type GuidedWarlockInput=Readonly<{
 classId:'warlock';level:1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20;name:string;profile?:CharacterProfile;
 background:BackgroundId;species:SpeciesId;assignedAbilities:AbilityScores;
 abilityGenerationMethod?:AbilityGenerationMethod;
 companions?:readonly CompanionSheet[];
 increaseMode:'two_plus_one'|'three_ones';plusTwoAbility:Ability;plusOneAbility:Ability;
 warlockSkills:readonly WarlockSkill[];humanSkill?:Skill;humanFeat?:'alert'|'savage_attacker';
 humanSize?:'small'|'medium';elfLineage?:ElfLineage;
 equipmentChoice:WarlockEquipmentChoice;backgroundEquipment?:BackgroundEquipmentChoice;
 inventoryActions?:readonly InventoryAction[];
 cantripIds:readonly string[];preparedIds:readonly string[];
 invocations:readonly WarlockInvocationId[];
 invocationOptions?:readonly WarlockInvocationOption[];
 /** Dado de golpe del nivel 2: 5 es el promedio reglamentario; 1..8 si se tira. */
 level2HitDieRoll?:number;
 /** Dado de golpe del nivel 3: 5 de media, o resultado manual de 1d8. */
 level3HitDieRoll?:number;
 /** Media 5 o 1d8; no vuelve a tirarse al bajar y subir. */
 level4HitDieRoll?:number;
 /** Dote Mejora de característica, compartida con Guerrero y Mago. */
 level4Improvement?:FighterAbilityImprovement;
 /** Primera subclase disponible: Patrón Infernal, desde nivel 3. */
 subclassId?:'fiend';
 level3History?:WarlockLevelTwoHistory;
 level4History?:WarlockLevelThreeHistory;
 /** Dado de golpe de nivel 5, promedio 5 o una tirada de 1d8. */
 level5HitDieRoll?:number;
 level5History?:WarlockLevelFourHistory;
 /** Dado de golpe de nivel 6, promedio 5 o una tirada de 1d8. */
 level6HitDieRoll?:number;
 level6History?:WarlockLevelFiveHistory;
 /** Media de PG 5 o resultado de 1d8, conservado durante el descenso. */
 level7HitDieRoll?:number;
 level7History?:WarlockLevelSixHistory;
 /** Promedio 5 o resultado de 1d8 para los PG del nivel 8. */
 level8HitDieRoll?:number;
 /** Segunda Mejora de característica de Brujo; se aplica sobre los valores de nivel 7. */
 level8Improvement?:FighterAbilityImprovement;
 level8History?:WarlockLevelSevenHistory;
 /** Promedio 5 o resultado de 1d8 para los PG del nivel 9. */
 level9HitDieRoll?:number;
 level9History?:WarlockLevelEightHistory;
 /** Promedio 5 o tirada 1d8 del nivel 10. */
 level10HitDieRoll?:number;
 level10History?:WarlockLevelNineHistory;
 /** Nivel 11: primer Arcanum místico, siempre un conjuro de nivel 6 del Brujo. */
 mysticArcanum6Id?:typeof WARLOCK_SIXTH_LEVEL_IDS[number];
 /** Dado de golpe 1d8, 5 de promedio, del nivel 11. */
 level11HitDieRoll?:number;
 level11History?:WarlockLevelTenHistory;
 /** Nivel 12: tercera Mejora de característica y dado d8 elegido. */
 level12Improvement?:FighterAbilityImprovement;
 level12HitDieRoll?:number;
 level12History?:WarlockLevelElevenHistory;
 /** Nivel 13: segundo Arcanum místico, independiente del de nivel 6. */
 mysticArcanum7Id?:typeof WARLOCK_SEVENTH_LEVEL_IDS[number];
 level13HitDieRoll?:number;
 level13History?:WarlockLevelTwelveHistory;
 /** Nivel 14: rasgo de Patrón Infernal y decisiones previas reversibles. */
 level14HitDieRoll?:number;
 level14History?:WarlockLevelThirteenHistory;
 /** Nivel 15: Arcanum de nivel 8, novena invocación y dado 1d8. */
 mysticArcanum8Id?:typeof WARLOCK_EIGHTH_LEVEL_IDS[number];
 level15HitDieRoll?:number;
 level15History?:WarlockLevelFourteenHistory;
 /** Nivel 16: dote Mejora de característica y dado de golpe d8. */
 level16Improvement?:FighterAbilityImprovement;
 level16HitDieRoll?:number;
 level16History?:WarlockLevelFifteenHistory;
 /** Nivel 17: cuarto hueco de Magia de Pacto, Arcanum de nivel 9 y un preparado nuevo. */
 mysticArcanum9Id?:typeof WARLOCK_NINTH_LEVEL_IDS[number];
 level17HitDieRoll?:number;
 level17History?:WarlockLevelSixteenHistory;
 /** Décima invocación del nivel 18 y dado de golpe d8. */
 level18HitDieRoll?:number;
 level18History?:WarlockLevelSeventeenHistory;
 /** Dote épica y dado de golpe de la subida 18→19. */
 epicBoon?:WarlockEpicBoonChoice;
 level19Feat?:Level19AlternativeFeat;
 level19HitDieRoll?:number;
 level19History?:WarlockLevelEighteenHistory;
 /** Nivel 20: Maestro sobrenatural modifica Astucia mágica sin añadir usos. */
 level20HitDieRoll?:number;
 level20History?:WarlockLevelNineteenHistory;
 /** Dote de origen escogida mediante Lecciones de los Primeros (subconjunto implementado). */
 lessonsFeat?:'alert'|'savage_attacker';
 pactWeaponId?:WeaponId;
 tomeCantripIds?:readonly string[];
 tomeRitualIds?:readonly string[];
}>;
export type WarlockOneState=ExhaustionState & Readonly<{
 hitPointsCurrent:number;temporaryHitPoints:number;heroicInspiration:boolean;
 pactSlotSpent:boolean;
 secondPactSlotSpent?:boolean;
 /** Tercera ranura de Magia de Pacto, desde el nivel 11. */
 thirdPactSlotSpent?:boolean;
 /** Cuarta ranura de Pacto, desbloqueada al nivel 17. */
 fourthPactSlotSpent?:boolean;
 magicalCunningUsed?:boolean;
 mageArmorActive:boolean;
 tomePresent:boolean;
 familiarForm:FamiliarForm|null;
 familiarName:string;
 /** Solo para Investidura del Señor de la Cadena, a partir de nivel 5. */
 familiarInvestmentMovement?:'fly'|'swim';
 /** Uso gratuito de Respirar bajo el agua concedido por Don de las profundidades. */
 giftOfDepthsUsed?:boolean;
 /** Usos consumidos de Suerte del Oscuro, recargados únicamente en descanso largo. */
 darkOnesOwnLuckUsed?:number;
 /** Contactar con el patrón: lanzamiento gratuito de un conjuro una vez por descanso largo. */
 contactPatronUsed?:boolean;
 /** Tipo de daño resistente hasta sustituirlo en otro descanso; Fuerza está excluido. */
 fiendishResilienceType?:WarlockFiendDamageType|null;
 /** Un descanso permite elegir o reemplazar la resistencia. */
 fiendishResiliencePending?:boolean;
 /** El Arcanum se lanza gratuitamente una vez por descanso largo. */
 mysticArcanum6Used?:boolean;
 /** Uso del segundo Arcanum; no afecta el del nivel 6 ni las ranuras de Pacto. */
 mysticArcanum7Used?:boolean;
 /** Uso independiente del Arcanum místico de nivel 8. */
 mysticArcanum8Used?:boolean;
 /** Arcanum de nivel 9: último uso independiente, recuperado solo con descanso largo. */
 mysticArcanum9Used?:boolean;
 /** Arrojar al infierno, desde nivel 14; se recupera con descanso largo o pagando una ranura. */
 hurlThroughHellUsed?:boolean;
 manualDeathMarks?:Readonly<{successes:readonly [boolean,boolean,boolean];failures:readonly [boolean,boolean,boolean]}>;
}>;
export type CalculatedWarlockOne=Readonly<{
 level:GuidedWarlockInput['level'];name:string;abilityScores:AbilityScores;
 abilityModifiers:ReturnType<typeof abilityModifiers>;
 proficiencyBonus:2|3|4|5|6;skillBonuses:ReturnType<typeof calculateSkillBonuses>;
 savingThrowBonuses:ReturnType<typeof calculateSavingThrows>;
 skillProficiencies:readonly Skill[];
 maximumHitPoints:number;armorClass:number;armorDescription:string;initiative:number;
 speedFeet:number;size:'small'|'medium';spellAttackBonus:number;spellSaveDC:number;truesightFeet:number;
 inventory:InventoryState;invocations:readonly WarlockInvocationId[];
 featIds?:readonly string[];featSpells?:readonly SpellGrant[];featToolIds?:readonly string[];
}>;
const validSkill=(value:unknown):value is Skill=>typeof value==='string'&&(SKILLS as readonly string[]).includes(value);
const uniqueChoices=(list:readonly string[],allowed:readonly string[],count:number,label:string)=>{
 if(!Array.isArray(list)||list.length!==count||new Set(list).size!==count||list.some(id=>typeof id!=='string'||!allowed.includes(id)))throw new RangeError(label+': elige '+count+' opciones distintas del catálogo');
};
export function warlockInputForPreview(input:GuidedWarlockInput):GuidedWarlockInput{
 return input.name.trim()?input:{...input,name:'Brujo provisional'};
}
export function calculateWarlockOne(input:GuidedWarlockInput,state?:Pick<WarlockOneState,'mageArmorActive'>):CalculatedWarlockOne{
 return calculateWarlockOneInternal(input,state,true);
}
/** En una validación completa cada historial se reconstruye una vez. Los
 * personajes históricos se comprueban igual que antes, pero no vuelven a
 * reconstruir recursivamente todos los historiales ya comprobados por el
 * personaje original (coste antes exponencial en niveles altos).
 */
function calculateWarlockOneInternal(input:GuidedWarlockInput,state:Pick<WarlockOneState,'mageArmorActive'>|undefined,checkAllHistories:boolean):CalculatedWarlockOne{
 const validatePreviousWarlock=(previous:GuidedWarlockInput)=>calculateWarlockOneInternal(previous,undefined,false);
 if(!input||input.classId!=='warlock'||![1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20].includes(input.level))throw new RangeError('Solo se admite Brujo de niveles 1 a 20');
 /** Las reconstrucciones de niveles anteriores no heredan elecciones futuras. */
 const earlier={...input,mysticArcanum8Id:undefined,level15HitDieRoll:undefined,level15History:undefined,level16Improvement:undefined,level16HitDieRoll:undefined,level16History:undefined,mysticArcanum9Id:undefined,level17HitDieRoll:undefined,level17History:undefined,level18HitDieRoll:undefined,level18History:undefined,epicBoon:undefined,level19Feat:undefined,level19HitDieRoll:undefined,level19History:undefined,level20HitDieRoll:undefined,level20History:undefined};
 if(typeof input.name!=='string'||!input.name.trim()||input.name.length>120)throw new RangeError('Introduce el nombre del Brujo');
 const bg=BACKGROUNDS[input.background];
 if(!bg||!Object.hasOwn(SPECIES_NAMES,input.species))throw new RangeError('Origen no disponible');
 const assigned=validateGeneratedAbilities(input.assignedAbilities,input.abilityGenerationMethod??'standard_array');
 if(input.companions!==undefined)validateCompanionSheets(input.companions);
 let scores={...assigned};const permitted=bg.abilities as readonly Ability[];
 if(input.increaseMode==='two_plus_one'){
  if(!permitted.includes(input.plusTwoAbility)||!permitted.includes(input.plusOneAbility)||input.plusOneAbility===input.plusTwoAbility)throw new RangeError('Dos características de trasfondo diferentes requeridas');
  scores[input.plusTwoAbility]+=2;scores[input.plusOneAbility]+=1;
 }else if(input.increaseMode==='three_ones'){
  for(const a of permitted)scores[a]+=1;
 }else throw new RangeError('Mejora de trasfondo desconocida');
 if(ABILITIES.some(a=>scores[a]>20))throw new RangeError('Las mejoras no pueden superar 20');
 const featHistory:readonly (AbilityImprovementChoice|undefined)[]=[input.level4Improvement,input.level8Improvement,input.level12Improvement,input.level16Improvement,input.level19Feat];
 const featContext=(i:number)=>({classId:'warlock' as const,backgroundFeat:bg.feat,humanFeat:input.humanFeat,otherFeats:featHistory.slice(0,i)});
 if(input.level<4&&(input.level4Improvement!==undefined||input.level4HitDieRoll!==undefined||input.level4History!==undefined))throw new RangeError('Mejora e historial de nivel 4 antes de desbloquearlos');
 if(input.level>=4){
  scores=applyFighterAbilityImprovement(scores,input.level4Improvement!,4,featContext(0));
  if(input.level4HitDieRoll!==undefined&&(!Number.isInteger(input.level4HitDieRoll)||input.level4HitDieRoll<1||input.level4HitDieRoll>8))throw new RangeError('El dado de golpe del nivel 4 debe valer de 1 a 8');
 }
 if(input.level<5&&(input.level5HitDieRoll!==undefined||input.level5History!==undefined))throw new RangeError('Historial y dado de nivel 5 no disponibles todavía');
 if(input.level>=5&&input.level5HitDieRoll!==undefined&&(!Number.isInteger(input.level5HitDieRoll)||input.level5HitDieRoll<1||input.level5HitDieRoll>8))throw new RangeError('El dado de golpe del nivel 5 debe valer de 1 a 8');
 if(input.level<6&&(input.level6HitDieRoll!==undefined||input.level6History!==undefined))throw new RangeError('Historial y dado de nivel 6 no disponibles todavía');
 if(input.level>=6&&input.level6HitDieRoll!==undefined&&(!Number.isInteger(input.level6HitDieRoll)||input.level6HitDieRoll<1||input.level6HitDieRoll>8))throw new RangeError('El dado de golpe del nivel 6 debe valer de 1 a 8');
 if(input.level<7&&(input.level7HitDieRoll!==undefined||input.level7History!==undefined))throw new RangeError('Historial y dado de nivel 7 no disponibles todavía');
 if(input.level>=7&&input.level7HitDieRoll!==undefined&&(!Number.isInteger(input.level7HitDieRoll)||input.level7HitDieRoll<1||input.level7HitDieRoll>8))throw new RangeError('El dado de golpe del nivel 7 debe valer de 1 a 8');
 if(input.level<8&&(input.level8HitDieRoll!==undefined||input.level8Improvement!==undefined||input.level8History!==undefined))throw new RangeError('Mejora e historial del nivel 8 antes de desbloquearlos');
 if(input.level>=8){
  scores=applyFighterAbilityImprovement(scores,input.level8Improvement!,8,featContext(1));
  if(input.level8HitDieRoll!==undefined&&(!Number.isInteger(input.level8HitDieRoll)||input.level8HitDieRoll<1||input.level8HitDieRoll>8))throw new RangeError('El dado de golpe del nivel 8 debe valer de 1 a 8');
 }
 if(input.level<9&&(input.level9HitDieRoll!==undefined||input.level9History!==undefined))throw new RangeError('Historial y dado del nivel 9 antes de desbloquearlos');
 if(input.level>=9&&input.level9HitDieRoll!==undefined&&(!Number.isInteger(input.level9HitDieRoll)||input.level9HitDieRoll<1||input.level9HitDieRoll>8))throw new RangeError('El dado de golpe del nivel 9 debe valer de 1 a 8');
 if(input.level<10&&(input.level10HitDieRoll!==undefined||input.level10History!==undefined))throw new RangeError('Historial y dado del nivel 10 antes de desbloquearlos');
 if(input.level>=10&&input.level10HitDieRoll!==undefined&&(!Number.isInteger(input.level10HitDieRoll)||input.level10HitDieRoll<1||input.level10HitDieRoll>8))throw new RangeError('El dado de golpe del nivel 10 debe valer de 1 a 8');
 if(input.level<11&&(input.level11HitDieRoll!==undefined||input.level11History!==undefined||input.mysticArcanum6Id!==undefined))throw new RangeError('Arcanum y nivel 11 no disponibles todavía');
 if(input.level>=11&&(!input.mysticArcanum6Id||!(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(input.mysticArcanum6Id)))throw new RangeError('El Arcanum místico debe ser un conjuro de nivel 6 del Brujo');
 if(input.level>=11&&input.level11HitDieRoll!==undefined&&(!Number.isInteger(input.level11HitDieRoll)||input.level11HitDieRoll<1||input.level11HitDieRoll>8))throw new RangeError('El dado de golpe del nivel 11 debe valer de 1 a 8');
 if(input.level<12&&(input.level12Improvement!==undefined||input.level12HitDieRoll!==undefined||input.level12History!==undefined))throw new RangeError('Mejora, dado e historial de nivel 12 antes de desbloquearlos');
 if(input.level>=12){
  scores=applyFighterAbilityImprovement(scores,input.level12Improvement!,12,featContext(2));
  if(input.level12HitDieRoll!==undefined&&(!Number.isInteger(input.level12HitDieRoll)||input.level12HitDieRoll<1||input.level12HitDieRoll>8))throw new RangeError('El dado de golpe del nivel 12 debe valer de 1 a 8');
 }
 if(input.level<13&&(input.mysticArcanum7Id!==undefined||input.level13HitDieRoll!==undefined||input.level13History!==undefined))throw new RangeError('Arcanum místico de nivel 7 e historial de nivel 13 prematuros');
 if(input.level>=13){
  if(!input.mysticArcanum7Id||!(WARLOCK_SEVENTH_LEVEL_IDS as readonly string[]).includes(input.mysticArcanum7Id))throw new RangeError('El Arcanum de nivel 7 debe elegirse de la lista de Brujo');
  if(input.level13HitDieRoll!==undefined&&(!Number.isInteger(input.level13HitDieRoll)||input.level13HitDieRoll<1||input.level13HitDieRoll>8))throw new RangeError('El dado de golpe de nivel 13 debe valer entre 1 y 8');
 }
 if(input.level<14&&(input.level14HitDieRoll!==undefined||input.level14History!==undefined))throw new RangeError('Historial y dado de nivel 14 prematuros');
 if(input.level>=14&&input.level14HitDieRoll!==undefined&&(!Number.isInteger(input.level14HitDieRoll)||input.level14HitDieRoll<1||input.level14HitDieRoll>8))throw new RangeError('El dado de golpe de nivel 14 debe valer entre 1 y 8');
 if(input.level<15&&(input.mysticArcanum8Id!==undefined||input.level15HitDieRoll!==undefined||input.level15History!==undefined))throw new RangeError('Arcanum e historial de nivel 15 prematuros');
 if(input.level>=15){
  if(!input.mysticArcanum8Id||!(WARLOCK_EIGHTH_LEVEL_IDS as readonly string[]).includes(input.mysticArcanum8Id))throw new RangeError('El Arcanum de nivel 8 debe elegirse del catálogo SRD del Brujo');
  if(input.level15HitDieRoll!==undefined&&(!Number.isInteger(input.level15HitDieRoll)||input.level15HitDieRoll<1||input.level15HitDieRoll>8))throw new RangeError('El dado de golpe de nivel 15 debe valer entre 1 y 8');
 }
 if(input.level<16&&(input.level16Improvement!==undefined||input.level16HitDieRoll!==undefined||input.level16History!==undefined))throw new RangeError('Mejora e historial de nivel 16 prematuros');
 if(input.level>=16){
  scores=applyFighterAbilityImprovement(scores,input.level16Improvement!,16,featContext(3));
  if(input.level16HitDieRoll!==undefined&&(!Number.isInteger(input.level16HitDieRoll)||input.level16HitDieRoll<1||input.level16HitDieRoll>8))throw new RangeError('El dado de golpe de nivel 16 debe valer entre 1 y 8');
 }
 if(input.level<17&&(input.mysticArcanum9Id!==undefined||input.level17HitDieRoll!==undefined||input.level17History!==undefined))throw new RangeError('Arcanum e historial de nivel 17 prematuros');
 if(input.level>=17){
  if(!input.mysticArcanum9Id||!(WARLOCK_NINTH_LEVEL_IDS as readonly string[]).includes(input.mysticArcanum9Id))throw new RangeError('El Arcanum místico de nivel 9 debe elegirse del catálogo SRD del Brujo');
  if(input.level17HitDieRoll!==undefined&&(!Number.isInteger(input.level17HitDieRoll)||input.level17HitDieRoll<1||input.level17HitDieRoll>8))throw new RangeError('El dado de golpe de nivel 17 debe valer entre 1 y 8');
 }
 if(input.level<18&&(input.level18HitDieRoll!==undefined||input.level18History!==undefined))throw new RangeError('Historial y dado de nivel 18 prematuros');
 if(input.level>=18&&input.level18HitDieRoll!==undefined&&(!Number.isInteger(input.level18HitDieRoll)||input.level18HitDieRoll<1||input.level18HitDieRoll>8))throw new RangeError('El dado de golpe de nivel 18 debe valer entre 1 y 8');
 if(input.level<19&&(input.level19HitDieRoll!==undefined||input.level19History!==undefined||input.epicBoon!==undefined||input.level19Feat!==undefined))throw new RangeError('Dote e historial de nivel 19 prematuros');
 if(input.level>=19){
  scores=applyLevel19Choice(scores,input,featContext(4));
  if(input.level19HitDieRoll!==undefined&&(!Number.isInteger(input.level19HitDieRoll)||input.level19HitDieRoll<1||input.level19HitDieRoll>8))throw new RangeError('El dado de golpe de nivel 19 debe valer entre 1 y 8');
 }
 if(input.level<20&&(input.level20HitDieRoll!==undefined||input.level20History!==undefined))throw new RangeError('Historial y dado de nivel 20 prematuros');
 if(input.level>=20&&input.level20HitDieRoll!==undefined&&(!Number.isInteger(input.level20HitDieRoll)||input.level20HitDieRoll<1||input.level20HitDieRoll>8))throw new RangeError('El dado de golpe de nivel 20 debe valer entre 1 y 8');
 if(!Array.isArray(input.warlockSkills)||input.warlockSkills.length!==2||new Set(input.warlockSkills).size!==2||
  input.warlockSkills.some(s=>!WARLOCK_SKILL_OPTIONS.includes(s)||(bg.skills as readonly string[]).includes(s)))
  throw new RangeError('Elige dos competencias distintas de Brujo no concedidas por el trasfondo');
 if(input.species==='human'){
  if(!validSkill(input.humanSkill)||[...bg.skills,...input.warlockSkills].includes(input.humanSkill as never)||!['alert','savage_attacker'].includes(input.humanFeat??'')||input.humanFeat===bg.feat)
   throw new RangeError('El humano necesita una competencia adicional no repetida y una dote de origen distinta');
  if(input.humanSize!==undefined&&!['small','medium'].includes(input.humanSize))throw new RangeError('Tamaño humano no válido');
 }else if(input.humanSkill!==undefined||input.humanFeat!==undefined||input.humanSize!==undefined)throw new RangeError('Opciones humanas en otra especie');
 if(input.species==='elf'){
  if(!['drow','high_elf','wood_elf'].includes(input.elfLineage??''))throw new RangeError('Selecciona linaje del elfo');
 }else if(input.elfLineage!==undefined)throw new RangeError('El linaje élfico no corresponde a esa especie');
 uniqueChoices(input.cantripIds,WARLOCK_LEVEL_ONE_CANTRIPS.map(s=>s.id),input.level>=10?4:input.level>=4?3:2,'Trucos de Brujo');
 uniqueChoices(input.preparedIds,(input.level>=9?WARLOCK_SPELLS_THROUGH_LEVEL_FIVE:input.level>=7?WARLOCK_SPELLS_THROUGH_LEVEL_FOUR:input.level>=5?WARLOCK_SPELLS_THROUGH_LEVEL_THREE:input.level>=3?WARLOCK_SPELLS_THROUGH_LEVEL_TWO:WARLOCK_LEVEL_ONE_SPELLS).map(s=>s.id),input.level===1?2:input.level===2?3:input.level===3?4:input.level===4?5:input.level===5?6:input.level===6?7:input.level===7?8:input.level===8?9:input.level>=19?15:input.level>=17?14:input.level>=15?13:input.level>=13?12:input.level>=11?11:10,'Conjuros preparados de Brujo');
 if(input.level>=9&&input.preparedIds.includes('contact_other_plane'))throw new RangeError('Contactar con otro plano ya está preparado automáticamente por Contactar con el patrón');
 if(!Array.isArray(input.invocations)||input.invocations.length!==(input.level===1?1:input.level>=18?10:input.level>=15?9:input.level>=12?8:input.level>=9?7:input.level>=7?6:input.level>=5?5:3)||
  input.invocations.some(id=>!Object.hasOwn(WARLOCK_INVOCATIONS,id))||!hasValidWarlockInvocationMultiplicity(input.invocations))
  throw new RangeError('Elige las invocaciones válidas; solo las cuatro repetibles del SRD admiten instancias múltiples');
 if(input.invocations.some((id:WarlockInvocationId)=>WARLOCK_INVOCATIONS[id].minLevel>input.level))throw new RangeError('Invocación no disponible para este nivel');
 if(input.invocations.some((id:WarlockInvocationId)=>WARLOCK_INVOCATION_PREREQUISITES[id]&&!input.invocations.includes(WARLOCK_INVOCATION_PREREQUISITES[id]!)))throw new RangeError('Una invocación requiere mantener su Pacto o la invocación previa necesaria');
 if(input.level===1&&input.level2HitDieRoll!==undefined)throw new RangeError('Dado de nivel 2 no disponible aún');
 if(input.level>=2&&input.level2HitDieRoll!==undefined&&(!Number.isInteger(input.level2HitDieRoll)||input.level2HitDieRoll<1||input.level2HitDieRoll>8))throw new RangeError('El dado adicional del Brujo debe valer de 1 a 8');
 if(input.level<3&&(input.level3HitDieRoll!==undefined||input.subclassId!==undefined||input.level3History!==undefined))throw new RangeError('El Patrón Infernal y el historial de nivel 3 no están disponibles antes del nivel 3');
 if(checkAllHistories&&input.level>=3){
  if(input.subclassId!=='fiend')throw new RangeError('Selecciona el Patrón Infernal al alcanzar el nivel 3');
  const patronSpellIds:readonly string[]=input.level>=9?WARLOCK_FIEND_ALWAYS_PREPARED_IDS:input.level>=7?WARLOCK_FIEND_THROUGH_LEVEL_SEVEN_IDS:input.level>=5?WARLOCK_FIEND_THROUGH_LEVEL_FIVE_IDS:WARLOCK_FIEND_LEVEL_THREE_IDS;
  if(input.preparedIds.some(id=>patronSpellIds.includes(id)))throw new RangeError('Los conjuros gratuitos del Patrón Infernal no ocupan preparaciones ordinarias');
  if(input.level3HitDieRoll!==undefined&&(!Number.isInteger(input.level3HitDieRoll)||input.level3HitDieRoll<1||input.level3HitDieRoll>8))throw new RangeError('El dado de golpe de nivel 3 debe valer de 1 a 8');
  const history=input.level3History;
  if(!history||typeof history!=='object'||Array.isArray(history)||Object.keys(history).some(k=>!['invocations','invocationOptions','cantripIds','preparedIds','lessonsFeat','pactWeaponId','tomeCantripIds','tomeRitualIds','mageArmorActive','tomePresent','familiarForm','familiarName'].includes(k))||
   typeof history.mageArmorActive!=='boolean'||typeof history.tomePresent!=='boolean'||typeof history.familiarName!=='string'||(history.familiarForm!==null&&!(typeof history.familiarForm==='string'&&Object.hasOwn(WARLOCK_FAMILIARS,history.familiarForm))))throw new RangeError('Historial de nivel 2 no válido');
  validatePreviousWarlock({...earlier,level:2,subclassId:undefined,level3HitDieRoll:undefined,level3History:undefined,
   level4HitDieRoll:undefined,level4Improvement:undefined,level4History:undefined,
   level5HitDieRoll:undefined,level5History:undefined,
   level6HitDieRoll:undefined,level6History:undefined,
   level7HitDieRoll:undefined,level7History:undefined,
   level8HitDieRoll:undefined,level8Improvement:undefined,level8History:undefined,level9HitDieRoll:undefined,level9History:undefined,level10HitDieRoll:undefined,level10History:undefined,level11HitDieRoll:undefined,level11History:undefined,mysticArcanum6Id:undefined,level12HitDieRoll:undefined,level12Improvement:undefined,level12History:undefined,mysticArcanum7Id:undefined,level13HitDieRoll:undefined,level13History:undefined,level14HitDieRoll:undefined,level14History:undefined,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   lessonsFeat:history.lessonsFeat,pactWeaponId:history.pactWeaponId,tomeCantripIds:history.tomeCantripIds,tomeRitualIds:history.tomeRitualIds});
 }
 if(input.level===4){
  const history=input.level4History;
  if(!history||typeof history!=='object'||Array.isArray(history)||Object.keys(history).some(k=>!['invocations','invocationOptions','cantripIds','preparedIds','lessonsFeat','pactWeaponId','tomeCantripIds','tomeRitualIds','mageArmorActive','tomePresent','familiarForm','familiarName'].includes(k))||
   typeof history.mageArmorActive!=='boolean'||typeof history.tomePresent!=='boolean'||typeof history.familiarName!=='string'||(history.familiarForm!==null&&!(typeof history.familiarForm==='string'&&Object.hasOwn(WARLOCK_FAMILIARS,history.familiarForm))))throw new RangeError('Historial de nivel 3 no válido');
  validatePreviousWarlock({...earlier,level:3,level4HitDieRoll:undefined,level4Improvement:undefined,level4History:undefined,level9HitDieRoll:undefined,level9History:undefined,level10HitDieRoll:undefined,level10History:undefined,level11HitDieRoll:undefined,level11History:undefined,mysticArcanum6Id:undefined,level12HitDieRoll:undefined,level12Improvement:undefined,level12History:undefined,mysticArcanum7Id:undefined,level13HitDieRoll:undefined,level13History:undefined,level14HitDieRoll:undefined,level14History:undefined,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   lessonsFeat:history.lessonsFeat,pactWeaponId:history.pactWeaponId,tomeCantripIds:history.tomeCantripIds,tomeRitualIds:history.tomeRitualIds});
 }
 if(checkAllHistories&&input.level>=5){
  const history=input.level5History;
  if(!history||typeof history!=='object'||Array.isArray(history)||Object.keys(history).some(k=>!['invocations','invocationOptions','cantripIds','preparedIds','lessonsFeat','pactWeaponId','tomeCantripIds','tomeRitualIds','mageArmorActive','tomePresent','familiarForm','familiarName'].includes(k))||
   typeof history.mageArmorActive!=='boolean'||typeof history.tomePresent!=='boolean'||typeof history.familiarName!=='string'||(history.familiarForm!==null&&!(typeof history.familiarForm==='string'&&Object.hasOwn(WARLOCK_FAMILIARS,history.familiarForm))))throw new RangeError('Historial de nivel 4 no válido');
  validatePreviousWarlock({...earlier,level:4,level5HitDieRoll:undefined,level5History:undefined,level6HitDieRoll:undefined,level6History:undefined,level7HitDieRoll:undefined,level7History:undefined,level8HitDieRoll:undefined,level8Improvement:undefined,level8History:undefined,level9HitDieRoll:undefined,level9History:undefined,level10HitDieRoll:undefined,level10History:undefined,level11HitDieRoll:undefined,level11History:undefined,mysticArcanum6Id:undefined,level12HitDieRoll:undefined,level12Improvement:undefined,level12History:undefined,mysticArcanum7Id:undefined,level13HitDieRoll:undefined,level13History:undefined,level14HitDieRoll:undefined,level14History:undefined,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   lessonsFeat:history.lessonsFeat,pactWeaponId:history.pactWeaponId,tomeCantripIds:history.tomeCantripIds,tomeRitualIds:history.tomeRitualIds});
 }
 if(checkAllHistories&&input.level>=6){
  const history=input.level6History;
  if(!history||typeof history!=='object'||Array.isArray(history)||Object.keys(history).some(k=>!['invocations','invocationOptions','cantripIds','preparedIds','lessonsFeat','pactWeaponId','tomeCantripIds','tomeRitualIds','mageArmorActive','tomePresent','familiarForm','familiarName','familiarInvestmentMovement','giftOfDepthsUsed'].includes(k))||
   (history.familiarInvestmentMovement!==undefined&&(!['fly','swim'].includes(history.familiarInvestmentMovement)||!history.invocations?.includes('investment_of_the_chain_master')))||
   (history.giftOfDepthsUsed!==undefined&&(typeof history.giftOfDepthsUsed!=='boolean'||!history.invocations?.includes('gift_of_the_depths')))||
   typeof history.mageArmorActive!=='boolean'||typeof history.tomePresent!=='boolean'||typeof history.familiarName!=='string'||(history.familiarForm!==null&&!(typeof history.familiarForm==='string'&&Object.hasOwn(WARLOCK_FAMILIARS,history.familiarForm))))throw new RangeError('Historial de nivel 5 no válido');
  validatePreviousWarlock({...earlier,level:5,level6HitDieRoll:undefined,level6History:undefined,level7HitDieRoll:undefined,level7History:undefined,level8HitDieRoll:undefined,level8Improvement:undefined,level8History:undefined,level9HitDieRoll:undefined,level9History:undefined,level10HitDieRoll:undefined,level10History:undefined,level11HitDieRoll:undefined,level11History:undefined,mysticArcanum6Id:undefined,level12HitDieRoll:undefined,level12Improvement:undefined,level12History:undefined,mysticArcanum7Id:undefined,level13HitDieRoll:undefined,level13History:undefined,level14HitDieRoll:undefined,level14History:undefined,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   lessonsFeat:history.lessonsFeat,pactWeaponId:history.pactWeaponId,tomeCantripIds:history.tomeCantripIds,tomeRitualIds:history.tomeRitualIds});
 }
 if(checkAllHistories&&input.level>=7){
  const history=input.level7History;
  if(!history||typeof history!=='object'||Array.isArray(history)||Object.keys(history).some(k=>!['invocations','invocationOptions','cantripIds','preparedIds','lessonsFeat','pactWeaponId','tomeCantripIds','tomeRitualIds','mageArmorActive','tomePresent','familiarForm','familiarName','familiarInvestmentMovement','giftOfDepthsUsed','darkOnesOwnLuckUsed'].includes(k))||
   (history.familiarInvestmentMovement!==undefined&&(!['fly','swim'].includes(history.familiarInvestmentMovement)||!history.invocations?.includes('investment_of_the_chain_master')))||
   (history.giftOfDepthsUsed!==undefined&&(typeof history.giftOfDepthsUsed!=='boolean'||!history.invocations?.includes('gift_of_the_depths')))||
   (history.darkOnesOwnLuckUsed!==undefined&&(!Number.isInteger(history.darkOnesOwnLuckUsed)||history.darkOnesOwnLuckUsed<0))||
   typeof history.mageArmorActive!=='boolean'||typeof history.tomePresent!=='boolean'||typeof history.familiarName!=='string'||(history.familiarForm!==null&&!(typeof history.familiarForm==='string'&&Object.hasOwn(WARLOCK_FAMILIARS,history.familiarForm))))throw new RangeError('Historial de nivel 6 no válido');
  validatePreviousWarlock({...earlier,level:6,level7HitDieRoll:undefined,level7History:undefined,level8HitDieRoll:undefined,level8Improvement:undefined,level8History:undefined,level9HitDieRoll:undefined,level9History:undefined,level10HitDieRoll:undefined,level10History:undefined,level11HitDieRoll:undefined,level11History:undefined,mysticArcanum6Id:undefined,level12HitDieRoll:undefined,level12Improvement:undefined,level12History:undefined,mysticArcanum7Id:undefined,level13HitDieRoll:undefined,level13History:undefined,level14HitDieRoll:undefined,level14History:undefined,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   lessonsFeat:history.lessonsFeat,pactWeaponId:history.pactWeaponId,tomeCantripIds:history.tomeCantripIds,tomeRitualIds:history.tomeRitualIds});
 }
 if(checkAllHistories&&input.level>=8){
  const history=input.level8History;
  if(!history||typeof history!=='object'||Array.isArray(history)||Object.keys(history).some(k=>!['invocations','invocationOptions','cantripIds','preparedIds','lessonsFeat','pactWeaponId','tomeCantripIds','tomeRitualIds','mageArmorActive','tomePresent','familiarForm','familiarName','familiarInvestmentMovement','giftOfDepthsUsed','darkOnesOwnLuckUsed'].includes(k))||
   (history.familiarInvestmentMovement!==undefined&&(!['fly','swim'].includes(history.familiarInvestmentMovement)||!history.invocations?.includes('investment_of_the_chain_master')))||
   (history.giftOfDepthsUsed!==undefined&&(typeof history.giftOfDepthsUsed!=='boolean'||!history.invocations?.includes('gift_of_the_depths')))||
   (history.darkOnesOwnLuckUsed!==undefined&&(!Number.isInteger(history.darkOnesOwnLuckUsed)||history.darkOnesOwnLuckUsed<0))||
   typeof history.mageArmorActive!=='boolean'||typeof history.tomePresent!=='boolean'||typeof history.familiarName!=='string'||(history.familiarForm!==null&&!(typeof history.familiarForm==='string'&&Object.hasOwn(WARLOCK_FAMILIARS,history.familiarForm))))throw new RangeError('Historial de nivel 7 no válido');
  validatePreviousWarlock({...earlier,level:7,level8HitDieRoll:undefined,level8Improvement:undefined,level8History:undefined,level9HitDieRoll:undefined,level9History:undefined,level10HitDieRoll:undefined,level10History:undefined,level11HitDieRoll:undefined,level11History:undefined,mysticArcanum6Id:undefined,level12HitDieRoll:undefined,level12Improvement:undefined,level12History:undefined,mysticArcanum7Id:undefined,level13HitDieRoll:undefined,level13History:undefined,level14HitDieRoll:undefined,level14History:undefined,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   lessonsFeat:history.lessonsFeat,pactWeaponId:history.pactWeaponId,tomeCantripIds:history.tomeCantripIds,tomeRitualIds:history.tomeRitualIds});
 }
 if(checkAllHistories&&input.level>=9){
  const history=input.level9History;
  if(!history||typeof history!=='object'||Array.isArray(history)||Object.keys(history).some(k=>!['invocations','invocationOptions','cantripIds','preparedIds','lessonsFeat','pactWeaponId','tomeCantripIds','tomeRitualIds','mageArmorActive','tomePresent','familiarForm','familiarName','familiarInvestmentMovement','giftOfDepthsUsed','darkOnesOwnLuckUsed'].includes(k))||
   typeof history.mageArmorActive!=='boolean'||typeof history.tomePresent!=='boolean'||typeof history.familiarName!=='string'||
   (history.darkOnesOwnLuckUsed!==undefined&&(!Number.isInteger(history.darkOnesOwnLuckUsed)||history.darkOnesOwnLuckUsed<0)))throw new RangeError('Historial de nivel 8 no válido');
  validatePreviousWarlock({...earlier,level:8,level9HitDieRoll:undefined,level9History:undefined,level10HitDieRoll:undefined,level10History:undefined,level11HitDieRoll:undefined,level11History:undefined,mysticArcanum6Id:undefined,level12HitDieRoll:undefined,level12Improvement:undefined,level12History:undefined,mysticArcanum7Id:undefined,level13HitDieRoll:undefined,level13History:undefined,level14HitDieRoll:undefined,level14History:undefined,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   lessonsFeat:history.lessonsFeat,pactWeaponId:history.pactWeaponId,tomeCantripIds:history.tomeCantripIds,tomeRitualIds:history.tomeRitualIds});
 }
 if(checkAllHistories&&input.level>=10){
  const history=input.level10History;
  if(!history||typeof history!=='object'||Array.isArray(history)||Object.keys(history).some(k=>!['invocations','invocationOptions','cantripIds','preparedIds','lessonsFeat','pactWeaponId','tomeCantripIds','tomeRitualIds','mageArmorActive','tomePresent','familiarForm','familiarName','familiarInvestmentMovement','giftOfDepthsUsed','darkOnesOwnLuckUsed'].includes(k))||
   typeof history.mageArmorActive!=='boolean'||typeof history.tomePresent!=='boolean'||typeof history.familiarName!=='string'||
   (history.darkOnesOwnLuckUsed!==undefined&&(!Number.isInteger(history.darkOnesOwnLuckUsed)||history.darkOnesOwnLuckUsed<0)))throw new RangeError('Historial de nivel 9 no válido');
  validatePreviousWarlock({...earlier,level:9,level10HitDieRoll:undefined,level10History:undefined,level11HitDieRoll:undefined,level11History:undefined,mysticArcanum6Id:undefined,level12HitDieRoll:undefined,level12Improvement:undefined,level12History:undefined,mysticArcanum7Id:undefined,level13HitDieRoll:undefined,level13History:undefined,level14HitDieRoll:undefined,level14History:undefined,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   lessonsFeat:history.lessonsFeat,pactWeaponId:history.pactWeaponId,tomeCantripIds:history.tomeCantripIds,tomeRitualIds:history.tomeRitualIds});
 }
 if(checkAllHistories&&input.level>=11){
  const history=input.level11History;
  if(!history||typeof history!=='object'||Array.isArray(history)||Object.keys(history).some(k=>!['invocations','invocationOptions','cantripIds','preparedIds','lessonsFeat','pactWeaponId','tomeCantripIds','tomeRitualIds','mageArmorActive','tomePresent','familiarForm','familiarName','familiarInvestmentMovement','giftOfDepthsUsed','darkOnesOwnLuckUsed','fiendishResilienceType','fiendishResiliencePending'].includes(k))||
   typeof history.mageArmorActive!=='boolean'||typeof history.tomePresent!=='boolean'||typeof history.familiarName!=='string'||
   (history.fiendishResilienceType!==undefined&&history.fiendishResilienceType!==null&&!Object.hasOwn(WARLOCK_FIEND_DAMAGE_TYPES,history.fiendishResilienceType))||
   (history.fiendishResiliencePending!==undefined&&typeof history.fiendishResiliencePending!=='boolean'))throw new RangeError('Historial de nivel 10 no válido');
  validatePreviousWarlock({...earlier,level:10,level11HitDieRoll:undefined,level11History:undefined,mysticArcanum6Id:undefined,level12HitDieRoll:undefined,level12Improvement:undefined,level12History:undefined,mysticArcanum7Id:undefined,level13HitDieRoll:undefined,level13History:undefined,level14HitDieRoll:undefined,level14History:undefined,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   lessonsFeat:history.lessonsFeat,pactWeaponId:history.pactWeaponId,tomeCantripIds:history.tomeCantripIds,tomeRitualIds:history.tomeRitualIds});
 }
 if(checkAllHistories&&input.level>=12){
  const history=input.level12History;
  const permittedHistory=['invocations','invocationOptions','cantripIds','preparedIds','lessonsFeat','pactWeaponId','tomeCantripIds','tomeRitualIds','mageArmorActive','tomePresent','familiarForm','familiarName','familiarInvestmentMovement','giftOfDepthsUsed','darkOnesOwnLuckUsed','fiendishResilienceType','fiendishResiliencePending','mysticArcanum6Id'];
  if(!history||typeof history!=='object'||Array.isArray(history)||Object.keys(history).some(k=>!permittedHistory.includes(k))||
   typeof history.mageArmorActive!=='boolean'||typeof history.tomePresent!=='boolean'||typeof history.familiarName!=='string'||
   (history.familiarForm!==null&&!(typeof history.familiarForm==='string'&&Object.hasOwn(WARLOCK_FAMILIARS,history.familiarForm)))||
   !(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum6Id)||
   (history.fiendishResilienceType!==undefined&&history.fiendishResilienceType!==null&&!Object.hasOwn(WARLOCK_FIEND_DAMAGE_TYPES,history.fiendishResilienceType))||
   (history.fiendishResiliencePending!==undefined&&typeof history.fiendishResiliencePending!=='boolean'))throw new RangeError('Historial de nivel 11 no válido');
  validatePreviousWarlock({...earlier,level:11,level12HitDieRoll:undefined,level12Improvement:undefined,level12History:undefined,mysticArcanum7Id:undefined,level13HitDieRoll:undefined,level13History:undefined,level14HitDieRoll:undefined,level14History:undefined,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,mysticArcanum6Id:history.mysticArcanum6Id,
   lessonsFeat:history.lessonsFeat,pactWeaponId:history.pactWeaponId,tomeCantripIds:history.tomeCantripIds,tomeRitualIds:history.tomeRitualIds});
 }
 if(checkAllHistories&&input.level>=13){
  const history=input.level13History;
  const permittedHistory=['invocations','invocationOptions','cantripIds','preparedIds','lessonsFeat','pactWeaponId','tomeCantripIds','tomeRitualIds','mageArmorActive','tomePresent','familiarForm','familiarName','familiarInvestmentMovement','giftOfDepthsUsed','darkOnesOwnLuckUsed','fiendishResilienceType','fiendishResiliencePending','mysticArcanum6Id'];
  if(!history||typeof history!=='object'||Array.isArray(history)||Object.keys(history).some(k=>!permittedHistory.includes(k))||
   typeof history.mageArmorActive!=='boolean'||typeof history.tomePresent!=='boolean'||typeof history.familiarName!=='string'||
   (history.familiarForm!==null&&!(typeof history.familiarForm==='string'&&Object.hasOwn(WARLOCK_FAMILIARS,history.familiarForm)))||
   !(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum6Id)||
   (history.fiendishResilienceType!==undefined&&history.fiendishResilienceType!==null&&!Object.hasOwn(WARLOCK_FIEND_DAMAGE_TYPES,history.fiendishResilienceType))||
   (history.fiendishResiliencePending!==undefined&&typeof history.fiendishResiliencePending!=='boolean'))throw new RangeError('Historial de nivel 12 no válido');
  validatePreviousWarlock({...earlier,level:12,mysticArcanum7Id:undefined,level13HitDieRoll:undefined,level13History:undefined,level14HitDieRoll:undefined,level14History:undefined,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,mysticArcanum6Id:history.mysticArcanum6Id,
   lessonsFeat:history.lessonsFeat,pactWeaponId:history.pactWeaponId,tomeCantripIds:history.tomeCantripIds,tomeRitualIds:history.tomeRitualIds});
 }
 if(checkAllHistories&&input.level>=14){
  const history=input.level14History;
  const permitted=['invocations','invocationOptions','cantripIds','preparedIds','lessonsFeat','pactWeaponId','tomeCantripIds','tomeRitualIds','mageArmorActive','tomePresent','familiarForm','familiarName','familiarInvestmentMovement','giftOfDepthsUsed','darkOnesOwnLuckUsed','fiendishResilienceType','fiendishResiliencePending','mysticArcanum6Id','mysticArcanum7Id'];
  if(!history||typeof history!=='object'||Array.isArray(history)||Object.keys(history).some(k=>!permitted.includes(k))||
   typeof history.mageArmorActive!=='boolean'||typeof history.tomePresent!=='boolean'||typeof history.familiarName!=='string'||
   (history.familiarForm!==null&&!(typeof history.familiarForm==='string'&&Object.hasOwn(WARLOCK_FAMILIARS,history.familiarForm)))||
   !(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum6Id)||
   !(WARLOCK_SEVENTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum7Id)||
   (history.fiendishResilienceType!==undefined&&history.fiendishResilienceType!==null&&!Object.hasOwn(WARLOCK_FIEND_DAMAGE_TYPES,history.fiendishResilienceType))||
   (history.fiendishResiliencePending!==undefined&&typeof history.fiendishResiliencePending!=='boolean'))throw new RangeError('Historial de nivel 13 no válido');
  validatePreviousWarlock({...earlier,level:13,level14HitDieRoll:undefined,level14History:undefined,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   mysticArcanum6Id:history.mysticArcanum6Id,mysticArcanum7Id:history.mysticArcanum7Id,
   lessonsFeat:history.lessonsFeat,pactWeaponId:history.pactWeaponId,tomeCantripIds:history.tomeCantripIds,tomeRitualIds:history.tomeRitualIds});
 }
 if(checkAllHistories&&input.level>=15){
  const history=input.level15History;
  if(!history||!Array.isArray(history.invocations)||!Array.isArray(history.cantripIds)||!Array.isArray(history.preparedIds)||
   !(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum6Id)||
   !(WARLOCK_SEVENTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum7Id)||
   typeof history.mageArmorActive!=='boolean'||typeof history.tomePresent!=='boolean'||typeof history.familiarName!=='string'||
   (history.familiarForm!==null&&!(typeof history.familiarForm==='string'&&Object.hasOwn(WARLOCK_FAMILIARS,history.familiarForm)))||
   Object.keys(history).some(k=>!['invocations','invocationOptions','cantripIds','preparedIds','mysticArcanum6Id','mysticArcanum7Id','lessonsFeat','pactWeaponId','tomeCantripIds','tomeRitualIds','mageArmorActive','tomePresent','familiarForm','familiarName','familiarInvestmentMovement','giftOfDepthsUsed','darkOnesOwnLuckUsed','fiendishResilienceType','fiendishResiliencePending'].includes(k)))throw new RangeError('Historial de nivel 14 no válido');
  validatePreviousWarlock({...earlier,level:14,invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   mysticArcanum6Id:history.mysticArcanum6Id,mysticArcanum7Id:history.mysticArcanum7Id,
   lessonsFeat:history.lessonsFeat,pactWeaponId:history.pactWeaponId,tomeCantripIds:history.tomeCantripIds,tomeRitualIds:history.tomeRitualIds});
 }
 if(checkAllHistories&&input.level>=16){
  const history=input.level16History;
  if(!history||!Array.isArray(history.invocations)||!Array.isArray(history.cantripIds)||!Array.isArray(history.preparedIds)||
   !(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum6Id)||
   !(WARLOCK_SEVENTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum7Id)||
   !(WARLOCK_EIGHTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum8Id)||
   typeof history.mageArmorActive!=='boolean'||typeof history.tomePresent!=='boolean'||typeof history.familiarName!=='string'||
   (history.familiarForm!==null&&!(typeof history.familiarForm==='string'&&Object.hasOwn(WARLOCK_FAMILIARS,history.familiarForm)))||
   Object.keys(history).some(k=>!['invocations','invocationOptions','cantripIds','preparedIds','mysticArcanum6Id','mysticArcanum7Id','mysticArcanum8Id','lessonsFeat','pactWeaponId','tomeCantripIds','tomeRitualIds','mageArmorActive','tomePresent','familiarForm','familiarName','familiarInvestmentMovement','giftOfDepthsUsed','darkOnesOwnLuckUsed','fiendishResilienceType','fiendishResiliencePending'].includes(k)))throw new RangeError('Historial de nivel 15 no válido');
  validatePreviousWarlock({...input,level:15,level16Improvement:undefined,level16HitDieRoll:undefined,level16History:undefined,mysticArcanum9Id:undefined,level17HitDieRoll:undefined,level17History:undefined,level18HitDieRoll:undefined,level18History:undefined,epicBoon:undefined,level19Feat:undefined,level19HitDieRoll:undefined,level19History:undefined,level20HitDieRoll:undefined,level20History:undefined,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   mysticArcanum6Id:history.mysticArcanum6Id,mysticArcanum7Id:history.mysticArcanum7Id,mysticArcanum8Id:history.mysticArcanum8Id,
   lessonsFeat:history.lessonsFeat,pactWeaponId:history.pactWeaponId,tomeCantripIds:history.tomeCantripIds,tomeRitualIds:history.tomeRitualIds});
 }
 if(checkAllHistories&&input.level>=17){
  const history=input.level17History;
  if(!history||!Array.isArray(history.invocations)||!Array.isArray(history.cantripIds)||!Array.isArray(history.preparedIds)||
   !(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum6Id)||
   !(WARLOCK_SEVENTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum7Id)||
   !(WARLOCK_EIGHTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum8Id)||
   typeof history.mageArmorActive!=='boolean'||typeof history.tomePresent!=='boolean'||typeof history.familiarName!=='string'||
   (history.familiarForm!==null&&!(typeof history.familiarForm==='string'&&Object.hasOwn(WARLOCK_FAMILIARS,history.familiarForm)))||
   Object.keys(history).some(k=>!['invocations','invocationOptions','cantripIds','preparedIds','mysticArcanum6Id','mysticArcanum7Id','mysticArcanum8Id','lessonsFeat','pactWeaponId','tomeCantripIds','tomeRitualIds','mageArmorActive','tomePresent','familiarForm','familiarName','familiarInvestmentMovement','giftOfDepthsUsed','darkOnesOwnLuckUsed','fiendishResilienceType','fiendishResiliencePending'].includes(k)))throw new RangeError('Historial de nivel 16 no válido');
  validatePreviousWarlock({...input,level:16,mysticArcanum9Id:undefined,level17HitDieRoll:undefined,level17History:undefined,level18HitDieRoll:undefined,level18History:undefined,epicBoon:undefined,level19Feat:undefined,level19HitDieRoll:undefined,level19History:undefined,level20HitDieRoll:undefined,level20History:undefined,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   mysticArcanum6Id:history.mysticArcanum6Id,mysticArcanum7Id:history.mysticArcanum7Id,mysticArcanum8Id:history.mysticArcanum8Id,
   lessonsFeat:history.lessonsFeat,pactWeaponId:history.pactWeaponId,tomeCantripIds:history.tomeCantripIds,tomeRitualIds:history.tomeRitualIds});
 }
 if(checkAllHistories&&input.level>=18){
  const history=input.level18History;
  if(!history||!Array.isArray(history.invocations)||!Array.isArray(history.cantripIds)||!Array.isArray(history.preparedIds)||
   !(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum6Id)||
   !(WARLOCK_SEVENTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum7Id)||
   !(WARLOCK_EIGHTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum8Id)||
   !(WARLOCK_NINTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum9Id)||
   typeof history.mageArmorActive!=='boolean'||typeof history.tomePresent!=='boolean'||typeof history.familiarName!=='string'||
   (history.familiarForm!==null&&!(typeof history.familiarForm==='string'&&Object.hasOwn(WARLOCK_FAMILIARS,history.familiarForm)))||
   Object.keys(history).some(k=>!['invocations','invocationOptions','cantripIds','preparedIds','mysticArcanum6Id','mysticArcanum7Id','mysticArcanum8Id','mysticArcanum9Id','lessonsFeat','pactWeaponId','tomeCantripIds','tomeRitualIds','mageArmorActive','tomePresent','familiarForm','familiarName','familiarInvestmentMovement','giftOfDepthsUsed','darkOnesOwnLuckUsed','fiendishResilienceType','fiendishResiliencePending'].includes(k)))throw new RangeError('Historial de nivel 17 no válido');
  validatePreviousWarlock({...input,level:17,level18HitDieRoll:undefined,level18History:undefined,epicBoon:undefined,level19Feat:undefined,level19HitDieRoll:undefined,level19History:undefined,level20HitDieRoll:undefined,level20History:undefined,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   mysticArcanum6Id:history.mysticArcanum6Id,mysticArcanum7Id:history.mysticArcanum7Id,mysticArcanum8Id:history.mysticArcanum8Id,mysticArcanum9Id:history.mysticArcanum9Id,
   lessonsFeat:history.lessonsFeat,pactWeaponId:history.pactWeaponId,tomeCantripIds:history.tomeCantripIds,tomeRitualIds:history.tomeRitualIds});
 }
 if(checkAllHistories&&input.level>=19){
  const history=input.level19History;
  if(!history||!Array.isArray(history.invocations)||!Array.isArray(history.cantripIds)||!Array.isArray(history.preparedIds)||
   !(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum6Id)||
   !(WARLOCK_SEVENTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum7Id)||
   !(WARLOCK_EIGHTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum8Id)||
   !(WARLOCK_NINTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum9Id)||
   typeof history.mageArmorActive!=='boolean'||typeof history.tomePresent!=='boolean'||typeof history.familiarName!=='string'||
   (history.familiarForm!==null&&!(typeof history.familiarForm==='string'&&Object.hasOwn(WARLOCK_FAMILIARS,history.familiarForm)))||
   Object.keys(history).some(k=>!['invocations','invocationOptions','cantripIds','preparedIds','mysticArcanum6Id','mysticArcanum7Id','mysticArcanum8Id','mysticArcanum9Id','lessonsFeat','pactWeaponId','tomeCantripIds','tomeRitualIds','mageArmorActive','tomePresent','familiarForm','familiarName','familiarInvestmentMovement','giftOfDepthsUsed','darkOnesOwnLuckUsed','fiendishResilienceType','fiendishResiliencePending'].includes(k)))throw new RangeError('Historial de nivel 18 no válido');
  validatePreviousWarlock({...input,level:18,epicBoon:undefined,level19Feat:undefined,level19HitDieRoll:undefined,level19History:undefined,level20HitDieRoll:undefined,level20History:undefined,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   mysticArcanum6Id:history.mysticArcanum6Id,mysticArcanum7Id:history.mysticArcanum7Id,mysticArcanum8Id:history.mysticArcanum8Id,mysticArcanum9Id:history.mysticArcanum9Id,
   lessonsFeat:history.lessonsFeat,pactWeaponId:history.pactWeaponId,tomeCantripIds:history.tomeCantripIds,tomeRitualIds:history.tomeRitualIds});
 }
 if(checkAllHistories&&input.level>=20){
  const history=input.level20History;
  if(!history||!Array.isArray(history.invocations)||!Array.isArray(history.cantripIds)||!Array.isArray(history.preparedIds)||
   !(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum6Id)||
   !(WARLOCK_SEVENTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum7Id)||
   !(WARLOCK_EIGHTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum8Id)||
   !(WARLOCK_NINTH_LEVEL_IDS as readonly string[]).includes(history.mysticArcanum9Id)||
   typeof history.mageArmorActive!=='boolean'||typeof history.tomePresent!=='boolean'||typeof history.familiarName!=='string'||
   (history.familiarForm!==null&&!(typeof history.familiarForm==='string'&&Object.hasOwn(WARLOCK_FAMILIARS,history.familiarForm)))||
   Object.keys(history).some(k=>!['invocations','invocationOptions','cantripIds','preparedIds','mysticArcanum6Id','mysticArcanum7Id','mysticArcanum8Id','mysticArcanum9Id','lessonsFeat','pactWeaponId','tomeCantripIds','tomeRitualIds','mageArmorActive','tomePresent','familiarForm','familiarName','familiarInvestmentMovement','giftOfDepthsUsed','darkOnesOwnLuckUsed','fiendishResilienceType','fiendishResiliencePending'].includes(k)))throw new RangeError('Historial de nivel 19 no válido');
  validatePreviousWarlock({...input,level:19,level20HitDieRoll:undefined,level20History:undefined,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   mysticArcanum6Id:history.mysticArcanum6Id,mysticArcanum7Id:history.mysticArcanum7Id,mysticArcanum8Id:history.mysticArcanum8Id,mysticArcanum9Id:history.mysticArcanum9Id,
   lessonsFeat:history.lessonsFeat,pactWeaponId:history.pactWeaponId,tomeCantripIds:history.tomeCantripIds,tomeRitualIds:history.tomeRitualIds});
 }
 const invocationOptions:readonly WarlockInvocationOption[]=input.invocationOptions??input.invocations.map(id=>id==='lessons_of_the_first_ones'?{featId:input.lessonsFeat}:['agonizing_blast','eldritch_spear','repelling_blast'].includes(id)?{cantripId:'eldritch_blast'}:{});
 if(!Array.isArray(invocationOptions)||invocationOptions.length!==input.invocations.length||
  (input.invocationOptions===undefined&&new Set(input.invocations).size!==input.invocations.length))throw new RangeError('Las invocaciones repetidas necesitan una elección por instancia');
 const invocationChosenTargets=new Map<WarlockInvocationId,Set<string>>();
 const invocationFeats:ReturnType<typeof validateHumanOriginFeat>[]=[];
 const alreadyChosenFeats=selectedAlternativeFeats(featHistory.slice(0,input.level>=19?5:input.level>=16?4:input.level>=12?3:input.level>=8?2:input.level>=4?1:0));
 const magicLists:string[]=[
  ...(bg.feat==='magic_initiate_cleric'?['cleric']:bg.feat==='magic_initiate_wizard'?['wizard']:[]),
  ...alreadyChosenFeats.filter(feat=>feat.feat==='magic_initiate').flatMap(feat=>feat.details?.magicInitiate?.list?[feat.details.magicInitiate.list]:[]),
 ];
 for(const [index,id] of input.invocations.entries()){
  const option=invocationOptions[index];
  if(!option||typeof option!=='object'||Array.isArray(option)||Object.keys(option).some(key=>!['cantripId','featId','featDetails'].includes(key)))throw new RangeError('Parámetros de invocación no válidos');
  const cantripInvocation=id==='agonizing_blast'||id==='eldritch_spear'||id==='repelling_blast';
  const lesson=id==='lessons_of_the_first_ones';
  if(!cantripInvocation&&option.cantripId!==undefined||!lesson&&(option.featId!==undefined||option.featDetails!==undefined))throw new RangeError('La invocación no admite ese parámetro');
  if(cantripInvocation){
   const known=[...input.cantripIds,...(input.invocations.includes('pact_of_tome')?input.tomeCantripIds??[]:[])];
   const spell=typeof option.cantripId==='string'?warlockSpellRule(option.cantripId):undefined;
   if((input.invocationOptions!==undefined||known.includes('eldritch_blast'))&&(!spell||!known.includes(spell.id)||spell.level!==0||(spell.id!=='true_strike'&&spell.rolls.every(roll=>!roll.label.toLocaleLowerCase('es').includes('daño')))||
    (id==='repelling_blast'&&!spell.attack&&spell.id!=='true_strike')||(id==='eldritch_spear'&&(!/^\d+\s*(pies|feet)/i.test(spell.range??'')||Number.parseInt(spell.range!,10)<10))
    ))throw new RangeError('Elige un truco dañino de Brujo que cumpla el requisito de la invocación');
  }
  if(lesson){
   if(!option.featId||!Object.hasOwn(ORIGIN_FEATS,option.featId)||option.featId===bg.feat||option.featId===input.humanFeat||
    (['alert','savage_attacker'].includes(option.featId)&&alreadyChosenFeats.some(feat=>feat.feat===option.featId)))
    throw new RangeError('Lecciones de los Primeros requiere una dote de origen no concedida anteriormente');
   const granted=validateHumanOriginFeat(option.featId,option.featDetails,input.level);
   if(granted.magicInitiate){
    if(magicLists.includes(granted.magicInitiate.list))throw new RangeError('Iniciado en la Magia de Lecciones debe escoger una lista distinta de las anteriores');
    magicLists.push(granted.magicInitiate.list);
   }
   invocationFeats.push(granted);
  }
  if(cantripInvocation||lesson){
   const chosen=cantripInvocation?option.cantripId!:option.featId!;
   const used=invocationChosenTargets.get(id)??new Set<string>();
   if(used.has(chosen))throw new RangeError('Cada repetición de una invocación debe elegir un truco o dote diferente');
   used.add(chosen);invocationChosenTargets.set(id,used);
  }
 }
 if(input.invocations.includes('lessons_of_the_first_ones')){
  if(input.invocationOptions===undefined&&(!input.lessonsFeat||!['alert','savage_attacker'].includes(input.lessonsFeat)))throw new RangeError('Dote original de Lecciones no válida');
 }else if(input.lessonsFeat!==undefined)throw new RangeError('Dote de Lecciones sin invocación correspondiente');
 const pactBlade=input.invocations.includes('pact_of_blade');
 const pactTome=input.invocations.includes('pact_of_tome');
 if(!pactBlade&&input.pactWeaponId!==undefined)throw new RangeError('Arma de pacto sin invocación de Hoja');
 if(pactBlade&&input.pactWeaponId!==undefined&&
  (!Object.hasOwn(WEAPONS,input.pactWeaponId)||WEAPON_STATS[input.pactWeaponId].kind!=='melee'))throw new RangeError('El arma de pacto debe ser cuerpo a cuerpo');
 if(!pactTome&&(input.tomeCantripIds!==undefined||input.tomeRitualIds!==undefined))throw new RangeError('Elecciones del Tomo sin su invocación');
 if(pactTome){
  uniqueChoices(input.tomeCantripIds??[],TOME_CANTRIP_OPTIONS.map(s=>s.id),3,'Trucos del Tomo');
  uniqueChoices(input.tomeRitualIds??[],TOME_RITUAL_OPTIONS.map(s=>s.id),2,'Rituales del Tomo');
  // Tener el conjuro preparado es una advertencia del SRD, no un error de
  // estructura que deba impedir guardar una elección acordada en la mesa.
 }
 const inventory=warlockInventory(input);
 const trained=[...new Set<Skill>([...bg.skills as readonly Skill[],...input.warlockSkills,...(input.species==='human'?[input.humanSkill!]:[])])];
 const earnedFeats=selectedAlternativeFeats(featHistory.slice(0,input.level>=19?5:input.level>=16?4:input.level>=12?3:input.level>=8?2:input.level>=4?1:0));
 const featSpells:SpellGrant[]=[];
 const featToolIds:string[]=[];
 for(const earned of earnedFeats){
  const {feat,details}=earned;
  if(feat==='skilled'){
   const selected=validateHumanOriginFeat(feat,details,input.level);
   for(const skill of selected.skillProficiencies){if(trained.includes(skill))throw new RangeError(`Competente no puede repetir ${skill}`);trained.push(skill);}
   for(const tool of selected.toolProficiencies){if(featToolIds.includes(tool))throw new RangeError(`Competente no puede repetir ${tool}`);featToolIds.push(tool);}
  }
  if(feat==='magic_initiate'){
   const selected=validateHumanOriginFeat(feat,details,input.level);
   if(selected.magicInitiate)featSpells.push(...grantsFromMagicInitiate(selected.magicInitiate,'level_feat').map(grant=>({...grant,sourceInstance:`nivel ${[4,8,12,16,19][featHistory.indexOf(earned)]}`})));
  }
 }
 for(const [index,feat] of invocationFeats.entries()){
  for(const skill of feat.skillProficiencies){if(trained.includes(skill))throw new RangeError(`Competente de Lecciones repite la habilidad ${skill}`);trained.push(skill);}
  for(const tool of feat.toolProficiencies){if(featToolIds.includes(tool))throw new RangeError(`Competente de Lecciones repite la herramienta ${tool}`);featToolIds.push(tool);}
  if(feat.magicInitiate)featSpells.push(...grantsFromMagicInitiate(feat.magicInitiate,'level_feat').map(grant=>({...grant,sourceInstance:`lecciones ${index+1}`})));
 }
 const mods=abilityModifiers(scores);
 const armor=equippedArmor(inventory);
 const mageArmor=Boolean(state?.mageArmorActive)&&input.invocations.includes('armor_of_shadows')&&armor===null;
 const ac=calculateArmorClass({strengthScore:scores.strength,dexterityScore:scores.dexterity,armor,
  shieldEquipped:inventory.equipped.shield,shieldTrained:false,
  ...(mageArmor?{alternateFormula:{id:'warlock-mage-armor',base:13,addDexterity:true,dexterityCap:null}}:{})});
 const hp=8+mods.constitution+(input.level>=2?Math.max(1,(input.level2HitDieRoll??5)+mods.constitution):0)+
  (input.level>=3?Math.max(1,(input.level3HitDieRoll??5)+mods.constitution):0)+
  (input.level>=4?Math.max(1,(input.level4HitDieRoll??5)+mods.constitution):0)+
  (input.level>=5?Math.max(1,(input.level5HitDieRoll??5)+mods.constitution):0)+
  (input.level>=6?Math.max(1,(input.level6HitDieRoll??5)+mods.constitution):0)+
  (input.level>=7?Math.max(1,(input.level7HitDieRoll??5)+mods.constitution):0)+
  (input.level>=8?Math.max(1,(input.level8HitDieRoll??5)+mods.constitution):0)+
  (input.level>=9?Math.max(1,(input.level9HitDieRoll??5)+mods.constitution):0)+
  (input.level>=10?Math.max(1,(input.level10HitDieRoll??5)+mods.constitution):0)+
  (input.level>=11?Math.max(1,(input.level11HitDieRoll??5)+mods.constitution):0)+
  (input.level>=12?Math.max(1,(input.level12HitDieRoll??5)+mods.constitution):0)+
  (input.level>=13?Math.max(1,(input.level13HitDieRoll??5)+mods.constitution):0)+
  (input.level>=14?Math.max(1,(input.level14HitDieRoll??5)+mods.constitution):0)+
  (input.level>=15?Math.max(1,(input.level15HitDieRoll??5)+mods.constitution):0)+
  (input.level>=16?Math.max(1,(input.level16HitDieRoll??5)+mods.constitution):0)+
  (input.level>=17?Math.max(1,(input.level17HitDieRoll??5)+mods.constitution):0)+
  (input.level>=18?Math.max(1,(input.level18HitDieRoll??5)+mods.constitution):0)+
  (input.level>=19?Math.max(1,(input.level19HitDieRoll??5)+mods.constitution):0)+
  (input.level>=20?Math.max(1,(input.level20HitDieRoll??5)+mods.constitution):0)+
  (input.species==='dwarf'?input.level:0);
 const proficiency=input.level>=17?6:input.level>=13?5:input.level>=9?4:input.level>=5?3:2;
 return {
  level:input.level,name:input.name.trim(),abilityScores:scores,abilityModifiers:mods,proficiencyBonus:proficiency,
  skillBonuses:calculateSkillBonuses(scores,input.level,{skills:trained}),skillProficiencies:trained,
  savingThrowBonuses:calculateSavingThrows(scores,input.level,{savingThrows:['wisdom','charisma']}),
  maximumHitPoints:hp,armorClass:ac.value,armorDescription:mageArmor?'Armadura de mago activa (13 + DES)':armor?'Armadura equipada':'Sin armadura (10 + DES)',
  initiative:mods.dexterity+((bg.feat==='alert'||input.humanFeat==='alert'||invocationFeats.some(f=>f.feat==='alert')||earnedFeats.some(f=>f.feat==='alert'))?proficiency:0),
  speedFeet:input.species==='elf'&&input.elfLineage==='wood_elf'?35:30,
  truesightFeet:input.epicBoon?.id==='truesight'?60:input.invocations.includes('witch_sight')?30:0,
  size:input.species==='halfling'||input.species==='human'&&input.humanSize==='small'?'small':'medium',
  spellAttackBonus:mods.charisma+proficiency,spellSaveDC:8+mods.charisma+proficiency,inventory,invocations:input.invocations,
  featIds:[...earnedFeats.map(f=>f.feat),...invocationFeats.map(f=>f.feat)],featSpells,featToolIds
 };
}
/** Solo aplica Carisma si el arma seleccionada como pacto está equipada y la invocación existe. */
export function warlockWeaponProfile(id:WeaponId,inventory:InventoryState,scores:AbilityScores,proficiency:number,
 invocations:readonly WarlockInvocationId[],pactWeaponId?:WeaponId,useCharisma=true){
 if(!inventory.equipped.weapons.includes(id))throw new RangeError('El arma no está equipada');
 const stats=WEAPON_STATS[id];const mods=abilityModifiers(scores);
 const pactActive=invocations.includes('pact_of_blade')&&id===pactWeaponId&&stats.kind==='melee';
 const ordinaryAbility=stats.kind==='ranged'||stats.finesse&&mods.dexterity>mods.strength?'dexterity':'strength';
 const ability=pactActive&&useCharisma?'charisma':ordinaryAbility;
 const trained=pactActive||SIMPLE_WEAPONS.has(id);
 return {weaponId:id,pactActive,ability,trained,attackBonus:mods[ability]+(trained?proficiency:0),damageBonus:mods[ability],damageDice:stats.dice,fixedDamage:stats.fixedDamage??0};
}
/** Número de ataques de la acción Atacar con un arma; nunca beneficia a otras armas. */
export function warlockPactWeaponAttackCount(pactActive:boolean,invocations:readonly WarlockInvocationId[]):1|2|3{
 if(!pactActive||!invocations.includes('thirsting_blade'))return 1;
 return invocations.includes('devouring_blade')?3:2;
}
export function initialWarlockOneState(input:GuidedWarlockInput):WarlockOneState{
 const sheet=calculateWarlockOne(input);
 return {hitPointsCurrent:sheet.maximumHitPoints,temporaryHitPoints:0,heroicInspiration:input.species==='human',
  pactSlotSpent:false,...(input.level>=2?{secondPactSlotSpent:false,magicalCunningUsed:false}:{}),
  mageArmorActive:false,tomePresent:false,familiarForm:null,familiarName:'',...(input.level>=6?{darkOnesOwnLuckUsed:0}:{}),...(input.level>=9?{contactPatronUsed:false}:{}),...(input.level>=10?{fiendishResilienceType:null,fiendishResiliencePending:false}:{}),...(input.level>=11?{thirdPactSlotSpent:false,mysticArcanum6Used:false}:{}),...(input.level>=13?{mysticArcanum7Used:false}:{}),...(input.level>=14?{hurlThroughHellUsed:false}:{}),...(input.level>=15?{mysticArcanum8Used:false}:{}),...(input.level>=17?{fourthPactSlotSpent:false,mysticArcanum9Used:false}:{})};
}
/** Magia de Pacto: 1 ranura al nivel 1; 2 en 2–10, 3 en 11–16 y 4 desde 17. */
export function warlockPactSlots(state:WarlockOneState,level:GuidedWarlockInput['level']):readonly boolean[]{
 return level===1?[state.pactSlotSpent]:level>=17?[state.pactSlotSpent,state.secondPactSlotSpent??false,state.thirdPactSlotSpent??false,state.fourthPactSlotSpent??false]:level>=11?[state.pactSlotSpent,state.secondPactSlotSpent??false,state.thirdPactSlotSpent??false]:[state.pactSlotSpent,state.secondPactSlotSpent??false];
}
export function toggleWarlockPactSlot(state:WarlockOneState,level:GuidedWarlockInput['level'],index:number):WarlockOneState{
 if(!Number.isInteger(index)||index<0||index>=(level===1?1:level>=17?4:level>=11?3:2))throw new RangeError('Ranura de pacto inexistente');
 return index===0?{...state,pactSlotSpent:!state.pactSlotSpent}:index===1?{...state,secondPactSlotSpent:!state.secondPactSlotSpent}:index===2?{...state,thirdPactSlotSpent:!state.thirdPactSlotSpent}:{...state,fourthPactSlotSpent:!state.fourthPactSlotSpent};
}
/** Astucia mágica: mitad de las ranuras máximas, redondeando arriba, en niveles 2–19.
 * Maestro sobrenatural recupera TODAS las ranuras gastadas en nivel 20.
 * Se mantiene el mismo único uso hasta el siguiente descanso largo.
 */
export function warlockMagicalCunning(state:WarlockOneState,level:GuidedWarlockInput['level']):WarlockOneState{
 if(level<2)throw new RangeError('Astucia mágica se desbloquea en nivel 2');
 if(state.magicalCunningUsed)throw new RangeError('Astucia mágica ya usada; necesitas un descanso largo');
 const slots=warlockPactSlots(state,level);
 const indices=slots.flatMap((spent,index)=>spent?[index]:[]).slice(0,level>=20?slots.length:Math.ceil(slots.length/2));
 if(indices.length===0)throw new RangeError('No tienes ninguna ranura de pacto gastada');
 return {...state,magicalCunningUsed:true,...(indices.includes(0)?{pactSlotSpent:false}:{}),...(indices.includes(1)?{secondPactSlotSpent:false}:{}),...(indices.includes(2)?{thirdPactSlotSpent:false}:{}),...(indices.includes(3)?{fourthPactSlotSpent:false}:{})};
}
/** Activación explícita del primer Arcanum, sin gastar ranuras de Pacto. */
export function spendWarlockMysticArcanum6(input:GuidedWarlockInput,state:WarlockOneState):WarlockOneState{
 if(input.level<11||!input.mysticArcanum6Id)throw new RangeError('Arcanum místico no disponible');
 if(state.mysticArcanum6Used)throw new RangeError('Arcanum místico agotado hasta un descanso largo');
 return {...state,mysticArcanum6Used:true};
}
/** El Arcanum de nivel 7 tiene su propia recarga y no gasta Magia de Pacto. */
export function spendWarlockMysticArcanum7(input:GuidedWarlockInput,state:WarlockOneState):WarlockOneState{
 if(input.level<13||!input.mysticArcanum7Id)throw new RangeError('Arcanum místico de nivel 7 no disponible');
 if(state.mysticArcanum7Used)throw new RangeError('Arcanum místico de nivel 7 agotado hasta un descanso largo');
 return {...state,mysticArcanum7Used:true};
}
/** Arcanum de nivel 8: tercer uso independiente que solo vuelve tras descanso largo. */
export function spendWarlockMysticArcanum8(input:GuidedWarlockInput,state:WarlockOneState):WarlockOneState{
 if(input.level<15||!input.mysticArcanum8Id)throw new RangeError('Arcanum místico de nivel 8 no disponible');
 if(state.mysticArcanum8Used)throw new RangeError('Arcanum místico de nivel 8 agotado hasta un descanso largo');
 return {...state,mysticArcanum8Used:true};
}
/** Cuarto Arcanum místico: conjuro de nivel 9, independiente de Magia de Pacto. */
export function spendWarlockMysticArcanum9(input:GuidedWarlockInput,state:WarlockOneState):WarlockOneState{
 if(input.level<17||!input.mysticArcanum9Id)throw new RangeError('Arcanum místico de nivel 9 no disponible');
 if(state.mysticArcanum9Used)throw new RangeError('Arcanum místico de nivel 9 agotado hasta un descanso largo');
 return {...state,mysticArcanum9Used:true};
}
/** Tras confirmar el impacto, el jugador activa el rasgo; la salvación de Carisma y sus efectos se resuelven en mesa. */
export function spendWarlockHurlThroughHell(input:GuidedWarlockInput,state:WarlockOneState):WarlockOneState{
 if(input.level<14||input.subclassId!=='fiend')throw new RangeError('Arrojar al infierno no disponible antes de Brujo Infernal nivel 14');
 if(state.hurlThroughHellUsed)throw new RangeError('Arrojar al infierno ya utilizado; descansa largo o gasta una ranura de Pacto para recuperarlo');
 return {...state,hurlThroughHellUsed:true};
}
/** Recarga voluntaria (sin acción): consume exactamente la ranura libre que el jugador elige. */
export function restoreWarlockHurlThroughHellWithPactSlot(input:GuidedWarlockInput,state:WarlockOneState,slotIndex:number):WarlockOneState{
 if(input.level<14||input.subclassId!=='fiend')throw new RangeError('Arrojar al infierno no disponible antes de nivel 14');
 if(!state.hurlThroughHellUsed)throw new RangeError('No hace falta recargar Arrojar al infierno: sigue disponible');
 const slots=warlockPactSlots(state,input.level);
 if(!Number.isInteger(slotIndex)||slotIndex<0||slotIndex>=slots.length)throw new RangeError('Selecciona una ranura de Pacto existente');
 if(slots[slotIndex])throw new RangeError('La ranura de Pacto seleccionada ya está gastada');
 return {...toggleWarlockPactSlot(state,input.level,slotIndex),hurlThroughHellUsed:false};
}
/** Solo se invoca después de que el jugador confirme el desencadenante. */
export function warlockDarkOnesBlessing(input:GuidedWarlockInput,state:WarlockOneState):WarlockOneState{
 if(input.level<3||input.subclassId!=='fiend')throw new RangeError('Bendición del Oscuro requiere Patrón Infernal de nivel 3');
 const amount=Math.max(1,calculateWarlockOne(input,state).abilityModifiers.charisma+input.level);
 return {...state,temporaryHitPoints:Math.max(state.temporaryHitPoints,amount)};
}
export function warlockDarkOnesOwnLuckMaximum(input:GuidedWarlockInput):number{
 if(input.level<6||input.subclassId!=='fiend')return 0;
 return Math.max(1,calculateWarlockOne(input).abilityModifiers.charisma);
}
/** El jugador activa este recurso tras ver el d20 y antes de resolver sus efectos. */
export function spendWarlockDarkOnesOwnLuck(input:GuidedWarlockInput,state:WarlockOneState):WarlockOneState{
 const maximum=warlockDarkOnesOwnLuckMaximum(input);
 if(maximum===0)throw new RangeError('Suerte del Oscuro no está disponible antes de nivel 6');
 const used=state.darkOnesOwnLuckUsed??0;
 if(used>=maximum)throw new RangeError('Suerte del Oscuro agotada hasta el descanso largo');
 return {...state,darkOnesOwnLuckUsed:used+1};
}
/** Contacto con el patrón: la conversación y el éxito de la salvación se resuelven en mesa. */
export function spendWarlockContactPatron(input:GuidedWarlockInput,state:WarlockOneState):WarlockOneState{
 if(input.level<9)throw new RangeError('Contactar con el patrón se desbloquea al nivel 9');
 if(state.contactPatronUsed)throw new RangeError('Ya has usado Contactar con el patrón sin ranura: descansa largo');
 return {...state,contactPatronUsed:true};
}
/** La resistencia no cambia sin finalizar descanso. El usuario decide cuándo termina y qué tipo escoger. */
export function chooseWarlockFiendishResilience(input:GuidedWarlockInput,state:WarlockOneState,damageType:WarlockFiendDamageType):WarlockOneState{
 if(input.level<10||input.subclassId!=='fiend')throw new RangeError('Resistencia infernal se desbloquea a nivel 10 del Patrón Infernal');
 if(!state.fiendishResiliencePending)throw new RangeError('Debes completar un descanso corto o largo antes de elegir resistencia');
 if(!Object.hasOwn(WARLOCK_FIEND_DAMAGE_TYPES,damageType))throw new RangeError('Tipo de daño no válido; Fuerza no está permitido');
 return {...state,fiendishResilienceType:damageType,fiendishResiliencePending:false};
}
/** Las ranuras se recuperan tras un descanso corto, pero no Astucia mágica. */
export function warlockShortRest(state:WarlockOneState):WarlockOneState{
 ensureExhaustionRestAllowed(state);
 return {...state,pactSlotSpent:false,...(state.secondPactSlotSpent!==undefined?{secondPactSlotSpent:false}:{}),...(state.thirdPactSlotSpent!==undefined?{thirdPactSlotSpent:false}:{}),...(state.fourthPactSlotSpent!==undefined?{fourthPactSlotSpent:false}:{}),...(state.fiendishResiliencePending!==undefined?{fiendishResiliencePending:true}:{})};
}
/** El descanso largo no invoca familiares ni libros por sí solo. */
export function warlockLongRest(state:WarlockOneState,maximumHitPoints:number,isHuman:boolean):WarlockOneState{
 if(!Number.isInteger(maximumHitPoints)||maximumHitPoints<1)throw new RangeError('Máximo de PG inválido');
 const {manualDeathMarks,...rest}=state;void manualDeathMarks;
 return {...rest,...exhaustionAfterRest(state),pactSlotSpent:false,...(state.secondPactSlotSpent!==undefined?{secondPactSlotSpent:false}:{}),...(state.thirdPactSlotSpent!==undefined?{thirdPactSlotSpent:false}:{}),...(state.fourthPactSlotSpent!==undefined?{fourthPactSlotSpent:false}:{}),
  ...(state.magicalCunningUsed!==undefined?{magicalCunningUsed:false}:{}),hitPointsCurrent:maximumHitPoints,temporaryHitPoints:0,
  mageArmorActive:false,...(state.giftOfDepthsUsed!==undefined?{giftOfDepthsUsed:false}:{}),
  ...(state.darkOnesOwnLuckUsed!==undefined?{darkOnesOwnLuckUsed:0}:{}),
  ...(state.contactPatronUsed!==undefined?{contactPatronUsed:false}:{}),...(state.fiendishResiliencePending!==undefined?{fiendishResiliencePending:true}:{}),...(state.mysticArcanum6Used!==undefined?{mysticArcanum6Used:false}:{}),...(state.mysticArcanum7Used!==undefined?{mysticArcanum7Used:false}:{}),...(state.mysticArcanum8Used!==undefined?{mysticArcanum8Used:false}:{}),...(state.mysticArcanum9Used!==undefined?{mysticArcanum9Used:false}:{}),...(state.hurlThroughHellUsed!==undefined?{hurlThroughHellUsed:false}:{}),...(isHuman?{heroicInspiration:true}:{})};
}
export function validateWarlockOneState(raw:unknown,input:GuidedWarlockInput,sheet:CalculatedWarlockOne):WarlockOneState{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new RangeError('Estado del Brujo inválido');
 const state=raw as Record<string,unknown>;
 if(Object.keys(state).some(k=>!['exhaustion','hitPointsCurrent','temporaryHitPoints','heroicInspiration','pactSlotSpent','secondPactSlotSpent','thirdPactSlotSpent','fourthPactSlotSpent','magicalCunningUsed','mageArmorActive','tomePresent','familiarForm','familiarName','familiarInvestmentMovement','giftOfDepthsUsed','darkOnesOwnLuckUsed','contactPatronUsed','fiendishResilienceType','fiendishResiliencePending','mysticArcanum6Used','mysticArcanum7Used','mysticArcanum8Used','mysticArcanum9Used','hurlThroughHellUsed','manualDeathMarks'].includes(k)))throw new RangeError('Estado del Brujo con campos desconocidos');
 if(!Number.isInteger(state.hitPointsCurrent)||(state.hitPointsCurrent as number)<0||(state.hitPointsCurrent as number)>sheet.maximumHitPoints||
  !Number.isInteger(state.temporaryHitPoints)||(state.temporaryHitPoints as number)<0||(state.temporaryHitPoints as number)>10000)throw new RangeError('Puntos de golpe del Brujo inválidos');
 for(const k of ['heroicInspiration','pactSlotSpent','mageArmorActive','tomePresent']){
  if(typeof state[k]!=='boolean')throw new RangeError('Estado booleano inválido: '+k);
 }
 if(input.level===1&&(state.secondPactSlotSpent!==undefined||state.magicalCunningUsed!==undefined))throw new RangeError('Recursos de nivel 2 no disponibles');
 if(input.level>=2&&(state.secondPactSlotSpent!==undefined&&typeof state.secondPactSlotSpent!=='boolean'||state.magicalCunningUsed!==undefined&&typeof state.magicalCunningUsed!=='boolean'))throw new RangeError('Recursos de nivel 2 inválidos');
 if(input.level<11&&(state.thirdPactSlotSpent!==undefined||state.mysticArcanum6Used!==undefined))throw new RangeError('Ranura tercera y Arcanum no disponibles antes del nivel 11');
 if(input.level>=11&&((state.thirdPactSlotSpent!==undefined&&typeof state.thirdPactSlotSpent!=='boolean')||(state.mysticArcanum6Used!==undefined&&typeof state.mysticArcanum6Used!=='boolean')))throw new RangeError('Estado de tercera ranura o Arcanum inválido');
 if(input.level<13&&state.mysticArcanum7Used!==undefined)throw new RangeError('Arcanum místico de nivel 7 prematuro');
 if(input.level>=13&&state.mysticArcanum7Used!==undefined&&typeof state.mysticArcanum7Used!=='boolean')throw new RangeError('Uso de Arcanum místico de nivel 7 inválido');
 if(input.level<15&&state.mysticArcanum8Used!==undefined)throw new RangeError('Arcanum místico de nivel 8 prematuro');
 if(input.level>=15&&state.mysticArcanum8Used!==undefined&&typeof state.mysticArcanum8Used!=='boolean')throw new RangeError('Uso de Arcanum místico de nivel 8 inválido');
 if(input.level<17&&(state.fourthPactSlotSpent!==undefined||state.mysticArcanum9Used!==undefined))throw new RangeError('Cuarta ranura y Arcanum de nivel 9 prematuros');
 if(input.level>=17&&((state.fourthPactSlotSpent!==undefined&&typeof state.fourthPactSlotSpent!=='boolean')||(state.mysticArcanum9Used!==undefined&&typeof state.mysticArcanum9Used!=='boolean')))throw new RangeError('Estado de cuarta ranura o Arcanum 9 inválido');
 if(input.level<14&&state.hurlThroughHellUsed!==undefined)throw new RangeError('Arrojar al infierno prematuro');
 if(input.level>=14&&state.hurlThroughHellUsed!==undefined&&typeof state.hurlThroughHellUsed!=='boolean')throw new RangeError('Uso de Arrojar al infierno inválido');
 if(state.mageArmorActive&&!input.invocations.includes('armor_of_shadows'))throw new RangeError('Armadura de sombras no disponible');
 if(state.tomePresent&&!input.invocations.includes('pact_of_tome'))throw new RangeError('Tomo no disponible');
 if(state.familiarForm!==null&&(!input.invocations.includes('pact_of_chain')||typeof state.familiarForm!=='string'||!Object.hasOwn(WARLOCK_FAMILIARS,state.familiarForm)))throw new RangeError('Familiar no disponible');
 if(typeof state.familiarName!=='string'||state.familiarName.length>120)throw new RangeError('Nombre del familiar inválido');
 if(!input.invocations.includes('pact_of_chain')&&state.familiarName)throw new RangeError('Nombre de familiar sin pacto');
 if(state.familiarInvestmentMovement!==undefined&&(input.level<5||!input.invocations.includes('investment_of_the_chain_master')||!['fly','swim'].includes(state.familiarInvestmentMovement as string)))throw new RangeError('Movimiento de familiar investido no válido');
 if(state.giftOfDepthsUsed!==undefined&&(input.level<5||!input.invocations.includes('gift_of_the_depths')||typeof state.giftOfDepthsUsed!=='boolean'))throw new RangeError('Uso de Don de las profundidades no válido');
 if(state.darkOnesOwnLuckUsed!==undefined&&(input.level<6||!Number.isInteger(state.darkOnesOwnLuckUsed)||(state.darkOnesOwnLuckUsed as number)<0||(state.darkOnesOwnLuckUsed as number)>Math.max(1,sheet.abilityModifiers.charisma)))throw new RangeError('Usos de Suerte del Oscuro inválidos');
 if(state.contactPatronUsed!==undefined&&(input.level<9||typeof state.contactPatronUsed!=='boolean'))throw new RangeError('Uso de Contactar con el patrón inválido');
 if(input.level<10&&(state.fiendishResilienceType!==undefined||state.fiendishResiliencePending!==undefined))throw new RangeError('Resistencia infernal antes del nivel 10');
 if(input.level>=10&&((state.fiendishResilienceType!==undefined&&state.fiendishResilienceType!==null&&!(typeof state.fiendishResilienceType==='string'&&Object.hasOwn(WARLOCK_FIEND_DAMAGE_TYPES,state.fiendishResilienceType)))||(state.fiendishResiliencePending!==undefined&&typeof state.fiendishResiliencePending!=='boolean')))throw new RangeError('Tipo o elección de Resistencia infernal inválido');
 if(state.manualDeathMarks!==undefined){
  const marks=state.manualDeathMarks as WarlockOneState['manualDeathMarks'];
  if(!marks||!['successes','failures'].every(kind=>Array.isArray(marks[kind as 'successes'|'failures'])&&marks[kind as 'successes'|'failures'].length===3&&marks[kind as 'successes'|'failures'].every(mark=>typeof mark==='boolean')))
   throw new RangeError('Marcadores de salvación de muerte del Brujo inválidos');
 }
 return {...optionalExhaustion(state.exhaustion),hitPointsCurrent:state.hitPointsCurrent as number,temporaryHitPoints:state.temporaryHitPoints as number,
  heroicInspiration:state.heroicInspiration as boolean,pactSlotSpent:state.pactSlotSpent as boolean,
  ...(input.level>=2?{secondPactSlotSpent:state.secondPactSlotSpent===true,magicalCunningUsed:state.magicalCunningUsed===true}:{}),
  ...(input.level>=11?{thirdPactSlotSpent:state.thirdPactSlotSpent===true,mysticArcanum6Used:state.mysticArcanum6Used===true}:{}),
  ...(input.level>=17?{fourthPactSlotSpent:state.fourthPactSlotSpent===true,mysticArcanum9Used:state.mysticArcanum9Used===true}:{}),
  ...(input.level>=13?{mysticArcanum7Used:state.mysticArcanum7Used===true}:{}),
  ...(input.level>=15?{mysticArcanum8Used:state.mysticArcanum8Used===true}:{}),
  ...(input.level>=14?{hurlThroughHellUsed:state.hurlThroughHellUsed===true}:{}),
  mageArmorActive:state.mageArmorActive as boolean,tomePresent:state.tomePresent as boolean,
  familiarForm:state.familiarForm as FamiliarForm|null,familiarName:state.familiarName as string,
  ...(state.familiarInvestmentMovement!==undefined?{familiarInvestmentMovement:state.familiarInvestmentMovement as 'fly'|'swim'}:{}),
  ...(state.giftOfDepthsUsed!==undefined?{giftOfDepthsUsed:state.giftOfDepthsUsed as boolean}:{}),
  ...(input.level>=6?{darkOnesOwnLuckUsed:(state.darkOnesOwnLuckUsed??0) as number}:{}),
  ...(input.level>=9?{contactPatronUsed:(state.contactPatronUsed??false) as boolean}:{}),
  ...(input.level>=10?{fiendishResilienceType:(state.fiendishResilienceType??null) as WarlockFiendDamageType|null,fiendishResiliencePending:(state.fiendishResiliencePending??false) as boolean}:{}),
  ...(state.manualDeathMarks!==undefined?{manualDeathMarks:state.manualDeathMarks as NonNullable<WarlockOneState['manualDeathMarks']>}:{})};
}
export type WarlockCharacterSnapshot=Readonly<{
 schemaVersion:4;ruleset:'dnd-2024';input:GuidedWarlockInput;warlockState:WarlockOneState;
}>;
export function validateWarlockCharacterSnapshot(raw:unknown):WarlockCharacterSnapshot{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new RangeError('Guardado de Brujo inválido');
 const value=raw as Record<string,unknown>;
 if(value.schemaVersion!==4||value.ruleset!=='dnd-2024'||Object.keys(value).some(k=>!['schemaVersion','ruleset','input','warlockState'].includes(k)))throw new RangeError('Versión o estructura del Brujo no compatible');
const allowed=['companions','abilityGenerationMethod','classId','level','name','profile','background','species','assignedAbilities','increaseMode','plusTwoAbility','plusOneAbility','warlockSkills','humanSkill','humanFeat','humanSize','elfLineage','equipmentChoice','backgroundEquipment','inventoryActions','cantripIds','preparedIds','invocations','invocationOptions','pactWeaponId','tomeCantripIds','tomeRitualIds','level2HitDieRoll','level3HitDieRoll','level4HitDieRoll','level4Improvement','level4History','level5HitDieRoll','level5History','level6HitDieRoll','level6History','level7HitDieRoll','level7History','level8HitDieRoll','level8Improvement','level8History','level9HitDieRoll','level9History','level10HitDieRoll','level10History','mysticArcanum6Id','level11HitDieRoll','level11History','level12Improvement','level12HitDieRoll','level12History','mysticArcanum7Id','level13HitDieRoll','level13History','level14HitDieRoll','level14History','mysticArcanum8Id','level15HitDieRoll','level15History','level16Improvement','level16HitDieRoll','level16History','mysticArcanum9Id','level17HitDieRoll','level17History','level18HitDieRoll','level18History','epicBoon','level19Feat','level19HitDieRoll','level19History','level20HitDieRoll','level20History','subclassId','level3History','lessonsFeat'];
 if(!value.input||typeof value.input!=='object'||Array.isArray(value.input)||Object.keys(value.input as Record<string,unknown>).some(k=>!allowed.includes(k)))throw new RangeError('Elecciones de Brujo con campos desconocidos');
 let input:GuidedWarlockInput;
 try{const json=JSON.stringify(value.input);if(json.length>120000)throw new Error();input=JSON.parse(json) as GuidedWarlockInput;}catch{throw new RangeError('Elecciones de Brujo demasiado grandes');}
 if(input.profile!==undefined)input={...input,profile:validateCharacterProfile(input.profile)};
 const sheet=calculateWarlockOne(input);
 const state=validateWarlockOneState(value.warlockState,input,sheet);
 return {schemaVersion:4,ruleset:'dnd-2024',input,warlockState:state};
}
export function makeWarlockCharacterSnapshot(input:GuidedWarlockInput,state?:WarlockOneState):WarlockCharacterSnapshot{
 return validateWarlockCharacterSnapshot({schemaVersion:4,ruleset:'dnd-2024',input:{...input,profile:validateCharacterProfile(input.profile??EMPTY_CHARACTER_PROFILE)},warlockState:state??initialWarlockOneState(input)});
}
