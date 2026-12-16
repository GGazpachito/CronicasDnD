/** Paso 153: progresión reversible, sin efectos de combate implícitos. */
import {calculateBarbarian,validateBarbarianState,makeBarbarianSnapshot,type GuidedBarbarianInput,type BarbarianState,barbarianPrimalProficiencyOptions} from './barbarian';
import {appendLevelHitPointRoll,trimLevelHitPointRolls} from './level-hit-points';
import {BARBARIAN_SUBCLASS} from './barbarian-progression';
import type {Skill} from './proficiencies';
export function barbarianPrimalSkillOptions(input:GuidedBarbarianInput){return barbarianPrimalProficiencyOptions(input);}
function preserve(input:GuidedBarbarianInput,next:GuidedBarbarianInput,state:BarbarianState):BarbarianState{
 validateBarbarianState(input,state);const before=calculateBarbarian(input),after=calculateBarbarian(next);
 const hitPointsCurrent=state.hitPointsCurrent===0?0:Math.max(1,Math.min(after.maximumHitPoints,state.hitPointsCurrent+after.maximumHitPoints-before.maximumHitPoints));
 const out:BarbarianState={...state,hitPointsCurrent,spentHitDice:Math.min(next.level,state.spentHitDice),rageRemaining:Math.max(0,Math.min(after.rageMaximum,state.rageRemaining+after.rageMaximum-before.rageMaximum)),rageActive:state.rageActive&&hitPointsCurrent>0&&!after.heavyArmor};
 return validateBarbarianState(next,out);
}
export function advanceBarbarian(input:GuidedBarbarianInput,state:BarbarianState,choice:{hitDieRoll:number;primalSkill?:Skill}){
 if(input.level!==1&&input.level!==2)throw new RangeError('No hay otro nivel implementado');
 if(input.level===1&&choice.primalSkill!==undefined)throw new RangeError('Conocimiento primigenio requiere nivel 3');
 const next:GuidedBarbarianInput={...input,level:input.level===1?2:3,levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,12,7,choice.hitDieRoll),...(input.level===2?{subclass:BARBARIAN_SUBCLASS.id,primalSkill:choice.primalSkill}:{})};
 return {input:next,state:preserve(input,next,state)};
}
export function lowerBarbarian(input:GuidedBarbarianInput,state:BarbarianState){
 if(input.level===1)throw new RangeError('No puedes bajar de nivel 1');
 const {subclass,primalSkill,levelHitPointRolls,...previous}=input;void subclass;void primalSkill;
 const target=input.level===3?2:1;
 const next:GuidedBarbarianInput={...previous,level:target,...(target>1&&levelHitPointRolls?{levelHitPointRolls:trimLevelHitPointRolls(levelHitPointRolls,target)}:{})};
 return {input:next,state:preserve(input,next,state)};
}
export function previewBarbarianLevelDown(input:GuidedBarbarianInput,state:BarbarianState){
 const next=lowerBarbarian(input,state),before=calculateBarbarian(input),after=calculateBarbarian(next.input);
 return {className:'Bárbaro' as const,fromLevel:input.level,toLevel:next.input.level,lost:input.level===3?[{title:'Senda del Berserker',description:'Se retira Frenesí.'},{title:'Conocimiento primigenio',description:'Se retira la competencia adicional y el uso alternativo de Fuerza.'}]:[{title:'Sentido del peligro y Ataque temerario',description:'Se retiran ambos rasgos.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'Usos de Furia',description:`${state.rageRemaining}/${before.rageMaximum} → ${next.state.rageRemaining}/${after.rageMaximum}`}],preserved:['Origen, equipo, compañeros y perfil.','Daño sufrido, PG temporales y recursos dentro del nuevo límite.'],snapshot:makeBarbarianSnapshot(next.input,next.state)};
}
