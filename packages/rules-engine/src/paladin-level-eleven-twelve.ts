/** Paso 147 · niveles 11 y 12 del Paladín. SRD 5.2.1, pp. 53, 55–56. */
import {ABILITIES} from './abilities';
import {ALTERNATIVE_FEATS} from './feats';
import type {FighterAbilityImprovement} from './progression';
import {calculatePaladin,validatePaladinState,type GuidedPaladinInput,type PaladinState} from './paladin';
import {paladinAvailableSpellIds} from './paladin-second-level-spells';
import {paladinAlwaysPreparedIds,paladinProgression} from './paladin-progression';
type Choice={preparedIds:readonly string[];hitDieRoll:number;blessedCantripIds?:readonly string[]};
export function defaultLevelElevenTwelvePrepared(input:GuidedPaladinInput):string[]{
 const target=input.level+1,locked=paladinAlwaysPreparedIds(target),ids=input.preparedIds.filter(id=>!locked.includes(id));
 for(const id of paladinAvailableSpellIds(target))if(ids.length<paladinProgression(target).prepared&&!locked.includes(id)&&!ids.includes(id))ids.push(id);
 return ids;
}
function transition(input:GuidedPaladinInput,state:PaladinState,next:GuidedPaladinInput){
 const before=calculatePaladin(input),after=calculatePaladin(next);
 const result:PaladinState={...state,hitPointsCurrent:state.hitPointsCurrent===0?0:Math.max(0,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)),layOnHandsRemaining:Math.max(0,state.layOnHandsRemaining+after.layOnHandsMaximum-before.layOnHandsMaximum),spellSlotsLevelThreeRemaining:Math.max(0,state.spellSlotsLevelThreeRemaining!+after.slotLevelThreeMaximum-before.slotLevelThreeMaximum),channelDivinityRemaining:Math.max(0,state.channelDivinityRemaining!+after.channelDivinityMaximum-before.channelDivinityMaximum)};
 validatePaladinState(next,result);return {input:next,state:result};
}
export function advancePaladinToLevelEleven(input:GuidedPaladinInput,state:PaladinState,choice:Choice){
 if(input.level!==10)throw new RangeError('Solo se puede subir de nivel 10 a 11');validatePaladinState(input,state);
 return transition(input,state,{...input,level:11,level10PreparedIds:[...input.preparedIds],preparedIds:[...choice.preparedIds],levelHitPointRolls:[...input.levelHitPointRolls!,choice.hitDieRoll],...(input.fightingStyle==='blessed_warrior'?{level10BlessedCantripIds:[...input.blessedCantripIds!],blessedCantripIds:[...(choice.blessedCantripIds??input.blessedCantripIds!)]}:choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{})});
}
export function advancePaladinToLevelTwelve(input:GuidedPaladinInput,state:PaladinState,choice:Choice&{improvement:FighterAbilityImprovement}){
 if(input.level!==11)throw new RangeError('Solo se puede subir de nivel 11 a 12');validatePaladinState(input,state);
 return transition(input,state,{...input,level:12,level12Improvement:choice.improvement,level11PreparedIds:[...input.preparedIds],preparedIds:[...choice.preparedIds],levelHitPointRolls:[...input.levelHitPointRolls!,choice.hitDieRoll],...(input.fightingStyle==='blessed_warrior'?{level11BlessedCantripIds:[...input.blessedCantripIds!],blessedCantripIds:[...(choice.blessedCantripIds??input.blessedCantripIds!)]}:choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{})});
}
export function lowerPaladinToLevelTen(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==11)throw new RangeError('Solo se puede bajar de nivel 11 a 10');validatePaladinState(input,state);
 const {level10PreparedIds,level10BlessedCantripIds,...rest}=input;
 return transition(input,state,{...rest,level:10,preparedIds:[...level10PreparedIds!],levelHitPointRolls:input.levelHitPointRolls!.slice(0,9),...(level10BlessedCantripIds?{blessedCantripIds:[...level10BlessedCantripIds]}:{})});
}
export function lowerPaladinToLevelEleven(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==12)throw new RangeError('Solo se puede bajar de nivel 12 a 11');validatePaladinState(input,state);
 const {level12Improvement,level11PreparedIds,level11BlessedCantripIds,...rest}=input;void level12Improvement;
 return transition(input,state,{...rest,level:11,preparedIds:[...level11PreparedIds!],levelHitPointRolls:input.levelHitPointRolls!.slice(0,10),...(level11BlessedCantripIds?{blessedCantripIds:[...level11BlessedCantripIds]}:{})});
}
export function previewPaladinLevelElevenTwelveDown(input:GuidedPaladinInput,state:PaladinState){
 const next=input.level===12?lowerPaladinToLevelEleven(input,state):lowerPaladinToLevelTen(input,state),before=calculatePaladin(input,state),after=calculatePaladin(next.input,next.state),choice=input.level12Improvement;
 return {className:'Paladín' as const,fromLevel:input.level,toLevel:next.input.level,lost:[input.level===12?{title:choice?.mode==='feat'?ALTERNATIVE_FEATS[choice.feat!]:'Mejora de característica',description:'Se retira exclusivamente la elección de nivel 12 y sus efectos.'}:{title:'Golpes radiantes',description:'Se retira el daño radiante adicional y se reduce en uno la capacidad de Canalizar divinidad y de espacios de nivel 3.'},{title:'Preparados y trucos',description:'Se restauran las elecciones anteriores a la subida.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'Imposición de manos',description:`${state.layOnHandsRemaining}/${before.layOnHandsMaximum} → ${next.state.layOnHandsRemaining}/${after.layOnHandsMaximum}`},{title:'Espacios de nivel 3',description:`${state.spellSlotsLevelThreeRemaining}/${before.slotLevelThreeMaximum} → ${next.state.spellSlotsLevelThreeRemaining}/${after.slotLevelThreeMaximum}`},{title:'Canalizar divinidad',description:`${state.channelDivinityRemaining}/${before.channelDivinityMaximum} → ${next.state.channelDivinityRemaining}/${after.channelDivinityMaximum}`},...ABILITIES.filter(a=>before.abilityScores[a]!==after.abilityScores[a]).map(a=>({title:a,description:`${before.abilityScores[a]} → ${after.abilityScores[a]}`}))],preserved:['Origen, equipo, subclase, dotes de niveles 4 y 8, compañeros, corcel, usos gratuitos, incapacidad declarada, PG temporales y daño sufrido.']};
}
