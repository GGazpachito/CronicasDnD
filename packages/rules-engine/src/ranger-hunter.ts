/** Paso 173. Cazador, SRD 5.2.1 p. 61. La mesa confirma objetivos y turnos. */
import {rollAttackDamagePart} from './attack-damage';
import {WEAPON_STATS} from './attacks';
import type {SheetAttackProfile} from './basic-weapon-profile';
import type {CalculatedRanger} from './ranger';
export const HUNTER_PREY={
 colossus_slayer:{name:'Matador de colosos',description:'Al impactar con un arma a una criatura que ya haya perdido PG, añade 1d8 del tipo de daño del arma una vez por turno.'},
 horde_breaker:{name:'Rompehordas',description:'Una vez en cada uno de tus turnos, al atacar con un arma puedes atacar con esa misma arma a otra criatura a 5 pies o menos del objetivo original, dentro del alcance del arma y a la que no hayas atacado este turno.'},
} as const;
export type HunterPrey=keyof typeof HUNTER_PREY;
export function validateHunterPrey(value:unknown):HunterPrey{
 if(typeof value!=='string'||!Object.hasOwn(HUNTER_PREY,value))throw new RangeError('Elige una opción válida de Presa del cazador');return value as HunterPrey;
}
export function rollHunterColossusDamage(sheet:CalculatedRanger,weapon:SheetAttackProfile['weaponId'],damageType:string,critical=false,draw?:(sides:number)=>number){
 if(sheet.subclass!=='hunter'||sheet.hunterPrey!=='colossus_slayer'||weapon==='unarmed'||!Object.hasOwn(WEAPON_STATS,weapon)||typeof damageType!=='string'||!damageType.trim())throw new RangeError('Matador de colosos requiere un impacto con arma y la opción activa');
 return rollAttackDamagePart({type:damageType,count:1,sides:8,bonus:0,fixed:0},critical,draw);
}
