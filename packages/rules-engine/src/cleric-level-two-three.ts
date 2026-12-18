/** Progresión adyacente de Clérigo (pasos 182–184; se conserva el módulo de importación). */
import {calculateCleric,validateClericState,reconcileClericEditedState,makeClericSnapshot,type GuidedClericInput,type ClericState} from './cleric';
import {appendLevelHitPointRoll,trimLevelHitPointRolls} from './level-hit-points';
import {CLERIC_SUBCLASS,CLERIC_IMPLEMENTED_MAX_LEVEL,clericProgression,type ClericLevel,type ClericBlessedStrike} from './cleric-progression';
import {CLERIC_CANTRIP_IDS,clericOrdinarySpellIds} from './cleric-spells';
import type {FighterAbilityImprovement} from './progression';
export type ClericLevelChoice=Readonly<{hitDieRoll:number;preparedIds:readonly string[];cantripIds:readonly string[];improvement?:FighterAbilityImprovement;blessedStrike?:ClericBlessedStrike}>;
export function defaultClericNextPrepared(input:GuidedClericInput){
 const target=input.level+1,progress=clericProgression(target),allowed=clericOrdinarySpellIds(target),ids=input.preparedIds.filter(id=>allowed.includes(id));
 for(const id of allowed)if(ids.length<progress.prepared&&!ids.includes(id))ids.push(id);
 return ids;
}
export function defaultClericNextCantrips(input:GuidedClericInput){
 const ids=[...input.cantripIds];
 if(input.level===3){const extra=CLERIC_CANTRIP_IDS.find(id=>!ids.includes(id));if(extra)ids.push(extra);}
 return ids;
}
export function advanceClericLevel(input:GuidedClericInput,state:ClericState,choice:ClericLevelChoice){
 validateClericState(input,state);
 if(input.level>=CLERIC_IMPLEMENTED_MAX_LEVEL)throw new RangeError('No hay otro nivel implementado');
 const target=(input.level+1) as ClericLevel,extra=target===4?1:0;
 // La elección de +1 truco puede coincidir con una sustitución; el máximo absoluto
 // de la lista protege incluso un personaje con cantidades flexibles anteriores.
 const expected=Math.min(CLERIC_CANTRIP_IDS.length,input.cantripIds.length+extra);
 if(!Array.isArray(choice.cantripIds)||choice.cantripIds.length!==expected||input.cantripIds.filter(id=>!choice.cantripIds.includes(id)).length>1)throw new RangeError('Al subir puedes sustituir hasta un truco'+(extra?' y añadir uno nuevo.':', conservando el número de trucos.'));
 if(target!==4&&target!==8&&choice.improvement!==undefined)throw new RangeError('Mejora disponible en nivel 4 u 8');
 if(target!==7&&choice.blessedStrike!==undefined)throw new RangeError('Golpes benditos se elige al alcanzar el nivel 7');
 const history=target===2?{level1PreparedIds:[...input.preparedIds],level1CantripIds:[...input.cantripIds]}:target===3?{subclass:CLERIC_SUBCLASS.id,level2PreparedIds:[...input.preparedIds],level2CantripIds:[...input.cantripIds]}:target===4?{level4Improvement:choice.improvement,level3PreparedIds:[...input.preparedIds],level3CantripIds:[...input.cantripIds]}:target===5?{level4PreparedIds:[...input.preparedIds],level4CantripIds:[...input.cantripIds]}:target===6?{level5PreparedIds:[...input.preparedIds],level5CantripIds:[...input.cantripIds]}:target===7?{blessedStrike:choice.blessedStrike,level6PreparedIds:[...input.preparedIds],level6CantripIds:[...input.cantripIds]}:target===8?{level8Improvement:choice.improvement,level7PreparedIds:[...input.preparedIds],level7CantripIds:[...input.cantripIds]}:{level8PreparedIds:[...input.preparedIds],level8CantripIds:[...input.cantripIds]};
 const next:GuidedClericInput={...input,...history,level:target,preparedIds:[...choice.preparedIds],cantripIds:[...choice.cantripIds],levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,8,5,choice.hitDieRoll)};
 return {input:next,state:reconcileClericEditedState(input,next,state)};
}
export function lowerClericLevel(input:GuidedClericInput,state:ClericState){
 validateClericState(input,state);
 if(input.level===1)throw new RangeError('Ya estás en el nivel 1');
 const {subclass,level4Improvement,blessedStrike,level8Improvement,level8PreparedIds,level8CantripIds,level7PreparedIds,level7CantripIds,level6PreparedIds,level6CantripIds,level5PreparedIds,level5CantripIds,level4PreparedIds,level4CantripIds,level3PreparedIds,level3CantripIds,level2PreparedIds,level2CantripIds,level1PreparedIds,level1CantripIds,levelHitPointRolls,...rest}=input;
 const level=(input.level-1) as ClericLevel;
 const prepared=[level1PreparedIds,level2PreparedIds,level3PreparedIds,level4PreparedIds,level5PreparedIds,level6PreparedIds,level7PreparedIds,level8PreparedIds][level-1]!,cantrips=[level1CantripIds,level2CantripIds,level3CantripIds,level4CantripIds,level5CantripIds,level6CantripIds,level7CantripIds,level8CantripIds][level-1]!;
 const next:GuidedClericInput={...rest,level,preparedIds:[...prepared],cantripIds:[...cantrips],...(level>=2?{level1PreparedIds,level1CantripIds,levelHitPointRolls:trimLevelHitPointRolls(levelHitPointRolls,level)}:{}),...(level>=3?{subclass,level2PreparedIds,level2CantripIds}:{}),...(level>=4?{level4Improvement,level3PreparedIds,level3CantripIds}:{}),...(level>=5?{level4PreparedIds,level4CantripIds}:{}),...(level>=6?{level5PreparedIds,level5CantripIds}:{}),...(level>=7?{blessedStrike,level6PreparedIds,level6CantripIds}:{}),...(level>=8?{level8Improvement,level7PreparedIds,level7CantripIds}:{})};
 return {input:next,state:reconcileClericEditedState(input,next,state)};
}
export function previewClericLevelDown(input:GuidedClericInput,state:ClericState){
 const next=lowerClericLevel(input,state),before=calculateCleric(input),after=calculateCleric(next.input);
 const lost=input.level===9?[{title:'Conjuros de nivel 5',description:'Se retiran los espacios de nivel 5, los dos nuevos preparados de dominio y el incremento de competencia.'}]:input.level===8?[{title:'Segunda mejora o dote',description:'Se retira la elección de nivel 8 y un espacio de nivel 4.'}]:input.level===7?[{title:'Golpes benditos',description:'Se retira la opción de Golpes benditos, Chispa divina vuelve a 1d8 y se retiran los espacios de nivel 4 y los preparados de dominio correspondientes.'}]:input.level===6?[{title:'Sanador bendito',description:'Se retira la autocuración y el tercer uso de Canalizar divinidad.'}]:input.level===5?[{title:'Abrasar muertos vivientes',description:'Se retiran el daño opcional, los espacios de nivel 3, los dos nuevos conjuros de dominio y el incremento de competencia.'}]:input.level===4?[{title:'Mejora o dote',description:'Se retira la elección de nivel 4 y el truco adicional.'}]:input.level===3?[{title:'Dominio de la Vida',description:'Se retiran los preparados automáticos, Discípulo de la Vida y Preservar vida.'},{title:'Magia',description:'Se pierden los espacios y conjuros de nivel 2.'}]:[{title:'Canalizar divinidad',description:'Se retiran los dos usos y las opciones Chispa divina y Expulsar muertos vivientes.'}];
 return {className:'Clérigo' as const,fromLevel:input.level,toLevel:next.input.level,lost,changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'Dados de golpe',description:`${input.level}d8 → ${next.input.level}d8`},{title:'Competencia',description:`+${before.proficiencyBonus} → +${after.proficiencyBonus}`},{title:'Espacios de nivel 1',description:`${state.spellSlotsRemaining}/${before.slotMaximum} → ${next.state.spellSlotsRemaining}/${after.slotMaximum}`},{title:'Espacios de nivel 2',description:`${state.spellSlotsLevel2Remaining??0}/${before.slotLevel2Maximum} → ${next.state.spellSlotsLevel2Remaining??0}/${after.slotLevel2Maximum}`},{title:'Espacios de nivel 3',description:`${state.spellSlotsLevel3Remaining??0}/${before.slotLevel3Maximum} → ${next.state.spellSlotsLevel3Remaining??0}/${after.slotLevel3Maximum}`},{title:'Espacios de nivel 4',description:`${state.spellSlotsLevel4Remaining??0}/${before.slotLevel4Maximum} → ${next.state.spellSlotsLevel4Remaining??0}/${after.slotLevel4Maximum}`},{title:'Espacios de nivel 5',description:`${state.spellSlotsLevel5Remaining??0}/${before.slotLevel5Maximum} → ${next.state.spellSlotsLevel5Remaining??0}/${after.slotLevel5Maximum}`},{title:'Canalizar divinidad',description:`${state.channelDivinityRemaining??0}/${before.channelDivinityMaximum} → ${next.state.channelDivinityRemaining??0}/${after.channelDivinityMaximum}`},{title:'Conjuros y trucos',description:'Se restaura la selección del nivel anterior.'}],preserved:['Origen, Orden divina, equipo, compañeros, Agotamiento y PG temporales.','Se conserva el daño sufrido dentro de los límites de los nuevos PG máximos; 0 PG se mantiene. Los gastos se conservan hasta los nuevos máximos.'],snapshot:makeClericSnapshot(next.input,next.state)};
}
