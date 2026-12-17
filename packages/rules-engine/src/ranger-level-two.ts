/** Paso 172. Progresión reversible del Explorador. */
import {calculateRanger,validateRangerState,reconcileRangerEditedState,makeRangerSnapshot,RANGER_PREPARABLE_IDS,type GuidedRangerInput,type RangerState} from './ranger';
import {appendLevelHitPointRoll} from './level-hit-points';
import type {Skill} from './proficiencies';
import type {RangerFightingStyle} from './ranger-styles';
import type {RangerExtraLanguage,RangerStandardLanguage} from './ranger-languages';
export type RangerLevelTwoChoice=Readonly<{hitDieRoll:number;expertiseSkill:Skill;standardLanguages:readonly RangerStandardLanguage[];extraLanguages:readonly RangerExtraLanguage[];fightingStyle:RangerFightingStyle;druidicCantripIds?:readonly string[];preparedIds:readonly string[]}>;
export function defaultRangerLevelTwoPrepared(input:GuidedRangerInput){const ids=[...input.preparedIds];for(const id of RANGER_PREPARABLE_IDS)if(ids.length<3&&!ids.includes(id))ids.push(id);return ids;}
export function advanceRangerToLevelTwo(input:GuidedRangerInput,state:RangerState,choice:RangerLevelTwoChoice){
 if(input.level!==1)throw new RangeError('Solo se puede subir de nivel 1 a 2');
 if(input.standardLanguages&&(!Array.isArray(choice.standardLanguages)||choice.standardLanguages.length!==input.standardLanguages.length||input.standardLanguages.some(id=>!choice.standardLanguages.includes(id))))throw new RangeError('Conserva los idiomas de origen ya registrados');
 const next:GuidedRangerInput={...input,level:2,standardLanguages:choice.standardLanguages,extraLanguages:choice.extraLanguages,expertiseSkill:choice.expertiseSkill,fightingStyle:choice.fightingStyle,...(choice.druidicCantripIds!==undefined?{druidicCantripIds:choice.druidicCantripIds}:{}),preparedIds:choice.preparedIds,level1PreparedIds:[...input.preparedIds],levelHitPointRolls:appendLevelHitPointRoll(1,input.levelHitPointRolls,10,6,choice.hitDieRoll)};
 return {input:next,state:reconcileRangerEditedState(input,next,state)};
}
export function lowerRangerToLevelOne(input:GuidedRangerInput,state:RangerState){
 if(input.level!==2)throw new RangeError('Solo se puede bajar de nivel 2 a 1');validateRangerState(input,state);
 const {extraLanguages,expertiseSkill,fightingStyle,druidicCantripIds,levelHitPointRolls,level1PreparedIds,...rest}=input;void extraLanguages;void expertiseSkill;void fightingStyle;void druidicCantripIds;void levelHitPointRolls;
 const next:GuidedRangerInput={...rest,level:1,preparedIds:level1PreparedIds!};return {input:next,state:reconcileRangerEditedState(input,next,state)};
}
export function previewRangerLevelDown(input:GuidedRangerInput,state:RangerState){
 const next=lowerRangerToLevelOne(input,state),before=calculateRanger(input),after=calculateRanger(next.input);
 return {className:'Explorador' as const,fromLevel:2,toLevel:1,lost:[{title:'Explorador hábil',description:'Se retiran Pericia y los dos idiomas adicionales.'},{title:'Estilo de combate',description:'Se retira el estilo y, si corresponde, los trucos de Guerrero druídico.'},{title:'Conjuros preparados',description:'Se restaura la selección ordinaria anterior al ascenso.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'CA',description:`${before.armorClass} → ${after.armorClass}`},{title:'Dados de golpe',description:'2d10 → 1d10'}],preserved:['Origen, idiomas de origen, equipo, compañeros, maestrías, PG temporales, espacios de conjuro y usos de Enemigo predilecto.','Se conserva el daño sufrido dentro de los límites de los nuevos PG máximos; 0 PG se mantiene.'],snapshot:makeRangerSnapshot(next.input,next.state)};
}
