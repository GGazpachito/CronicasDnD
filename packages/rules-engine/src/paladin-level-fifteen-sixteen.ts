/** Paso 149 · niveles 15 y 16 del Paladín. SRD 5.2.1, pp. 53, 57. */
import {ABILITIES} from './abilities';
import {ALTERNATIVE_FEATS} from './feats';
import type {FighterAbilityImprovement} from './progression';
import {calculatePaladin,validatePaladinState,type GuidedPaladinInput,type PaladinState} from './paladin';
import {paladinAvailableSpellIds} from './paladin-second-level-spells';
import {paladinAlwaysPreparedIds,paladinProgression} from './paladin-progression';
type Choice={preparedIds:readonly string[];hitDieRoll:number;blessedCantripIds?:readonly string[]};
export function defaultLevelFifteenSixteenPrepared(input:GuidedPaladinInput):string[]{
 const target=input.level+1,locked=paladinAlwaysPreparedIds(target),ids=input.preparedIds.filter(id=>!locked.includes(id));
 for(const id of paladinAvailableSpellIds(target))if(ids.length<paladinProgression(target).prepared&&!locked.includes(id)&&!ids.includes(id))ids.push(id);
 return ids;
}
function transition(input:GuidedPaladinInput,state:PaladinState,next:GuidedPaladinInput){
 const before=calculatePaladin(input),after=calculatePaladin(next);
 const {smiteProtectionActive,...rest}=state;
 const result:PaladinState={...rest,...(next.level>=15?{smiteProtectionActive:smiteProtectionActive??false}:{}),hitPointsCurrent:state.hitPointsCurrent===0?0:Math.max(0,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)),layOnHandsRemaining:Math.max(0,state.layOnHandsRemaining+after.layOnHandsMaximum-before.layOnHandsMaximum),spellSlotsLevelFourRemaining:Math.max(0,state.spellSlotsLevelFourRemaining!+after.slotLevelFourMaximum-before.slotLevelFourMaximum)};
 validatePaladinState(next,result);return {input:next,state:result};
}
export function advancePaladinToLevelFifteen(input:GuidedPaladinInput,state:PaladinState,choice:Choice){
 if(input.level!==14)throw new RangeError('Solo se puede subir de nivel 14 a 15');validatePaladinState(input,state);
 return transition(input,state,{...input,level:15,level14PreparedIds:[...input.preparedIds],preparedIds:[...choice.preparedIds],levelHitPointRolls:[...input.levelHitPointRolls!,choice.hitDieRoll],...(input.fightingStyle==='blessed_warrior'?{level14BlessedCantripIds:[...input.blessedCantripIds!],blessedCantripIds:[...(choice.blessedCantripIds??input.blessedCantripIds!)]}:choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{})});
}
export function advancePaladinToLevelSixteen(input:GuidedPaladinInput,state:PaladinState,choice:Choice&{improvement:FighterAbilityImprovement}){
 if(input.level!==15)throw new RangeError('Solo se puede subir de nivel 15 a 16');validatePaladinState(input,state);
 return transition(input,state,{...input,level:16,level16Improvement:choice.improvement,level15PreparedIds:[...input.preparedIds],preparedIds:[...choice.preparedIds],levelHitPointRolls:[...input.levelHitPointRolls!,choice.hitDieRoll],...(input.fightingStyle==='blessed_warrior'?{level15BlessedCantripIds:[...input.blessedCantripIds!],blessedCantripIds:[...(choice.blessedCantripIds??input.blessedCantripIds!)]}:choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{})});
}
export function lowerPaladinToLevelFourteen(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==15)throw new RangeError('Solo se puede bajar de nivel 15 a 14');validatePaladinState(input,state);
 const {level14PreparedIds,level14BlessedCantripIds,...rest}=input;
 return transition(input,state,{...rest,level:14,preparedIds:[...level14PreparedIds!],levelHitPointRolls:input.levelHitPointRolls!.slice(0,13),...(level14BlessedCantripIds?{blessedCantripIds:[...level14BlessedCantripIds]}:{})});
}
export function lowerPaladinToLevelFifteen(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==16)throw new RangeError('Solo se puede bajar de nivel 16 a 15');validatePaladinState(input,state);
 const {level16Improvement,level15PreparedIds,level15BlessedCantripIds,...rest}=input;void level16Improvement;
 return transition(input,state,{...rest,level:15,preparedIds:[...level15PreparedIds!],levelHitPointRolls:input.levelHitPointRolls!.slice(0,14),...(level15BlessedCantripIds?{blessedCantripIds:[...level15BlessedCantripIds]}:{})});
}
/** Termina el beneficio al inicio del turno siguiente, sin gastar recursos. */
export function endPaladinSmiteProtection(input:GuidedPaladinInput,state:PaladinState):PaladinState{
 validatePaladinState(input,state);
 if(input.level<15)throw new RangeError('Castigo de protección requiere nivel 15');
 return {...state,smiteProtectionActive:false};
}
export function previewPaladinLevelFifteenSixteenDown(input:GuidedPaladinInput,state:PaladinState){
 const next=input.level===16?lowerPaladinToLevelFifteen(input,state):lowerPaladinToLevelFourteen(input,state),before=calculatePaladin(input,state),after=calculatePaladin(next.input,next.state),choice=input.level16Improvement;
 return {className:'Paladín' as const,fromLevel:input.level,toLevel:next.input.level,lost:[input.level===16?{title:choice?.mode==='feat'?ALTERNATIVE_FEATS[choice.feat!]:'Mejora de característica',description:'Se retira exclusivamente la elección de nivel 16 y sus efectos.'}:{title:'Castigo de protección',description:'Se retira la cobertura media concedida al lanzar Castigo divino y se reduce en uno la capacidad de espacios de nivel 4.'},{title:'Preparados y trucos',description:'Se restauran las elecciones anteriores a la subida.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'Imposición de manos',description:`${state.layOnHandsRemaining}/${before.layOnHandsMaximum} → ${next.state.layOnHandsRemaining}/${after.layOnHandsMaximum}`},{title:'Espacios de nivel 4',description:`${state.spellSlotsLevelFourRemaining}/${before.slotLevelFourMaximum} → ${next.state.spellSlotsLevelFourRemaining}/${after.slotLevelFourMaximum}`},{title:'CA',description:`${before.armorClass} → ${after.armorClass}`},{title:'Salvación de Destreza',description:`${before.savingThrowBonuses.dexterity} → ${after.savingThrowBonuses.dexterity}`},...ABILITIES.filter(a=>before.abilityScores[a]!==after.abilityScores[a]).map(a=>({title:a,description:`${before.abilityScores[a]} → ${after.abilityScores[a]}`}))],preserved:['Origen, equipo, subclase, dotes de niveles 4, 8 y 12, compañeros, corcel, usos gratuitos, Canalizar divinidad, incapacidad declarada, PG temporales y daño sufrido.']};
}
