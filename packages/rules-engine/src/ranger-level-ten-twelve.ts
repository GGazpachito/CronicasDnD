/** Paso 176. Incansable, Presa superior y tercera mejora; niveles 10–12. */
import {calculateRanger,makeRangerSnapshot,reconcileRangerEditedState,validateRangerState,type GuidedRangerInput,type RangerState} from './ranger';
import {appendLevelHitPointRoll,trimLevelHitPointRolls} from './level-hit-points';
import {previewRangerSevenNineDown} from './ranger-level-seven-nine';
import type {RangerLevelFourSixChoice} from './ranger-level-four-six';
import {validateRangerStyle} from './ranger-styles';
import {rollDie} from './dice';
export type RangerLevelTenTwelveChoice=RangerLevelFourSixChoice;

export function advanceRangerTenTwelve(input:GuidedRangerInput,state:RangerState,choice:RangerLevelTenTwelveChoice){
 if(input.level<9||input.level>=12)throw new RangeError('Solo ascensos a niveles 10–12');
 const level=(input.level+1) as 10|11|12;
 if(level!==12&&choice.improvement!==undefined)throw new RangeError('Mejora disponible en nivel 12');
 const cantrips=choice.druidicCantripIds??input.druidicCantripIds;
 validateRangerStyle(input.fightingStyle,cantrips);
 if(input.druidicCantripIds&&cantrips&&cantrips.filter(id=>!input.druidicCantripIds!.includes(id)).length>1)throw new RangeError('Solo puedes sustituir un truco al subir de nivel');
 const history=level===10?{level9PreparedIds:[...input.preparedIds],level9CantripIds:input.druidicCantripIds}:level===11?{level10PreparedIds:[...input.preparedIds],level10CantripIds:input.druidicCantripIds}:{level11PreparedIds:[...input.preparedIds],level11CantripIds:input.druidicCantripIds,level12Improvement:choice.improvement};
 const next:GuidedRangerInput={...input,...history,level,preparedIds:choice.preparedIds,druidicCantripIds:cantrips,levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,10,6,choice.hitDieRoll)};
 return {input:next,state:reconcileRangerEditedState(input,next,state)};
}

export function lowerRangerTenTwelve(input:GuidedRangerInput,state:RangerState){
 if(input.level<10||input.level>12)throw new RangeError('Solo retrocesos desde niveles 10–12');
 validateRangerState(input,state);
 const {level12Improvement,level9PreparedIds,level9CantripIds,level10PreparedIds,level10CantripIds,level11PreparedIds,level11CantripIds,...rest}=input;
 void level12Improvement;
 const level=(input.level-1) as 9|10|11;
 const next:GuidedRangerInput={...rest,level,preparedIds:(level===9?level9PreparedIds:level===10?level10PreparedIds:level11PreparedIds)!,druidicCantripIds:level===9?level9CantripIds:level===10?level10CantripIds:level11CantripIds,levelHitPointRolls:trimLevelHitPointRolls(input.levelHitPointRolls,level),...(level>=10?{level9PreparedIds,level9CantripIds}:{}),...(level>=11?{level10PreparedIds,level10CantripIds}:{})};
 return {input:next,state:reconcileRangerEditedState(input,next,state)};
}

export function previewRangerTenTwelveDown(input:GuidedRangerInput,state:RangerState){
 if(input.level<10)return previewRangerSevenNineDown(input,state);
 const next=lowerRangerTenTwelve(input,state),before=calculateRanger(input),after=calculateRanger(next.input);
 return {className:'Explorador' as const,fromLevel:input.level,toLevel:next.input.level,
 lost:input.level===12?[{title:'Mejora o dote',description:'Se retira exclusivamente la elección de nivel 12 y sus efectos.'}]:input.level===11?[{title:'Presa superior del cazador',description:'Se retira el daño adicional al segundo objetivo y un espacio de conjuro de nivel 3.'}]:[{title:'Incansable',description:'Se retiran sus usos y la reducción de Agotamiento durante el descanso corto. Los PG temporales y el Agotamiento registrados permanecen.'}],
 changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'CD de conjuros',description:`${before.spellSaveDC} → ${after.spellSaveDC}`},{title:'Preparados y trucos',description:'Se restaura la selección anterior.'},{title:'Espacios de nivel 3',description:`${state.spellSlotsLevel3Remaining??0}/${before.slotLevel3Maximum} → ${next.state.spellSlotsLevel3Remaining??0}/${after.slotLevel3Maximum}`},{title:'Incansable',description:`${state.tirelessRemaining??0}/${before.tirelessMaximum} → ${next.state.tirelessRemaining??0}/${after.tirelessMaximum}`}],
 preserved:['Origen, Pericias, idiomas, estilo, Presa, Tácticas defensivas, equipo, compañeros y maestrías.','PG temporales, Agotamiento y daño sufrido dentro de los límites; gastos de los recursos compatibles.'],
 snapshot:makeRangerSnapshot(next.input,next.state)};
}

/** Acción explícita: consume un uso, sin curar PG ni acumular PG temporales. */
export function activateRangerTireless(input:GuidedRangerInput,state:RangerState,draw:(sides:number)=>number=rollDie){
 validateRangerState(input,state);
 const sheet=calculateRanger(input);
 if(!sheet.tirelessMaximum||!state.tirelessRemaining)throw new RangeError('No quedan usos de Incansable');
 if(state.hitPointsCurrent===0||state.exhaustion===6)throw new RangeError('No puedes realizar la acción de Magia');
 const die=draw(8);
 if(!Number.isInteger(die)||die<1||die>8)throw new RangeError('Resultado de d8 inválido');
 const bonus=sheet.abilityModifiers.wisdom,total=Math.max(1,die+bonus);
 const next=validateRangerState(input,{...state,tirelessRemaining:state.tirelessRemaining-1,temporaryHitPoints:Math.max(state.temporaryHitPoints,total)});
 return {state:next,die,bonus,total};
}

/** Registro manual; las penalizaciones situacionales y la muerte se adjudican en mesa. */
export function adjustRangerExhaustion(input:GuidedRangerInput,state:RangerState,delta:-1|1){
 validateRangerState(input,state);
 if(delta!==-1&&delta!==1)throw new RangeError('Variación de Agotamiento inválida');
 return validateRangerState(input,{...state,exhaustion:(state.exhaustion??0)+delta});
}
