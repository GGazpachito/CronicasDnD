/** Halo sagrado (SRD 5.2.1 p. 57). Duración y objetivos confirmados por el jugador. */
import {calculatePaladin,validatePaladinState,adjustPaladinSlot,type GuidedPaladinInput,type PaladinState,type CalculatedPaladin} from './paladin';
import type {D20Mode} from './d20';
export type HaloSaveSource='other'|'fiend'|'undead';
export function activatePaladinHolyNimbus(input:GuidedPaladinInput,state:PaladinState):PaladinState{
 validatePaladinState(input,state);if(input.level!==20||state.holyNimbusUsed||!calculatePaladin(input,state).auraProtection.active)throw new RangeError('Halo sagrado no disponible');
 return {...state,holyNimbusUsed:true,holyNimbusActive:true};
}
export function endPaladinHolyNimbus(input:GuidedPaladinInput,state:PaladinState):PaladinState{
 validatePaladinState(input,state);if(input.level!==20)throw new RangeError('Halo sagrado requiere nivel 20');return {...state,holyNimbusActive:false};
}
export function restorePaladinHolyNimbus(input:GuidedPaladinInput,state:PaladinState):PaladinState{
 validatePaladinState(input,state);if(input.level!==20||!state.holyNimbusUsed)throw new RangeError('No hay uso de Halo sagrado que recuperar');return {...adjustPaladinSlot(input,state,-1,5),holyNimbusUsed:false};
}
export function paladinHaloSaveMode(sheet:CalculatedPaladin,source:HaloSaveSource):D20Mode{
 return sheet.holyNimbus.active&&(source==='fiend'||source==='undead')?'advantage':'normal';
}
