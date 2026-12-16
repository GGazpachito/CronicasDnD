/** SRD 5.2.1, pp. 53–57. Tabla de referencia; niveles 1–20 implementados. */
import {proficiencyBonus} from './abilities';
export const PALADIN_IMPLEMENTED_MAX_LEVEL=20 as const;
export const PALADIN_SUBCLASS={id:'devotion',name:'Juramento de Devoción',levels:[3,7,15,20]} as const;
export const DEVOTION_LEVEL_THREE_SPELL_IDS=['protection_from_evil_and_good','shield_of_faith'] as const;
export const DEVOTION_LEVEL_SEVENTEEN_SPELL_IDS=['commune','flame_strike'] as const;
export const DEVOTION_LEVEL_THIRTEEN_SPELL_IDS=['freedom_of_movement','guardian_of_faith'] as const;
export const DEVOTION_LEVEL_NINE_SPELL_IDS=['beacon_of_hope','dispel_magic'] as const;
export const DEVOTION_LEVEL_FIVE_SPELL_IDS=['aid','zone_of_truth'] as const;
/** Solo concesiones de niveles actualmente implementados. */
export function paladinAlwaysPreparedIds(level:number):readonly string[]{
 return [...(level>=2?['divine_smite']:[]),...(level>=3?DEVOTION_LEVEL_THREE_SPELL_IDS:[]),...(level>=5?['find_steed',...DEVOTION_LEVEL_FIVE_SPELL_IDS]:[]),...(level>=9?DEVOTION_LEVEL_NINE_SPELL_IDS:[]),...(level>=13?DEVOTION_LEVEL_THIRTEEN_SPELL_IDS:[]),...(level>=17?DEVOTION_LEVEL_SEVENTEEN_SPELL_IDS:[])];
}
const PREPARED=[2,3,4,5,6,6,7,7,9,9,10,10,11,11,12,12,14,14,15,15] as const;
const SLOTS=[[2,0,0,0,0],[2,0,0,0,0],[3,0,0,0,0],[3,0,0,0,0],[4,2,0,0,0],[4,2,0,0,0],[4,3,0,0,0],[4,3,0,0,0],[4,3,2,0,0],[4,3,2,0,0],[4,3,3,0,0],[4,3,3,0,0],[4,3,3,1,0],[4,3,3,1,0],[4,3,3,2,0],[4,3,3,2,0],[4,3,3,3,1],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2]] as const;
const FEATURES=[['Imposición de manos','Lanzamiento de conjuros','Maestría con armas'],['Estilo de combate','Castigo del Paladín'],['Canalizar divinidad','Sentido divino','Juramento de Devoción','Conjuros del juramento','Arma sagrada'],['Mejora de característica o dote'],['Ataque adicional','Corcel fiel'],['Aura de protección'],['Aura de devoción'],['Mejora de característica o dote'],['Abjurar enemigos'],['Aura de valor'],['Golpes radiantes'],['Mejora de característica o dote'],[],['Toque restaurador'],['Castigo de protección'],['Mejora de característica o dote'],[],['Expansión del aura'],['Beneficio épico o dote'],['Halo sagrado']] as const;
export function paladinProgression(level:number){const proficiency=proficiencyBonus(level);return {level,proficiencyBonus:proficiency,layOnHandsMaximum:5*level,prepared:PREPARED[level-1]!,slots:SLOTS[level-1]!,weaponMasteries:2,channelDivinity:level<3?0:level<11?2:3,features:FEATURES.slice(0,level).flatMap((f,i)=>f.map((name,j)=>({id:`paladin:${i+1}:${j}`,name,level:i+1}))),subclass:level>=3?PALADIN_SUBCLASS.id:undefined,implemented:level<=PALADIN_IMPLEMENTED_MAX_LEVEL};}
