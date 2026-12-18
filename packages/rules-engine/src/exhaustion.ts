/** SRD 5.2.1: Agotamiento es acumulativo; el nivel 6 implica muerte. */
export type ExhaustionState=Readonly<{exhaustion?:number}>;
export function validateExhaustion(value:unknown):number{
 if(typeof value!=='number'||!Number.isInteger(value)||value<0||value>6)throw new RangeError('Agotamiento inválido: debe estar entre 0 y 6');
 return value;
}
/** La ausencia del campo conserva los guardados anteriores. */
export function optionalExhaustion(value:unknown):ExhaustionState{
 return value===undefined?{}:{exhaustion:validateExhaustion(value)};
}
export function exhaustionEffects(value:number){
 const level=validateExhaustion(value);
 return {level,d20Penalty:level===0?0:-2*level,speedPenaltyFeet:5*level,dead:level===6};
}
/** Cada punto marcado vale exactamente uno; no hay una segunda lista persistente. */
export function toggleExhaustionPoint(level:number,index:number){
 validateExhaustion(level);
 if(!Number.isInteger(index)||index<0||index>=6)throw new RangeError('Punto de Agotamiento inválido');
 return validateExhaustion(level+(index<level?-1:1));
}
export function ensureExhaustionRestAllowed(state:ExhaustionState){
 if(state.exhaustion!==undefined&&validateExhaustion(state.exhaustion)===6)throw new RangeError('Agotamiento 6: no se puede descansar');
}
export function exhaustionAfterRest(state:ExhaustionState,reduce=true):ExhaustionState{
 ensureExhaustionRestAllowed(state);
 return state.exhaustion===undefined?{}:{exhaustion:Math.max(0,state.exhaustion-(reduce?1:0))};
}
