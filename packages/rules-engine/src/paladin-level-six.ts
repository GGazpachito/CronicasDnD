/** Paso 144 · Aura de protección. SRD 5.2.1, pp. 53 y 55. */
import {calculatePaladin,validatePaladinState,type GuidedPaladinInput,type PaladinState} from './paladin';

export function advancePaladinToLevelSix(input:GuidedPaladinInput,state:PaladinState,choice:{preparedIds:readonly string[];hitDieRoll:number;blessedCantripIds?:readonly string[]}){
 if(input.level!==5)throw new RangeError('Solo se puede subir de nivel 5 a 6');
 validatePaladinState(input,state);
 const next:GuidedPaladinInput={...input,level:6,level5PreparedIds:[...input.preparedIds],preparedIds:[...choice.preparedIds],levelHitPointRolls:[...input.levelHitPointRolls!,choice.hitDieRoll],...(input.fightingStyle==='blessed_warrior'?{level5BlessedCantripIds:[...input.blessedCantripIds!],blessedCantripIds:[...(choice.blessedCantripIds??input.blessedCantripIds!)]}:choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{})};
 const before=calculatePaladin(input),after=calculatePaladin(next);
 const result:PaladinState={...state,hitPointsCurrent:state.hitPointsCurrent===0?0:Math.max(0,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)),layOnHandsRemaining:state.layOnHandsRemaining+5,auraIncapacitated:false};
 validatePaladinState(next,result);return {input:next,state:result};
}
export function lowerPaladinToLevelFive(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==6)throw new RangeError('Solo se puede bajar de nivel 6 a 5');
 validatePaladinState(input,state);
 const {level5PreparedIds,level5BlessedCantripIds,...rest}=input;
 const next:GuidedPaladinInput={...rest,level:5,preparedIds:[...level5PreparedIds!],levelHitPointRolls:input.levelHitPointRolls!.slice(0,4),...(level5BlessedCantripIds?{blessedCantripIds:[...level5BlessedCantripIds]}:{})};
 const before=calculatePaladin(input),after=calculatePaladin(next);
 const {auraIncapacitated,...old}=state;void auraIncapacitated;
 const result:PaladinState={...old,hitPointsCurrent:state.hitPointsCurrent===0?0:Math.max(0,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)),layOnHandsRemaining:Math.max(0,state.layOnHandsRemaining-5)};
 validatePaladinState(next,result);return {input:next,state:result};
}
export function setPaladinAuraIncapacitated(input:GuidedPaladinInput,state:PaladinState,incapacitated:boolean):PaladinState{
 validatePaladinState(input,state);
 if(input.level<6||typeof incapacitated!=='boolean')throw new RangeError('Aura de protección no disponible o estado inválido');
 return {...state,auraIncapacitated:incapacitated};
}
export function previewPaladinLevelSixDown(input:GuidedPaladinInput,state:PaladinState){
 const next=lowerPaladinToLevelFive(input,state),before=calculatePaladin(input,state),after=calculatePaladin(next.input,next.state);
 return {className:'Paladín' as const,fromLevel:6,toLevel:5,lost:[{title:'Aura de protección',description:'Se retira la emanación y su bonificación a las salvaciones. Se elimina el indicador de Incapacitado del aura.'},{title:'Elecciones de nivel 6',description:'Se restauran los preparados ordinarios y los trucos de Guerrero bendecido del nivel 5.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'Imposición de manos',description:`${state.layOnHandsRemaining}/30 → ${next.state.layOnHandsRemaining}/25`},{title:'Bonificación de aura',description:`+${before.auraProtection.bonus} → +0`}],preserved:['Origen, equipo, subclase, dote, compañeros, corcel, espacios gastados, Canalizar divinidad, usos gratuitos, PG temporales y daño sufrido.']};
}
