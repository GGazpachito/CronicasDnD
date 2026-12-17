/** Paso 174: niveles 4–6, transiciones de un nivel y reversibilidad. */
import {calculateRanger,makeRangerSnapshot,reconcileRangerEditedState,validateRangerState,rangerPreparableIds,type GuidedRangerInput,type RangerState} from './ranger';
import {appendLevelHitPointRoll,trimLevelHitPointRolls} from './level-hit-points';
import {rangerProgression} from './ranger-progression';
import {previewRangerProgressionDown} from './ranger-level-three';
import {validateRangerStyle} from './ranger-styles';
import type {FighterAbilityImprovement} from './progression';
export type RangerLevelFourSixChoice=Readonly<{hitDieRoll:number;improvement?:FighterAbilityImprovement;preparedIds:readonly string[];druidicCantripIds?:readonly string[]}>;
export function defaultRangerNextPrepared(input:GuidedRangerInput){const target=input.level+1,ids=[...input.preparedIds];for(const id of rangerPreparableIds(target))if(ids.length<rangerProgression(target).prepared&&!ids.includes(id))ids.push(id);return ids;}
export function advanceRangerFourSix(input:GuidedRangerInput,state:RangerState,choice:RangerLevelFourSixChoice){
 if(input.level<3||input.level>=6)throw new RangeError('Solo ascensos a niveles 4–6');
 const level=(input.level+1) as 4|5|6;
 if(level!==4&&choice.improvement!==undefined)throw new RangeError('Mejora disponible en nivel 4');
 const cantrips=choice.druidicCantripIds??input.druidicCantripIds;
 validateRangerStyle(input.fightingStyle,cantrips);
 if(input.druidicCantripIds&&cantrips&&cantrips.filter(id=>!input.druidicCantripIds!.includes(id)).length>1)throw new RangeError('Solo puedes sustituir un truco al subir de nivel');
 const history={...(level===4?{level3PreparedIds:[...input.preparedIds],level3CantripIds:input.druidicCantripIds,level4Improvement:choice.improvement}:level===5?{level4PreparedIds:[...input.preparedIds],level4CantripIds:input.druidicCantripIds}:{level5PreparedIds:[...input.preparedIds],level5CantripIds:input.druidicCantripIds})};
 const next:GuidedRangerInput={...input,...history,level,preparedIds:choice.preparedIds,druidicCantripIds:cantrips,levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,10,6,choice.hitDieRoll)};
 return {input:next,state:reconcileRangerEditedState(input,next,state)};
}
export function lowerRangerFourSix(input:GuidedRangerInput,state:RangerState){
 if(input.level<4||input.level>6)throw new RangeError('Solo retrocesos desde niveles 4–6');validateRangerState(input,state);
 const {level4Improvement,level3PreparedIds,level4PreparedIds,level5PreparedIds,level3CantripIds,level4CantripIds,level5CantripIds,...rest}=input;
 const level=(input.level-1) as 3|4|5;
 const next:GuidedRangerInput={...rest,level,preparedIds:(level===3?level3PreparedIds:level===4?level4PreparedIds:level5PreparedIds)!,druidicCantripIds:level===3?level3CantripIds:level===4?level4CantripIds:level5CantripIds,levelHitPointRolls:trimLevelHitPointRolls(input.levelHitPointRolls,level),...(level>=4?{level4Improvement,level3PreparedIds,level3CantripIds}:{}),...(level>=5?{level4PreparedIds,level4CantripIds}:{})};
 return {input:next,state:reconcileRangerEditedState(input,next,state)};
}
export function previewRangerFourSixDown(input:GuidedRangerInput,state:RangerState){
 if(input.level<4)return previewRangerProgressionDown(input,state);
 const next=lowerRangerFourSix(input,state),before=calculateRanger(input),after=calculateRanger(next.input);
 return {className:'Explorador' as const,fromLevel:input.level,toLevel:next.input.level,lost:input.level===6?[{title:'Errante',description:'Se retiran la velocidad adicional, escalada y natación.'}]:input.level===5?[{title:'Ataque adicional',description:'Un ataque por acción Atacar. Se retiran los espacios de nivel 2 y un uso máximo de Enemigo predilecto.'}]:[{title:'Mejora o dote',description:'Se elimina la elección de nivel 4 y sus efectos.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'Preparados',description:'Se restaura la selección anterior, incluidos los trucos de Guerrero druídico.'},{title:'Espacios de nivel 1',description:`${state.spellSlotsRemaining}/${before.slotMaximum} → ${next.state.spellSlotsRemaining}/${after.slotMaximum}`},{title:'Espacios de nivel 2',description:`${state.spellSlotsLevel2Remaining??0}/${before.slotLevel2Maximum} → ${next.state.spellSlotsLevel2Remaining??0}/${after.slotLevel2Maximum}`},{title:'Marca del cazador',description:`${state.favoredEnemyRemaining}/${before.favoredEnemyMaximum} → ${next.state.favoredEnemyRemaining}/${after.favoredEnemyMaximum}`},{title:'Velocidad',description:`${before.speedFeet} → ${after.speedFeet} pies`}],preserved:['Origen, Pericia, idiomas, Cazador, estilo inicial, equipo, compañeros y maestrías.','PG temporales y daño sufrido dentro de los límites del nivel; se conservan los gastos de los recursos compatibles.'],snapshot:makeRangerSnapshot(next.input,next.state)};
}
