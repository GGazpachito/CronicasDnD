/** Paso 146 · niveles 9 y 10 del Paladín. SRD 5.2.1, pp. 53, 55–56. */
import {calculatePaladin,validatePaladinState,type GuidedPaladinInput,type PaladinState} from './paladin';
import {paladinAvailableSpellIds} from './paladin-second-level-spells';
import {paladinAlwaysPreparedIds,paladinProgression} from './paladin-progression';
type Choice={preparedIds:readonly string[];hitDieRoll:number;blessedCantripIds?:readonly string[]};
export function defaultLevelNineTenPrepared(input:GuidedPaladinInput):string[]{
 const target=input.level+1,locked=paladinAlwaysPreparedIds(target),ids=input.preparedIds.filter(id=>!locked.includes(id));
 for(const id of paladinAvailableSpellIds(target))if(ids.length<paladinProgression(target).prepared&&!locked.includes(id)&&!ids.includes(id))ids.push(id);
 return ids;
}
function transition(input:GuidedPaladinInput,state:PaladinState,next:GuidedPaladinInput){
 const before=calculatePaladin(input),after=calculatePaladin(next);
 const {spellSlotsLevelThreeRemaining,steed,...rest}=state;
 // Un corcel invocado con espacio de nivel 3 deja de estar disponible al retirar dicho nivel.
 const retainedSteed=steed&&(next.level>=9||(steed.spellLevel??2)===2)?steed:undefined;
 const result:PaladinState={...rest,...(retainedSteed?{steed:retainedSteed}:{}),...(next.level>=9?{spellSlotsLevelThreeRemaining:spellSlotsLevelThreeRemaining??after.slotLevelThreeMaximum}:{}),hitPointsCurrent:state.hitPointsCurrent===0?0:Math.max(0,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)),layOnHandsRemaining:Math.max(0,state.layOnHandsRemaining+after.layOnHandsMaximum-before.layOnHandsMaximum)};
 validatePaladinState(next,result);return {input:next,state:result};
}
export function advancePaladinToLevelNine(input:GuidedPaladinInput,state:PaladinState,choice:Choice){
 if(input.level!==8)throw new RangeError('Solo se puede subir de nivel 8 a 9');validatePaladinState(input,state);
 return transition(input,state,{...input,level:9,level8PreparedIds:[...input.preparedIds],preparedIds:[...choice.preparedIds],levelHitPointRolls:[...input.levelHitPointRolls!,choice.hitDieRoll],...(input.fightingStyle==='blessed_warrior'?{level8BlessedCantripIds:[...input.blessedCantripIds!],blessedCantripIds:[...(choice.blessedCantripIds??input.blessedCantripIds!)]}:choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{})});
}
export function advancePaladinToLevelTen(input:GuidedPaladinInput,state:PaladinState,choice:Choice){
 if(input.level!==9)throw new RangeError('Solo se puede subir de nivel 9 a 10');validatePaladinState(input,state);
 return transition(input,state,{...input,level:10,level9PreparedIds:[...input.preparedIds],preparedIds:[...choice.preparedIds],levelHitPointRolls:[...input.levelHitPointRolls!,choice.hitDieRoll],...(input.fightingStyle==='blessed_warrior'?{level9BlessedCantripIds:[...input.blessedCantripIds!],blessedCantripIds:[...(choice.blessedCantripIds??input.blessedCantripIds!)]}:choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{})});
}
export function lowerPaladinToLevelEight(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==9)throw new RangeError('Solo se puede bajar de nivel 9 a 8');validatePaladinState(input,state);
 const {level8PreparedIds,level8BlessedCantripIds,...rest}=input;
 return transition(input,state,{...rest,level:8,preparedIds:[...level8PreparedIds!],levelHitPointRolls:input.levelHitPointRolls!.slice(0,7),...(level8BlessedCantripIds?{blessedCantripIds:[...level8BlessedCantripIds]}:{})});
}
export function lowerPaladinToLevelNine(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==10)throw new RangeError('Solo se puede bajar de nivel 10 a 9');validatePaladinState(input,state);
 const {level9PreparedIds,level9BlessedCantripIds,...rest}=input;
 return transition(input,state,{...rest,level:9,preparedIds:[...level9PreparedIds!],levelHitPointRolls:input.levelHitPointRolls!.slice(0,8),...(level9BlessedCantripIds?{blessedCantripIds:[...level9BlessedCantripIds]}:{})});
}
export function spendPaladinAbjureFoes(input:GuidedPaladinInput,state:PaladinState,targets:number):PaladinState{
 validatePaladinState(input,state);const max=calculatePaladin(input).abjureFoesMaximum;
 if(input.level<9||!Number.isInteger(targets)||targets<1||targets>max||!state.channelDivinityRemaining)throw new RangeError('Abjurar enemigos: objetivos o usos inválidos');
 return {...state,channelDivinityRemaining:state.channelDivinityRemaining-1};
}
export function previewPaladinLevelNineTenDown(input:GuidedPaladinInput,state:PaladinState){
 const next=input.level===10?lowerPaladinToLevelNine(input,state):lowerPaladinToLevelEight(input,state),before=calculatePaladin(input,state),after=calculatePaladin(next.input,next.state);
 return {className:'Paladín' as const,fromLevel:input.level,toLevel:next.input.level,lost:[input.level===10?{title:'Aura de valor',description:'Se retira la inmunidad a Asustado.'}:{title:'Abjurar enemigos y conjuros de nivel 3',description:'Se retiran el rasgo, los espacios de nivel 3, Faro de esperanza y Disipar magia.'},...(state.steed&&!next.state.steed?[{title:'Corcel de nivel 3',description:'Se retira la montura invocada con un espacio que deja de estar disponible.'}]:[]),{title:'Preparados y trucos',description:'Se restauran las elecciones anteriores a la subida.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'Competencia',description:`+${before.proficiencyBonus} → +${after.proficiencyBonus}`},{title:'Imposición de manos',description:`${state.layOnHandsRemaining}/${before.layOnHandsMaximum} → ${next.state.layOnHandsRemaining}/${after.layOnHandsMaximum}`},{title:'Espacios de nivel 3',description:`${state.spellSlotsLevelThreeRemaining??0}/${before.slotLevelThreeMaximum} → ${next.state.spellSlotsLevelThreeRemaining??0}/${after.slotLevelThreeMaximum}`}],preserved:['Origen, equipo, subclase, dotes, compañeros manuales, corcel compatible, usos gratuitos, Canalizar divinidad, incapacidad declarada, PG temporales y daño sufrido.']};
}
