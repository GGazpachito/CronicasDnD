/** Tabla de progresión SRD 5.2.1, p. 28. Niveles 1–17 disponibles en el paso 158. */
import {proficiencyBonus} from './abilities';
export const BARBARIAN_IMPLEMENTED_MAX_LEVEL=17;
export const BARBARIAN_SUBCLASS={id:'berserker',name:'Senda del Berserker'} as const;
export function barbarianProgression(level:number){
 if(!Number.isInteger(level)||level<1||level>20)throw new RangeError('Nivel de Bárbaro inválido');
 return {level,implemented:level<=BARBARIAN_IMPLEMENTED_MAX_LEVEL,proficiencyBonus:proficiencyBonus(level),rageMaximum:level>=17?6:level>=12?5:level>=6?4:level>=3?3:2,rageDamage:level>=16?4:level>=9?3:2,masteryMaximum:level>=10?4:level>=4?3:2};
}
