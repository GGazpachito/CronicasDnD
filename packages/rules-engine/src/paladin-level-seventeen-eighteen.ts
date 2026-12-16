/** Paso 150. SRD 5.2.1 pp. 53, 55–56 y 130–131. */
import {calculatePaladin,validatePaladinState,type GuidedPaladinInput,type PaladinState} from './paladin';
import {paladinAvailableSpellIds} from './paladin-second-level-spells';
import {paladinAlwaysPreparedIds,paladinProgression} from './paladin-progression';
type Choice={preparedIds:readonly string[];hitDieRoll:number;blessedCantripIds?:readonly string[]};
export function defaultLevelSeventeenEighteenPrepared(input:GuidedPaladinInput):string[]{
 const target=input.level+1,locked=paladinAlwaysPreparedIds(target),ids=input.preparedIds.filter(id=>!locked.includes(id));
 for(const id of paladinAvailableSpellIds(target))if(ids.length<paladinProgression(target).prepared&&!locked.includes(id)&&!ids.includes(id))ids.push(id);
 return ids;
}
function transition(input:GuidedPaladinInput,state:PaladinState,next:GuidedPaladinInput){
 const before=calculatePaladin(input),after=calculatePaladin(next);
 const {spellSlotsLevelFiveRemaining,steed,...rest}=state;
 const retained=steed&&(next.level>=17||(steed.spellLevel??2)<5)?steed:undefined;
 const result:PaladinState={...rest,...(retained?{steed:retained}:{}),...(next.level>=17?{spellSlotsLevelFiveRemaining:spellSlotsLevelFiveRemaining??after.slotLevelFiveMaximum}:{}),spellSlotsLevelFourRemaining:Math.max(0,state.spellSlotsLevelFourRemaining!+after.slotLevelFourMaximum-before.slotLevelFourMaximum),hitPointsCurrent:state.hitPointsCurrent===0?0:Math.max(0,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)),layOnHandsRemaining:Math.max(0,state.layOnHandsRemaining+after.layOnHandsMaximum-before.layOnHandsMaximum)};
 validatePaladinState(next,result);return {input:next,state:result};
}
export function advancePaladinToLevelSeventeen(input:GuidedPaladinInput,state:PaladinState,choice:Choice){
 if(input.level!==16)throw new RangeError('Solo se puede subir de nivel 16 a 17');validatePaladinState(input,state);
 return transition(input,state,{...input,level:17,level16PreparedIds:[...input.preparedIds],preparedIds:[...choice.preparedIds],levelHitPointRolls:[...input.levelHitPointRolls!,choice.hitDieRoll],...(input.fightingStyle==='blessed_warrior'?{level16BlessedCantripIds:[...input.blessedCantripIds!],blessedCantripIds:[...(choice.blessedCantripIds??input.blessedCantripIds!)]}:choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{})});
}
export function advancePaladinToLevelEighteen(input:GuidedPaladinInput,state:PaladinState,choice:Choice){
 if(input.level!==17)throw new RangeError('Solo se puede subir de nivel 17 a 18');validatePaladinState(input,state);
 return transition(input,state,{...input,level:18,level17PreparedIds:[...input.preparedIds],preparedIds:[...choice.preparedIds],levelHitPointRolls:[...input.levelHitPointRolls!,choice.hitDieRoll],...(input.fightingStyle==='blessed_warrior'?{level17BlessedCantripIds:[...input.blessedCantripIds!],blessedCantripIds:[...(choice.blessedCantripIds??input.blessedCantripIds!)]}:choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{})});
}
export function lowerPaladinToLevelSixteen(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==17)throw new RangeError('Solo se puede bajar de nivel 17 a 16');validatePaladinState(input,state);
 const {level16PreparedIds,level16BlessedCantripIds,...rest}=input;
 return transition(input,state,{...rest,level:16,preparedIds:[...level16PreparedIds!],levelHitPointRolls:input.levelHitPointRolls!.slice(0,15),...(level16BlessedCantripIds?{blessedCantripIds:[...level16BlessedCantripIds]}:{})});
}
export function lowerPaladinToLevelSeventeen(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==18)throw new RangeError('Solo se puede bajar de nivel 18 a 17');validatePaladinState(input,state);
 const {level17PreparedIds,level17BlessedCantripIds,...rest}=input;
 return transition(input,state,{...rest,level:17,preparedIds:[...level17PreparedIds!],levelHitPointRolls:input.levelHitPointRolls!.slice(0,16),...(level17BlessedCantripIds?{blessedCantripIds:[...level17BlessedCantripIds]}:{})});
}
export function previewPaladinLevelSeventeenEighteenDown(input:GuidedPaladinInput,state:PaladinState){
 const next=input.level===18?lowerPaladinToLevelSeventeen(input,state):lowerPaladinToLevelSixteen(input,state),before=calculatePaladin(input,state),after=calculatePaladin(next.input,next.state);
 return {className:'Paladín' as const,fromLevel:input.level,toLevel:next.input.level,lost:[input.level===18?{title:'Expansión del aura',description:'El radio vuelve a 10 pies; se conservan las auras.'}:{title:'Conjuros de nivel 5',description:'Se retira el espacio de nivel 5, un espacio de nivel 4 y los conjuros del juramento de nivel 17.'},...(state.steed&&!next.state.steed?[{title:'Corcel de nivel 5',description:'Se retira la montura invocada con un espacio que deja de estar disponible.'}]:[]),{title:'Preparados y trucos',description:'Se restauran las elecciones anteriores a la subida.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'Competencia',description:`+${before.proficiencyBonus} → +${after.proficiencyBonus}`},{title:'Imposición de manos',description:`${state.layOnHandsRemaining}/${before.layOnHandsMaximum} → ${next.state.layOnHandsRemaining}/${after.layOnHandsMaximum}`},{title:'Espacios de nivel 4',description:`${state.spellSlotsLevelFourRemaining}/${before.slotLevelFourMaximum} → ${next.state.spellSlotsLevelFourRemaining}/${after.slotLevelFourMaximum}`},{title:'Espacios de nivel 5',description:`${state.spellSlotsLevelFiveRemaining??0}/${before.slotLevelFiveMaximum} → ${next.state.spellSlotsLevelFiveRemaining??0}/${after.slotLevelFiveMaximum}`},{title:'Radio de aura',description:`${before.auraProtection.radiusFeet} → ${after.auraProtection.radiusFeet} pies`}],preserved:['Origen, equipo, subclase, dotes, compañeros, corcel compatible, usos gratuitos, Canalizar divinidad, incapacidad, PG temporales y daño sufrido.']};
}
