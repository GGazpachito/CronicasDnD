import {calculateCleric,validateClericState,reconcileClericEditedState,makeClericSnapshot,type GuidedClericInput,type ClericState} from './cleric';
import {appendLevelHitPointRoll,trimLevelHitPointRolls} from './level-hit-points';
import {CLERIC_SUBCLASS,clericProgression,type ClericLevel} from './cleric-progression';
import {clericOrdinarySpellIds} from './cleric-spells';
export type ClericLevelChoice=Readonly<{hitDieRoll:number;preparedIds:readonly string[];cantripIds:readonly string[]}>;
export function defaultClericNextPrepared(input:GuidedClericInput){
 const target=input.level+1,progress=clericProgression(target),allowed=clericOrdinarySpellIds(target),ids=input.preparedIds.filter(id=>allowed.includes(id));
 for(const id of allowed)if(ids.length<progress.prepared&&!ids.includes(id))ids.push(id);
 return ids;
}
export function advanceClericLevel(input:GuidedClericInput,state:ClericState,choice:ClericLevelChoice){
 validateClericState(input,state);
 if(input.level!==1&&input.level!==2)throw new RangeError('No hay otro nivel implementado');
 const target=(input.level+1) as ClericLevel;
 if(!Array.isArray(choice.cantripIds)||choice.cantripIds.length!==input.cantripIds.length||choice.cantripIds.filter(id=>!input.cantripIds.includes(id)).length>1)throw new RangeError('Al subir puedes sustituir hasta un truco, conservando el número de trucos.');
 const next:GuidedClericInput={...input,level:target,...(target===2?{level1PreparedIds:[...input.preparedIds],level1CantripIds:[...input.cantripIds]}:{subclass:CLERIC_SUBCLASS.id,level2PreparedIds:[...input.preparedIds],level2CantripIds:[...input.cantripIds]}),preparedIds:[...choice.preparedIds],cantripIds:[...choice.cantripIds],levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,8,5,choice.hitDieRoll)};
 return {input:next,state:reconcileClericEditedState(input,next,state)};
}
export function lowerClericLevel(input:GuidedClericInput,state:ClericState){
 validateClericState(input,state);
 if(input.level===1)throw new RangeError('Ya estás en el nivel 1');
 const {subclass,level2PreparedIds,level2CantripIds,level1PreparedIds,level1CantripIds,levelHitPointRolls,...rest}=input;void subclass;
 const next:GuidedClericInput=input.level===3?{...rest,level:2,level1PreparedIds,level1CantripIds,preparedIds:[...level2PreparedIds!],cantripIds:[...level2CantripIds!],levelHitPointRolls:trimLevelHitPointRolls(levelHitPointRolls,2)}:{...rest,level:1,preparedIds:[...level1PreparedIds!],cantripIds:[...level1CantripIds!]};
 return {input:next,state:reconcileClericEditedState(input,next,state)};
}
export function previewClericLevelDown(input:GuidedClericInput,state:ClericState){
 const next=lowerClericLevel(input,state),before=calculateCleric(input),after=calculateCleric(next.input);
 return {className:'Clérigo' as const,fromLevel:input.level,toLevel:next.input.level,lost:input.level===3?[{title:'Dominio de la Vida',description:'Se retiran los preparados automáticos, Discípulo de la Vida y Preservar vida.'},{title:'Magia',description:'Se pierden los espacios y conjuros de nivel 2.'}]:[{title:'Canalizar divinidad',description:'Se retiran los dos usos y las opciones Chispa divina y Expulsar muertos vivientes.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'Dados de golpe',description:`${input.level}d8 → ${next.input.level}d8`},{title:'Espacios de nivel 1',description:`${state.spellSlotsRemaining}/${before.slotMaximum} → ${next.state.spellSlotsRemaining}/${after.slotMaximum}`},{title:'Conjuros y trucos',description:'Se restaura la selección del nivel anterior.'}],preserved:['Origen, Orden divina, equipo, compañeros, Agotamiento y PG temporales.','Se conserva el daño sufrido dentro de los límites de los nuevos PG máximos; 0 PG se mantiene. Los gastos se conservan hasta los nuevos máximos.'],snapshot:makeClericSnapshot(next.input,next.state)};
}
