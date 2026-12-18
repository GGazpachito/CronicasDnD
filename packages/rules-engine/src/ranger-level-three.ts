/** Paso 173. Ascenso, retroceso y cambios de Presa al descansar. */
import {calculateRanger,validateRangerState,reconcileRangerEditedState,makeRangerSnapshot,RANGER_PREPARABLE_IDS,shortRestRanger,longRestRanger,type GuidedRangerInput,type RangerState} from './ranger';
import {appendLevelHitPointRoll,trimLevelHitPointRolls} from './level-hit-points';
import {previewRangerLevelDown as previewLevelTwo} from './ranger-level-two';
import {RANGER_SUBCLASS} from './ranger-progression';
import {validateHunterPrey,HUNTER_PREY,type HunterPrey,validateHunterDefense,type HunterDefense} from './ranger-hunter';
import {validateRangerStyle} from './ranger-styles';
import type {WeaponId} from './martial';
export type RangerLevelThreeChoice=Readonly<{hitDieRoll:number;hunterPrey:HunterPrey;preparedIds:readonly string[];druidicCantripIds?:readonly string[]}>;
export function defaultRangerLevelThreePrepared(input:GuidedRangerInput){const ids=[...input.preparedIds];for(const id of RANGER_PREPARABLE_IDS)if(ids.length<4&&!ids.includes(id))ids.push(id);return ids;}
export function advanceRangerToLevelThree(input:GuidedRangerInput,state:RangerState,choice:RangerLevelThreeChoice){
 if(input.level!==2)throw new RangeError('Solo se puede subir de nivel 2 a 3');
 const cantrips=choice.druidicCantripIds??input.druidicCantripIds;validateRangerStyle(input.fightingStyle,cantrips);
 if(input.druidicCantripIds&&cantrips&&cantrips.filter(id=>!input.druidicCantripIds!.includes(id)).length>1)throw new RangeError('Solo puedes sustituir un truco al subir de nivel');
 const next:GuidedRangerInput={...input,...(input.fightingStyle==='druidic_warrior'?{level2CantripIds:input.druidicCantripIds,druidicCantripIds:cantrips}:{}),level:3,subclass:RANGER_SUBCLASS.id,hunterPrey:validateHunterPrey(choice.hunterPrey),level2PreparedIds:[...input.preparedIds],preparedIds:choice.preparedIds,levelHitPointRolls:appendLevelHitPointRoll(2,input.levelHitPointRolls,10,6,choice.hitDieRoll)};
 return {input:next,state:reconcileRangerEditedState(input,next,state)};
}
export function lowerRangerToLevelTwo(input:GuidedRangerInput,state:RangerState){
 if(input.level!==3)throw new RangeError('Solo se puede bajar de nivel 3 a 2');validateRangerState(input,state);
 const {subclass,hunterPrey,level2PreparedIds,level2CantripIds,levelHitPointRolls,...rest}=input;void subclass;void hunterPrey;
 const next:GuidedRangerInput={...rest,level:2,...(level2CantripIds!==undefined?{druidicCantripIds:level2CantripIds}:{}),preparedIds:level2PreparedIds!,levelHitPointRolls:trimLevelHitPointRolls(levelHitPointRolls,2)};
 return {input:next,state:reconcileRangerEditedState(input,next,state)};
}
export function previewRangerProgressionDown(input:GuidedRangerInput,state:RangerState){
 if(input.level!==3)return previewLevelTwo(input,state);
 const next=lowerRangerToLevelTwo(input,state),before=calculateRanger(input),after=calculateRanger(next.input);
 return {className:'Explorador' as const,fromLevel:3,toLevel:2,lost:[{title:'Cazador',description:'Se retiran Conocimiento del cazador y Presa del cazador ('+HUNTER_PREY[input.hunterPrey!].name+').'},{title:'Conjuros',description:'Se restaura la selección ordinaria de nivel 2 y se pierde un espacio de nivel 1.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'Espacios disponibles',description:`${state.spellSlotsRemaining}/${before.slotMaximum} → ${next.state.spellSlotsRemaining}/${after.slotMaximum}`},{title:'Dados de golpe',description:'3d10 → 2d10'}],preserved:['Origen, Pericia, idiomas, estilo, equipo, compañeros, maestrías, PG temporales y usos de Enemigo predilecto.','Se conserva el daño sufrido y los espacios gastados, limitados al nuevo máximo.'],snapshot:makeRangerSnapshot(next.input,next.state)};
}
function restPrey(input:GuidedRangerInput,prey?:HunterPrey,defense?:HunterDefense):GuidedRangerInput{
 if(prey!==undefined&&(input.level<3||input.subclass!=='hunter'))throw new RangeError('Presa del cazador no disponible');if(defense!==undefined&&input.level<7)throw new RangeError('Tácticas defensivas no disponibles');return {...input,...(prey!==undefined?{hunterPrey:validateHunterPrey(prey)}:{}),...(defense!==undefined?{hunterDefense:validateHunterDefense(defense)}:{})};
}
export function shortRestRangerHunter(input:GuidedRangerInput,state:RangerState,prey?:HunterPrey,defense?:HunterDefense){
 const recovered=shortRestRanger(input,state),next=restPrey(input,prey,defense);return {input:next,state:validateRangerState(next,recovered)};
}
export function longRestRangerHunter(input:GuidedRangerInput,state:RangerState,masteries?:readonly WeaponId[],prey?:HunterPrey,defense?:HunterDefense,preparedIds?:readonly string[]){
 validateRangerState(input,state);return longRestRanger(restPrey(input,prey,defense),state,masteries,preparedIds);
}
