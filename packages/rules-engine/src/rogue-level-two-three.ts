/** Progresión reversible del Pícaro, SRD 5.2.1 pp. 62 y 64. */
import {calculateRogue,reconcileRogueEditedState,makeRogueSnapshot,type GuidedRogueInput,type RogueState} from './rogue';
import {appendLevelHitPointRoll,trimLevelHitPointRolls} from './level-hit-points';
import {ROGUE_IMPLEMENTED_MAX_LEVEL,ROGUE_SUBCLASS} from './rogue-progression';
export function advanceRogue(input:GuidedRogueInput,state:RogueState,choice:{hitDieRoll:number}){
 if(input.level>=ROGUE_IMPLEMENTED_MAX_LEVEL)throw new RangeError('No hay otro nivel de Pícaro implementado');
 const level=(input.level+1) as GuidedRogueInput['level'];
 const next:GuidedRogueInput={...input,level,levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,8,5,choice.hitDieRoll),...(level===3?{subclass:ROGUE_SUBCLASS.id}:{})};
 return {input:next,state:reconcileRogueEditedState(input,next,state)};
}
export function lowerRogue(input:GuidedRogueInput,state:RogueState){
 if(input.level<=1)throw new RangeError('No puedes bajar del nivel 1');
 const {subclass,levelHitPointRolls,...rest}=input;void subclass;
 const level=(input.level-1) as GuidedRogueInput['level'];
 const rolls=trimLevelHitPointRolls(levelHitPointRolls,level);
 const next:GuidedRogueInput={...rest,level,...(level>1&&rolls?{levelHitPointRolls:rolls}:{})};
 return {input:next,state:reconcileRogueEditedState(input,next,state)};
}
export function previewRogueLevelDown(input:GuidedRogueInput,state:RogueState){
 const next=lowerRogue(input,state),before=calculateRogue(input),after=calculateRogue(next.input);
 return {className:'Pícaro' as const,fromLevel:input.level,toLevel:next.input.level,lost:input.level===3?[{title:'Ladrón y Puntería firme',description:'Se retiran Manos rápidas, Trabajo en las alturas y Puntería firme; Ataque furtivo vuelve a 1d6.'}]:[{title:'Acción astuta',description:'Se retira el acceso a Correr, Destrabarse o Esconderse como acción adicional.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'Dados de golpe disponibles',description:`${input.level-state.spentHitDice} → ${next.input.level-next.state.spentHitDice}`}],preserved:['Origen, Pericia, idiomas, maestrías, equipo, compañeros y PG temporales.','Se conserva el daño sufrido dentro de los límites de los nuevos PG máximos; 0 PG se mantiene.'],snapshot:makeRogueSnapshot(next.input,next.state)};
}
