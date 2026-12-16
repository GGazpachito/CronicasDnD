/** Tabla de progresión SRD 5.2.1, p. 28. Solo nivel 1 disponible en el paso 152. */
import {proficiencyBonus} from './abilities';
export const BARBARIAN_IMPLEMENTED_MAX_LEVEL=1;
export const BARBARIAN_SUBCLASS={id:'berserker',name:'Senda del Berserker'} as const;
export function barbarianProgression(level:number){
 if(!Number.isInteger(level)||level<1||level>20)throw new RangeError('Nivel de Bárbaro inválido');
 return {level,implemented:level<=BARBARIAN_IMPLEMENTED_MAX_LEVEL,proficiencyBonus:proficiencyBonus(level),rageMaximum:level>=17?6:level>=12?5:level>=6?4:level>=3?3:2,rageDamage:level>=16?4:level>=9?3:2,masteryMaximum:level>=10?4:level>=4?3:2};
}
