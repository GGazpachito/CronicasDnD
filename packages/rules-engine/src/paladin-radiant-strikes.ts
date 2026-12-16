/** Paso 147. Golpes radiantes (SRD 5.2.1, pp. 16, 55). */
import {WEAPON_STATS} from './attacks';
import type {SheetAttackProfile} from './basic-weapon-profile';
import {rollDie} from './dice';
export function paladinRadiantStrikeDice(level:number,profile:Pick<SheetAttackProfile,'weaponId'>,critical:boolean):number{
 return level>=11&&(profile.weaponId==='unarmed'||WEAPON_STATS[profile.weaponId].kind==='melee')?(critical?2:1):0;
}
export function rollPaladinRadiantStrikes(level:number,profile:Pick<SheetAttackProfile,'weaponId'>,critical:boolean,draw:(sides:number)=>number=rollDie){
 const count=paladinRadiantStrikeDice(level,profile,critical);
 if(!count)return undefined;
 const dice=Array.from({length:count},()=>draw(8));
 if(dice.some(d=>!Number.isInteger(d)||d<1||d>8))throw new RangeError('Resultado de Golpes radiantes inválido');
 return {dice,bonus:0,total:dice.reduce((a,b)=>a+b,0),formula:`${count}d8`,critical};
}
