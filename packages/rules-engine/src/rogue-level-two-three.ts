/** Progresión reversible del Pícaro, SRD 5.2.1 pp. 62–64. */
import {calculateRogue,reconcileRogueEditedState,makeRogueSnapshot,type GuidedRogueInput,type RogueState} from './rogue';
import {appendLevelHitPointRoll,trimLevelHitPointRolls} from './level-hit-points';
import type {FighterAbilityImprovement} from './progression';
import {ROGUE_IMPLEMENTED_MAX_LEVEL,ROGUE_SUBCLASS} from './rogue-progression';
export function advanceRogue(input:GuidedRogueInput,state:RogueState,choice:{hitDieRoll:number;improvement?:FighterAbilityImprovement}){
 if(input.level>=ROGUE_IMPLEMENTED_MAX_LEVEL)throw new RangeError('No hay otro nivel de Pícaro implementado');
 const level=(input.level+1) as GuidedRogueInput['level'];
 if(level!==4&&choice.improvement!==undefined)throw new RangeError('La mejora corresponde al nivel 4');
 const next:GuidedRogueInput={...input,level,...(level===4?{level4Improvement:choice.improvement}:{}),levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,8,5,choice.hitDieRoll),...(level===3?{subclass:ROGUE_SUBCLASS.id}:{})};
 return {input:next,state:reconcileRogueEditedState(input,next,state)};
}
export function lowerRogue(input:GuidedRogueInput,state:RogueState){
 if(input.level<=1)throw new RangeError('No puedes bajar del nivel 1');
 const {subclass,levelHitPointRolls,level4Improvement,...rest}=input;
 const level=(input.level-1) as GuidedRogueInput['level'];
 const rolls=trimLevelHitPointRolls(levelHitPointRolls,level);
 const next:GuidedRogueInput={...rest,level,...(level>=3?{subclass}:{}),...(level>=4?{level4Improvement}:{}),...(level>1&&rolls?{levelHitPointRolls:rolls}:{})};
 return {input:next,state:reconcileRogueEditedState(input,next,state)};
}
export function previewRogueLevelDown(input:GuidedRogueInput,state:RogueState){
 const next=lowerRogue(input,state),before=calculateRogue(input),after=calculateRogue(next.input);
 return {className:'Pícaro' as const,fromLevel:input.level,toLevel:next.input.level,lost:input.level===5?[{title:'Golpe astuto y Esquiva asombrosa',description:'Se retiran ambos rasgos; Ataque furtivo vuelve a 2d6 y competencia a +2.'}]:input.level===4?[{title:'Mejora o dote',description:'Se retira la elección de nivel 4 y se recalculan sus estadísticas.'}]:input.level===3?[{title:'Ladrón y Puntería firme',description:'Se retiran Manos rápidas, Trabajo en las alturas y Puntería firme; Ataque furtivo vuelve a 1d6.'}]:[{title:'Acción astuta',description:'Se retira el acceso a Correr, Destrabarse o Esconderse como acción adicional.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'Dados de golpe disponibles',description:`${input.level-state.spentHitDice} → ${next.input.level-next.state.spentHitDice}`}],preserved:['Origen, Pericia, idiomas, maestrías, equipo, compañeros y PG temporales.','Se conserva el daño sufrido dentro de los límites de los nuevos PG máximos; 0 PG se mantiene.'],snapshot:makeRogueSnapshot(next.input,next.state)};
}
