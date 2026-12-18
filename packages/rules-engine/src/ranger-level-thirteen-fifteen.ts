/** Paso 177: niveles 13–15 del Explorador. */
import {calculateRanger,makeRangerSnapshot,reconcileRangerEditedState,validateRangerState,type GuidedRangerInput,type RangerState} from './ranger';
import {appendLevelHitPointRoll,trimLevelHitPointRolls} from './level-hit-points';
import {previewRangerTenTwelveDown} from './ranger-level-ten-twelve';
import {validateRangerStyle} from './ranger-styles';
export type RangerLevelThirteenFifteenChoice=Readonly<{hitDieRoll:number;preparedIds:readonly string[];druidicCantripIds?:readonly string[]}>;

export function advanceRangerThirteenFifteen(input:GuidedRangerInput,state:RangerState,choice:RangerLevelThirteenFifteenChoice){
 if(input.level<12||input.level>=15)throw new RangeError('Solo ascensos a niveles 13–15');
 const level=(input.level+1) as 13|14|15,cantrips=choice.druidicCantripIds??input.druidicCantripIds;
 validateRangerStyle(input.fightingStyle,cantrips);
 if(input.druidicCantripIds&&cantrips&&cantrips.filter(id=>!input.druidicCantripIds!.includes(id)).length>1)throw new RangeError('Solo puedes sustituir un truco al subir de nivel');
 const history=level===13?{level12PreparedIds:[...input.preparedIds],level12CantripIds:input.druidicCantripIds}:level===14?{level13PreparedIds:[...input.preparedIds],level13CantripIds:input.druidicCantripIds}:{level14PreparedIds:[...input.preparedIds],level14CantripIds:input.druidicCantripIds};
 const next:GuidedRangerInput={...input,...history,level,preparedIds:choice.preparedIds,druidicCantripIds:cantrips,levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,10,6,choice.hitDieRoll)};
 return {input:next,state:reconcileRangerEditedState(input,next,state)};
}

export function lowerRangerThirteenFifteen(input:GuidedRangerInput,state:RangerState){
 if(input.level<13||input.level>15)throw new RangeError('Solo retrocesos desde niveles 13–15');
 validateRangerState(input,state);
 const {level12PreparedIds,level12CantripIds,level13PreparedIds,level13CantripIds,level14PreparedIds,level14CantripIds,...rest}=input;
 const level=(input.level-1) as 12|13|14;
 const next:GuidedRangerInput={...rest,level,preparedIds:(level===12?level12PreparedIds:level===13?level13PreparedIds:level14PreparedIds)!,druidicCantripIds:level===12?level12CantripIds:level===13?level13CantripIds:level14CantripIds,levelHitPointRolls:trimLevelHitPointRolls(input.levelHitPointRolls,level),...(level>=13?{level12PreparedIds,level12CantripIds}:{}),...(level>=14?{level13PreparedIds,level13CantripIds}:{})};
 return {input:next,state:reconcileRangerEditedState(input,next,state)};
}

export function previewRangerThirteenFifteenDown(input:GuidedRangerInput,state:RangerState){
 if(input.level<13)return previewRangerTenTwelveDown(input,state);
 const next=lowerRangerThirteenFifteen(input,state),before=calculateRanger(input),after=calculateRanger(next.input);
 return {className:'Explorador' as const,fromLevel:input.level,toLevel:next.input.level,
 lost:input.level===15?[{title:'Defensa superior del cazador',description:'Se retira la reacción defensiva y un espacio de conjuro de nivel 4.'}]:input.level===14?[{title:'Velo de la naturaleza',description:'Se retira el rasgo y su contador de usos.'}]:[{title:'Cazador implacable',description:'Se retira la protección especial de concentración en Marca del cazador, el nivel 4 de magia y un uso máximo de Marca.'}],
 changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'Competencia',description:`+${before.proficiencyBonus} → +${after.proficiencyBonus}`},{title:'Preparados y trucos',description:'Se restaura la selección anterior.'},{title:'Espacios de nivel 4',description:`${state.spellSlotsLevel4Remaining??0}/${before.slotLevel4Maximum} → ${next.state.spellSlotsLevel4Remaining??0}/${after.slotLevel4Maximum}`},{title:'Marca del cazador',description:`${state.favoredEnemyRemaining}/${before.favoredEnemyMaximum} → ${next.state.favoredEnemyRemaining}/${after.favoredEnemyMaximum}`},{title:'Velo de la naturaleza',description:`${state.naturesVeilRemaining??0}/${before.naturesVeilMaximum} → ${next.state.naturesVeilRemaining??0}/${after.naturesVeilMaximum}`}],
 preserved:['Origen, Pericias, idiomas, estilo, Presa, Tácticas defensivas, Incansable, Presa superior, dotes, equipo, compañeros y maestrías.','PG temporales, Agotamiento y daño sufrido dentro de los límites; gastos de los recursos compatibles.'],
 snapshot:makeRangerSnapshot(next.input,next.state)};
}

/** Acción adicional explícita; la condición y duración se declaran en mesa. */
export function activateRangerNaturesVeil(input:GuidedRangerInput,state:RangerState){
 validateRangerState(input,state);
 if(input.level<14||!state.naturesVeilRemaining)throw new RangeError('No quedan usos de Velo de la naturaleza');
 if(state.hitPointsCurrent===0||state.exhaustion===6)throw new RangeError('No puedes realizar la acción adicional');
 return validateRangerState(input,{...state,naturesVeilRemaining:state.naturesVeilRemaining-1});
}
