/** Paso 175: progresión reversible de Cazador 7–9. */
import {calculateRanger,makeRangerSnapshot,reconcileRangerEditedState,validateRangerState,type GuidedRangerInput,type RangerState} from './ranger';
import {appendLevelHitPointRoll,trimLevelHitPointRolls} from './level-hit-points';
import {previewRangerFourSixDown,defaultRangerNextPrepared,type RangerLevelFourSixChoice} from './ranger-level-four-six';
import {validateRangerStyle} from './ranger-styles';
import {validateHunterDefense,type HunterDefense} from './ranger-hunter';
import type {Skill} from './proficiencies';
export {defaultRangerNextPrepared};
export type RangerLevelSevenNineChoice=RangerLevelFourSixChoice & Readonly<{hunterDefense?:HunterDefense;additionalExpertise?:readonly Skill[]}>;
export function advanceRangerSevenNine(input:GuidedRangerInput,state:RangerState,choice:RangerLevelSevenNineChoice){
 if(input.level<6||input.level>=9)throw new RangeError('Solo ascensos a niveles 7–9');
 const level=(input.level+1) as 7|8|9;
 if(level!==7&&choice.hunterDefense!==undefined||level!==8&&choice.improvement!==undefined||level!==9&&choice.additionalExpertise!==undefined)throw new RangeError('Elección no disponible en este nivel');
 const cantrips=choice.druidicCantripIds??input.druidicCantripIds;validateRangerStyle(input.fightingStyle,cantrips);
 if(input.druidicCantripIds&&cantrips&&cantrips.filter(id=>!input.druidicCantripIds!.includes(id)).length>1)throw new RangeError('Solo puedes sustituir un truco al subir de nivel');
 const history=level===7?{level6PreparedIds:[...input.preparedIds],level6CantripIds:input.druidicCantripIds,hunterDefense:validateHunterDefense(choice.hunterDefense)}:level===8?{level7PreparedIds:[...input.preparedIds],level7CantripIds:input.druidicCantripIds,level8Improvement:choice.improvement}:{level8PreparedIds:[...input.preparedIds],level8CantripIds:input.druidicCantripIds,additionalExpertise:choice.additionalExpertise};
 const next:GuidedRangerInput={...input,...history,level,preparedIds:choice.preparedIds,druidicCantripIds:cantrips,levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,10,6,choice.hitDieRoll)};
 return {input:next,state:reconcileRangerEditedState(input,next,state)};
}
export function lowerRangerSevenNine(input:GuidedRangerInput,state:RangerState){
 if(input.level<7||input.level>9)throw new RangeError('Solo retrocesos desde niveles 7–9');validateRangerState(input,state);
 const {hunterDefense,level8Improvement,additionalExpertise,level6PreparedIds,level7PreparedIds,level8PreparedIds,level6CantripIds,level7CantripIds,level8CantripIds,...rest}=input;void additionalExpertise;
 const level=(input.level-1) as 6|7|8;
 const next:GuidedRangerInput={...rest,level,preparedIds:(level===6?level6PreparedIds:level===7?level7PreparedIds:level8PreparedIds)!,druidicCantripIds:level===6?level6CantripIds:level===7?level7CantripIds:level8CantripIds,levelHitPointRolls:trimLevelHitPointRolls(input.levelHitPointRolls,level),...(level>=7?{hunterDefense,level6PreparedIds,level6CantripIds}:{}),...(level>=8?{level8Improvement,level7PreparedIds,level7CantripIds}:{})};
 return {input:next,state:reconcileRangerEditedState(input,next,state)};
}
export function previewRangerSevenNineDown(input:GuidedRangerInput,state:RangerState){
 if(input.level<7)return previewRangerFourSixDown(input,state);
 const next=lowerRangerSevenNine(input,state),before=calculateRanger(input),after=calculateRanger(next.input);
 return {className:'Explorador' as const,fromLevel:input.level,toLevel:next.input.level,lost:input.level===9?[{title:'Pericia adicional',description:'Se retiran dos pericias, un uso máximo de Marca y los espacios de nivel 3.'}]:input.level===8?[{title:'Mejora o dote',description:'Se elimina la elección de nivel 8 y se conservan las anteriores.'}]:[{title:'Tácticas defensivas',description:'Se retira la opción defensiva y un espacio de nivel 2.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'Competencia',description:`+${before.proficiencyBonus} → +${after.proficiencyBonus}`},{title:'Preparados y trucos',description:'Se restaura la selección anterior.'},{title:'Espacios de nivel 2',description:`${state.spellSlotsLevel2Remaining??0}/${before.slotLevel2Maximum} → ${next.state.spellSlotsLevel2Remaining??0}/${after.slotLevel2Maximum}`},{title:'Espacios de nivel 3',description:`${state.spellSlotsLevel3Remaining??0}/${before.slotLevel3Maximum} → ${next.state.spellSlotsLevel3Remaining??0}/${after.slotLevel3Maximum}`},{title:'Marca del cazador',description:`${state.favoredEnemyRemaining}/${before.favoredEnemyMaximum} → ${next.state.favoredEnemyRemaining}/${after.favoredEnemyMaximum}`}],preserved:['Origen, Pericia inicial, idiomas, estilo, Presa, equipo, compañeros y maestrías.','Se conserva el daño sufrido y los gastos de los recursos compatibles.'],snapshot:makeRangerSnapshot(next.input,next.state)};
}
