/** Progresión reversible del Pícaro, SRD 5.2.1 pp. 62–64. */
import {calculateRogue,reconcileRogueEditedState,makeRogueSnapshot,type GuidedRogueInput,type RogueState} from './rogue';
import {appendLevelHitPointRoll,trimLevelHitPointRolls} from './level-hit-points';
import type {Skill} from './proficiencies';
import type {FighterAbilityImprovement} from './progression';
import {ROGUE_IMPLEMENTED_MAX_LEVEL,ROGUE_SUBCLASS} from './rogue-progression';
export function advanceRogue(input:GuidedRogueInput,state:RogueState,choice:{hitDieRoll:number;improvement?:FighterAbilityImprovement;additionalExpertise?:readonly Skill[]}){
 if(input.level>=ROGUE_IMPLEMENTED_MAX_LEVEL)throw new RangeError('No hay otro nivel de Pícaro implementado');
 const level=(input.level+1) as GuidedRogueInput['level'];
 if(![4,8,10,12,16].includes(level)&&choice.improvement!==undefined)throw new RangeError('La mejora corresponde al nivel 4, 8, 10, 12 o 16');
 if(level!==6&&choice.additionalExpertise!==undefined)throw new RangeError('La Pericia adicional corresponde al nivel 6');
 if(level===6&&(!Array.isArray(choice.additionalExpertise)||choice.additionalExpertise.length!==2))throw new RangeError('Elige dos pericias adicionales');
 const next:GuidedRogueInput={...input,level,...(level===6?{expertiseSkills:[...input.expertiseSkills,...choice.additionalExpertise!]}:{}),...(level===4?{level4Improvement:choice.improvement}:{}),...(level===8?{level8Improvement:choice.improvement}:{}),...(level===10?{level10Improvement:choice.improvement}:{}),...(level===12?{level12Improvement:choice.improvement}:{}),...(level===16?{level16Improvement:choice.improvement}:{}),levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,8,5,choice.hitDieRoll),...(level===3?{subclass:ROGUE_SUBCLASS.id}:{})};
 return {input:next,state:reconcileRogueEditedState(input,next,state)};
}
export function lowerRogue(input:GuidedRogueInput,state:RogueState){
 if(input.level<=1)throw new RangeError('No puedes bajar del nivel 1');
 const {subclass,levelHitPointRolls,level4Improvement,level8Improvement,level10Improvement,level12Improvement,level16Improvement,...rest}=input;
 const level=(input.level-1) as GuidedRogueInput['level'];
 const rolls=trimLevelHitPointRolls(levelHitPointRolls,level);
 const fourth=input.level===13?calculateRogue(input).inventory.magicItems.filter(item=>item.attuned)[3]:undefined;
 const next:GuidedRogueInput={...rest,level,...(fourth?{inventoryActions:[...(input.inventoryActions??[]),{type:'magic_attune' as const,instanceId:fourth.instanceId,attuned:false}]}:{}),expertiseSkills:input.expertiseSkills.slice(0,level>=6?4:2),...(level>=3?{subclass}:{}),...(level>=4?{level4Improvement}:{}),...(level>=8?{level8Improvement}:{}),...(level>=10?{level10Improvement}:{}),...(level>=12?{level12Improvement}:{}),...(level>=16?{level16Improvement}:{}),...(level>1&&rolls?{levelHitPointRolls:rolls}:{})};
 return {input:next,state:reconcileRogueEditedState(input,next,state)};
}
export function previewRogueLevelDown(input:GuidedRogueInput,state:RogueState){
 const next=lowerRogue(input,state),before=calculateRogue(input),after=calculateRogue(next.input);
 return {className:'Pícaro' as const,fromLevel:input.level,toLevel:next.input.level,lost:input.level===15?[{title:'Mente escurridiza',description:'Se retiran las competencias de salvación de SAB y CAR; Ataque furtivo vuelve a 7d6.'}]:input.level===14?[{title:'Golpes arteros',description:'Se retiran Aturdimiento momentáneo, Inconsciencia y Ceguera de Golpe astuto.'}]:input.level===13?[{title:'Uso de objetos mágicos',description:'Vuelves a tres vinculaciones y Ataque furtivo 6d6; si había cuatro vinculaciones se retira la cuarta del orden de inventario, sin eliminar el objeto.'}]:input.level===11?[{title:'Golpe astuto mejorado',description:'Solo un efecto de Golpe astuto; Ataque furtivo vuelve a 5d6.'}]:input.level===16||input.level===12||input.level===10||input.level===8?[{title:'Mejora o dote',description:`Se retira la elección de nivel ${input.level} y se recalculan sus estadísticas.`}]:input.level===9?[{title:'Sigilo supremo',description:'Se retira Ataque sigiloso; competencia vuelve a +3 y Ataque furtivo a 4d6.'}]:input.level===7?[{title:'Evasión y Talento fiable',description:'Se retiran ambos rasgos y Ataque furtivo vuelve a 3d6.'}]:input.level===6?[{title:'Pericia adicional',description:'Se retiran las dos pericias de nivel 6, conservando las dos iniciales.'}]:input.level===5?[{title:'Golpe astuto y Esquiva asombrosa',description:'Se retiran ambos rasgos; Ataque furtivo vuelve a 2d6 y competencia a +2.'}]:input.level===4?[{title:'Mejora o dote',description:'Se retira la elección de nivel 4 y se recalculan sus estadísticas.'}]:input.level===3?[{title:'Ladrón y Puntería firme',description:'Se retiran Manos rápidas, Trabajo en las alturas y Puntería firme; Ataque furtivo vuelve a 1d6.'}]:[{title:'Acción astuta',description:'Se retira el acceso a Correr, Destrabarse o Esconderse como acción adicional.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'Dados de golpe disponibles',description:`${input.level-state.spentHitDice} → ${next.input.level-next.state.spentHitDice}`}],preserved:['Origen, Pericia, idiomas, maestrías, equipo, compañeros y PG temporales.','Se conserva el daño sufrido dentro de los límites de los nuevos PG máximos; 0 PG se mantiene.'],snapshot:makeRogueSnapshot(next.input,next.state)};
}
