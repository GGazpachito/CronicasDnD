/** Pasos 153–157: progresión reversible de niveles 1–14, sin efectos de combate implícitos. */
import {calculateBarbarian,validateBarbarianState,makeBarbarianSnapshot,resetRelentlessRage,withoutRelentlessPending,withoutIntimidatingPresenceUsed,type GuidedBarbarianInput,type BarbarianState,barbarianPrimalProficiencyOptions} from './barbarian';
import {appendLevelHitPointRoll,trimLevelHitPointRolls} from './level-hit-points';
import {BARBARIAN_SUBCLASS,BARBARIAN_IMPLEMENTED_MAX_LEVEL} from './barbarian-progression';
import type {Skill} from './proficiencies';
import type {WeaponId} from './martial';
import type {FighterAbilityImprovement} from './progression';
import {ALTERNATIVE_FEATS} from './feats';
export function barbarianPrimalSkillOptions(input:GuidedBarbarianInput){return barbarianPrimalProficiencyOptions(input);}
function preserve(input:GuidedBarbarianInput,next:GuidedBarbarianInput,state:BarbarianState):BarbarianState{
 validateBarbarianState(input,state);const before=calculateBarbarian(input),after=calculateBarbarian(next);
 const hitPointsCurrent=state.hitPointsCurrent===0?0:Math.max(1,Math.min(after.maximumHitPoints,state.hitPointsCurrent+after.maximumHitPoints-before.maximumHitPoints));
 const out:BarbarianState={...(next.level<14?withoutIntimidatingPresenceUsed(next.level<11?resetRelentlessRage(state):withoutRelentlessPending(state)):withoutRelentlessPending(state)),hitPointsCurrent,spentHitDice:Math.min(next.level,state.spentHitDice),rageRemaining:Math.max(0,Math.min(after.rageMaximum,state.rageRemaining+after.rageMaximum-before.rageMaximum)),rageActive:state.rageActive&&hitPointsCurrent>0&&!after.heavyArmor};
 return validateBarbarianState(next,out);
}
export function advanceBarbarian(input:GuidedBarbarianInput,state:BarbarianState,choice:{hitDieRoll:number;primalSkill?:Skill;improvement?:FighterAbilityImprovement;mastery?:WeaponId}){
 if(input.level>=BARBARIAN_IMPLEMENTED_MAX_LEVEL)throw new RangeError('No hay otro nivel implementado');
 if(input.level!==2&&choice.primalSkill!==undefined)throw new RangeError('Conocimiento primigenio requiere nivel 3');
 if(input.level!==3&&input.level!==9&&choice.mastery!==undefined)throw new RangeError('Maestría adicional requiere nivel 4 o 10');
 if(input.level===9&&!choice.mastery)throw new RangeError('Elige una cuarta maestría');
 if(input.level!==3&&input.level!==7&&input.level!==11&&choice.improvement!==undefined)throw new RangeError('Dote requiere nivel 4, 8 o 12');
 if(input.level===11&&!choice.improvement)throw new RangeError('Elige una mejora o dote de nivel 12');
 if(input.level===7&&!choice.improvement)throw new RangeError('Elige una mejora o dote de nivel 8');
 if(input.level===3&&(!choice.improvement||!choice.mastery))throw new RangeError('Elige una mejora y una tercera maestría');
 const next:GuidedBarbarianInput={...input,level:(input.level+1) as GuidedBarbarianInput['level'],levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,12,7,choice.hitDieRoll),...(input.level===2?{subclass:BARBARIAN_SUBCLASS.id,primalSkill:choice.primalSkill}:{}),...(input.level===3?{level4Improvement:choice.improvement,weaponMasteries:[...input.weaponMasteries,choice.mastery!]}:{}),...(input.level===7?{level8Improvement:choice.improvement}:{}),...(input.level===11?{level12Improvement:choice.improvement}:{}),...(input.level===9?{weaponMasteries:[...input.weaponMasteries,choice.mastery!]}:{})};
 return {input:next,state:preserve(input,next,state)};
}
export function lowerBarbarian(input:GuidedBarbarianInput,state:BarbarianState){
 if(input.level===1)throw new RangeError('No puedes bajar de nivel 1');
 const {subclass,primalSkill,level4Improvement,level8Improvement,level12Improvement,levelHitPointRolls,...previous}=input;
 const target=(input.level-1) as GuidedBarbarianInput['level'];
 const next:GuidedBarbarianInput={...previous,level:target,...(target>=3?{subclass,primalSkill}:{}),...(target>=4?{level4Improvement}:{}),...(target>=8?{level8Improvement}:{}),...(target>=12?{level12Improvement}:{}),...(target===3?{weaponMasteries:input.weaponMasteries.slice(0,2)}:target===9?{weaponMasteries:input.weaponMasteries.slice(0,3)}:{}),...(target>1&&levelHitPointRolls?{levelHitPointRolls:trimLevelHitPointRolls(levelHitPointRolls,target)}:{})};
 return {input:next,state:preserve(input,next,state)};
}
export function previewBarbarianLevelDown(input:GuidedBarbarianInput,state:BarbarianState){
 const next=lowerBarbarian(input,state),before=calculateBarbarian(input),after=calculateBarbarian(next.input);
 return {className:'Bárbaro' as const,fromLevel:input.level,toLevel:next.input.level,lost:input.level===14?[{title:'Presencia intimidatoria',description:'Se retira el rasgo y su uso gastado.'}]:input.level===13?[{title:'Golpe brutal mejorado',description:'Se retiran los dos efectos de nivel 13 y se reduce la competencia a +4.'}]:input.level===12?[{title:input.level12Improvement?.mode==='feat'?ALTERNATIVE_FEATS[input.level12Improvement.feat!]:'Mejora de característica',description:'Se retira la elección de nivel 12 y el quinto uso de Furia.'}]:input.level===11?[{title:'Furia implacable',description:'Se retira la salvación al caer a 0 PG, su CD acumulada y cualquier intento pendiente.'}]:input.level===10?[{title:'Represalia y cuarta maestría',description:'Se retira el ataque de reacción del Berserker y la cuarta maestría actual.'}]:input.level===9?[{title:'Golpe brutal',description:'Se retiran sus dados y efectos; el daño de Furia y Frenesí y la competencia vuelven a los valores del nivel 8.'}]:input.level===8?[{title:input.level8Improvement?.mode==='feat'?ALTERNATIVE_FEATS[input.level8Improvement.feat!]:'Mejora de característica',description:'Se retira exclusivamente la elección de nivel 8 y sus efectos.'}]:input.level===7?[{title:'Instinto salvaje y Abalanzamiento instintivo',description:'Se retiran la ventaja de iniciativa y el movimiento al entrar en Furia.'}]:input.level===6?[{title:'Furia inconsciente',description:'Se retiran las inmunidades de Furia a Hechizado y Asustado y se reduce en uno la reserva máxima de Furia.'}]:input.level===5?[{title:'Ataque adicional y Movimiento rápido',description:'Se retiran el segundo ataque y los 10 pies adicionales.'}]:input.level===4?[{title:input.level4Improvement?.mode==='feat'?ALTERNATIVE_FEATS[input.level4Improvement.feat!]:'Mejora de característica',description:'Se retira la elección de nivel 4 y sus efectos.'},{title:'Tercera maestría',description:'Se retira la tercera maestría actualmente seleccionada.'}]:input.level===3?[{title:'Senda del Berserker',description:'Se retira Frenesí.'},{title:'Conocimiento primigenio',description:'Se retira la competencia adicional y el uso alternativo de Fuerza.'}]:[{title:'Sentido del peligro y Ataque temerario',description:'Se retiran ambos rasgos.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'CA',description:`${before.armorClass} → ${after.armorClass}`},{title:'Competencia',description:`+${before.proficiencyBonus} → +${after.proficiencyBonus}`},{title:'Velocidad',description:`${before.speedFeet} → ${after.speedFeet} pies`},{title:'Maestrías',description:`${before.masteryMaximum} → ${after.masteryMaximum}`},{title:'Usos de Furia',description:`${state.rageRemaining}/${before.rageMaximum} → ${next.state.rageRemaining}/${after.rageMaximum}`}],preserved:['Origen, equipo, compañeros y perfil.','Daño sufrido, PG temporales y recursos dentro del nuevo límite.'],snapshot:makeBarbarianSnapshot(next.input,next.state)};
}
