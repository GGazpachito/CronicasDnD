/** Paso 148. SRD 5.2.1 pp. 53, 55–56 y 130–131. */
import {calculatePaladin,validatePaladinState,type GuidedPaladinInput,type PaladinState} from './paladin';
import {paladinAvailableSpellIds} from './paladin-second-level-spells';
import {paladinAlwaysPreparedIds,paladinProgression} from './paladin-progression';
type Choice={preparedIds:readonly string[];hitDieRoll:number;blessedCantripIds?:readonly string[]};
export function defaultLevelThirteenFourteenPrepared(input:GuidedPaladinInput):string[]{
 const target=input.level+1,locked=paladinAlwaysPreparedIds(target),ids=input.preparedIds.filter(id=>!locked.includes(id));
 for(const id of paladinAvailableSpellIds(target))if(ids.length<paladinProgression(target).prepared&&!locked.includes(id)&&!ids.includes(id))ids.push(id);
 return ids;
}
function transition(input:GuidedPaladinInput,state:PaladinState,next:GuidedPaladinInput){
 const before=calculatePaladin(input),after=calculatePaladin(next);
 const {spellSlotsLevelFourRemaining,steed,...rest}=state;
 const retained=steed&&(next.level>=13||(steed.spellLevel??2)<4)?steed:undefined;
 const result:PaladinState={...rest,...(retained?{steed:retained}:{}),...(next.level>=13?{spellSlotsLevelFourRemaining:spellSlotsLevelFourRemaining??after.slotLevelFourMaximum}:{}),hitPointsCurrent:state.hitPointsCurrent===0?0:Math.max(0,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)),layOnHandsRemaining:Math.max(0,state.layOnHandsRemaining+after.layOnHandsMaximum-before.layOnHandsMaximum)};
 validatePaladinState(next,result);return {input:next,state:result};
}
export function advancePaladinToLevelThirteen(input:GuidedPaladinInput,state:PaladinState,choice:Choice){
 if(input.level!==12)throw new RangeError('Solo se puede subir de nivel 12 a 13');validatePaladinState(input,state);
 return transition(input,state,{...input,level:13,level12PreparedIds:[...input.preparedIds],preparedIds:[...choice.preparedIds],levelHitPointRolls:[...input.levelHitPointRolls!,choice.hitDieRoll],...(input.fightingStyle==='blessed_warrior'?{level12BlessedCantripIds:[...input.blessedCantripIds!],blessedCantripIds:[...(choice.blessedCantripIds??input.blessedCantripIds!)]}:choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{})});
}
export function advancePaladinToLevelFourteen(input:GuidedPaladinInput,state:PaladinState,choice:Choice){
 if(input.level!==13)throw new RangeError('Solo se puede subir de nivel 13 a 14');validatePaladinState(input,state);
 return transition(input,state,{...input,level:14,level13PreparedIds:[...input.preparedIds],preparedIds:[...choice.preparedIds],levelHitPointRolls:[...input.levelHitPointRolls!,choice.hitDieRoll],...(input.fightingStyle==='blessed_warrior'?{level13BlessedCantripIds:[...input.blessedCantripIds!],blessedCantripIds:[...(choice.blessedCantripIds??input.blessedCantripIds!)]}:choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{})});
}
export function lowerPaladinToLevelTwelve(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==13)throw new RangeError('Solo se puede bajar de nivel 13 a 12');validatePaladinState(input,state);
 const {level12PreparedIds,level12BlessedCantripIds,...rest}=input;
 return transition(input,state,{...rest,level:12,preparedIds:[...level12PreparedIds!],levelHitPointRolls:input.levelHitPointRolls!.slice(0,11),...(level12BlessedCantripIds?{blessedCantripIds:[...level12BlessedCantripIds]}:{})});
}
export function lowerPaladinToLevelThirteen(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==14)throw new RangeError('Solo se puede bajar de nivel 14 a 13');validatePaladinState(input,state);
 const {level13PreparedIds,level13BlessedCantripIds,...rest}=input;
 return transition(input,state,{...rest,level:13,preparedIds:[...level13PreparedIds!],levelHitPointRolls:input.levelHitPointRolls!.slice(0,12),...(level13BlessedCantripIds?{blessedCantripIds:[...level13BlessedCantripIds]}:{})});
}
export const RESTORING_TOUCH_CONDITIONS={blinded:'Cegado',charmed:'Hechizado',deafened:'Ensordecido',frightened:'Asustado',paralyzed:'Paralizado',stunned:'Aturdido',poisoned:'Envenenado'} as const;
export type RestoringTouchCondition=keyof typeof RESTORING_TOUCH_CONDITIONS;
/** El jugador confirma condiciones y objetivo; el motor solo consume la reserva y cura PG propios. */
export function spendPaladinRestoringTouch(input:GuidedPaladinInput,state:PaladinState,conditions:readonly RestoringTouchCondition[],healing:number,target:'self'|'other'):PaladinState{
 validatePaladinState(input,state);
 if(input.level<14)throw new RangeError('Toque restaurador requiere nivel 14');
 if(!Array.isArray(conditions)||!conditions.length||new Set(conditions).size!==conditions.length||conditions.some(c=>typeof c!=='string'||!Object.hasOwn(RESTORING_TOUCH_CONDITIONS,c)))throw new RangeError('Selecciona condiciones distintas y válidas');
 if(target!=='self'&&target!=='other'||!Number.isInteger(healing)||healing<0)throw new RangeError('Curación u objetivo inválidos');
 const cost=5*conditions.length+healing;
 if(cost>state.layOnHandsRemaining)throw new RangeError('Puntos de Imposición de manos insuficientes');
 if(target==='self'&&healing>calculatePaladin(input).maximumHitPoints-state.hitPointsCurrent)throw new RangeError('La curación propia supera los PG perdidos');
 return validatePaladinState(input,{...state,layOnHandsRemaining:state.layOnHandsRemaining-cost,hitPointsCurrent:state.hitPointsCurrent+(target==='self'?healing:0)});
}
export function previewPaladinLevelThirteenFourteenDown(input:GuidedPaladinInput,state:PaladinState){
 const next=input.level===14?lowerPaladinToLevelThirteen(input,state):lowerPaladinToLevelTwelve(input,state),before=calculatePaladin(input,state),after=calculatePaladin(next.input,next.state);
 return {className:'Paladín' as const,fromLevel:input.level,toLevel:next.input.level,lost:[input.level===14?{title:'Toque restaurador',description:'Se retira la eliminación de condiciones de nivel 14; Envenenado sigue disponible.'}:{title:'Conjuros de nivel 4',description:'Se retira el espacio de nivel 4, Libertad de movimiento y Guardián de la fe.'},...(state.steed&&!next.state.steed?[{title:'Corcel de nivel 4',description:'Se retira la montura invocada con un espacio que deja de estar disponible.'}]:[]),{title:'Preparados y trucos',description:'Se restauran las elecciones anteriores a la subida.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'Competencia',description:`+${before.proficiencyBonus} → +${after.proficiencyBonus}`},{title:'Imposición de manos',description:`${state.layOnHandsRemaining}/${before.layOnHandsMaximum} → ${next.state.layOnHandsRemaining}/${after.layOnHandsMaximum}`},{title:'Espacios de nivel 4',description:`${state.spellSlotsLevelFourRemaining??0}/${before.slotLevelFourMaximum} → ${next.state.spellSlotsLevelFourRemaining??0}/${after.slotLevelFourMaximum}`}],preserved:['Origen, equipo, subclase, dotes, compañeros manuales, corcel compatible, usos gratuitos, Canalizar divinidad, incapacidad declarada, PG temporales y daño sufrido.']};
}
