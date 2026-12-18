/** Partes de daño de un ataque. Los dados se lanzan al confirmar; nunca se aplica daño a objetivos. */
import {rollDie} from './dice';
export type AttackDamagePart=Readonly<{type:string;count:number;sides:number;bonus:number;fixed:number}>;
export type AdditionalAttackDamage=Readonly<{label:string;count:number;sides:number;types:readonly string[];note:string}>;
export const PRIMAL_STRIKE_TYPES=['Frío','Fuego','Relámpago','Trueno'] as const;
export function primalStrikeDamage(count:number):AdditionalAttackDamage|undefined{
 if(!Number.isInteger(count)||count<0||count>2)throw new RangeError('Dados de Golpe primigenio inválidos');
 return count?{label:'Golpe primigenio',count,sides:8,types:PRIMAL_STRIKE_TYPES,note:'Una vez por turno propio al impactar. Tú confirmas el uso; no se gasta automáticamente.'}:undefined;
}
/** Formato de los bloques del Bestiario: 1d6+2 perforante + 1d4 veneno, o daño fijo. */
export function parseCreatureAttackDamage(text:string):readonly AttackDamagePart[]{
 if(typeof text!=='string'||text.length>250)throw new RangeError('Daño de criatura inválido');
 const chunks=text.trim().split(/\s+\+\s+/);
 return chunks.map(chunk=>{
  const match=/^(?:(\d{1,2})d(4|6|8|10|12|20|100)([+-]\d{1,3})?|(\d{1,3}))\s+([\p{L}][\p{L}\s-]*)$/u.exec(chunk.trim());
  if(!match)throw new RangeError('Daño no estructurado: consulta el bloque y resuélvelo en mesa');
  const count=Number(match[1]??0),sides=Number(match[2]??0),bonus=Number(match[3]??0),fixed=Number(match[4]??0);
  if(count>80||match[1]!==undefined&&count<1)throw new RangeError('Cantidad de dados inválida');
  return {type:match[5]!.trim(),count,sides,bonus,fixed};
 });
}
export function rollAttackDamagePart(part:AttackDamagePart,critical=false,draw:(sides:number)=>number=rollDie){
 const {count,sides,bonus,fixed}=part;
 if(!Number.isInteger(count)||count<0||count>80||count>0&&(!Number.isInteger(sides)||sides<2||sides>100)||!Number.isInteger(bonus)||!Number.isInteger(fixed)||fixed<0)throw new RangeError('Parte de daño inválida');
 const dice=Array.from({length:count*(critical?2:1)},()=>draw(sides));
 if(dice.some(value=>!Number.isInteger(value)||value<1||value>sides))throw new RangeError('Resultado de dado inválido');
 return {dice,bonus,fixedDamage:fixed,total:Math.max(0,dice.reduce((sum,n)=>sum+n,fixed)+bonus),formula:dice.length?`${dice.length}d${sides}`:'Fijo',critical};
}
export function rollAdditionalAttackDamage(spec:AdditionalAttackDamage|undefined,type:string,critical=false,draw:(sides:number)=>number=rollDie){
 if(!spec||!type)return undefined;
 if(!spec.types.includes(type))throw new RangeError('Tipo de daño adicional inválido');
 return rollAttackDamagePart({type,count:spec.count,sides:spec.sides,bonus:0,fixed:0},critical,draw);
}

/** El daño a un segundo objetivo no forma parte del total del impacto principal. */
export function primaryAttackDamageTotal(parts:readonly Readonly<{total:number;secondaryTarget?:boolean}>[]):number{
 return parts.reduce((sum,part)=>sum+(part.secondaryTarget?0:part.total),0);
}
