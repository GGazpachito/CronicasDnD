/** Proyección pasiva de las invocaciones sobre cada truco elegido.
 * La hoja ofrece tiradas y bonificadores, nunca decide objetivos, impactos,
 * empujes ni consumo de recursos por el jugador.
 */
import type {WarlockInvocationId,WarlockInvocationOption} from './warlock';
import {warlockSpellRule} from './warlock-spells';

export type WarlockCantripEffect=Readonly<{
 cantripId:string;
 agonizing:boolean;
 damageBonus:number;
 rangeFeet?:number;
 repelling:boolean;
 notes:readonly string[];
}>;

/** Las invocaciones sin parámetros en guardados anteriores se aplicaban a
 * Descarga sobrenatural. Las elecciones nuevas toman su truco por posición.
 */
export function warlockCantripEffect(input:Readonly<{level:number;invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[]}>,cantripId:string,charismaModifier:number):WarlockCantripEffect{
 const has=(id:WarlockInvocationId)=>input.invocations.some((chosen,index)=>chosen===id&&
  (input.invocationOptions?.[index]?.cantripId??'eldritch_blast')===cantripId);
 const agonizing=has('agonizing_blast');
 const spear=has('eldritch_spear');
 const repelling=has('repelling_blast');
 const baseRange=warlockSpellRule(cantripId)?.range??'';
 const rangeMatch=/^(\d+)\s*(?:feet|pies)$/i.exec(baseRange);
 const rangeFeet=spear&&rangeMatch?Number(rangeMatch[1])+30*input.level:undefined;
 const notes:string[]=[];
 if(agonizing)notes.push(`Descarga agonizante: añade tu modificador de Carisma (${charismaModifier>=0?'+':''}${charismaModifier}) a cada tirada de daño de este truco.`);
 if(spear)notes.push(`Lanza sobrenatural: el alcance aumenta 30 pies por nivel de Brujo (${30*input.level} pies adicionales).`);
 if(repelling)notes.push('Descarga repelente: si impactas con el truco, puedes empujar hasta 10 pies a una criatura Grande o menor; decide el desplazamiento con tu mesa.');
 if(agonizing&&cantripId==='true_strike')notes.push('Golpe certero: el daño se tira con el arma; aplica el bono de Descarga agonizante a esa tirada de arma.');
 return {cantripId,agonizing,damageBonus:agonizing?charismaModifier:0,...(rangeFeet!==undefined?{rangeFeet}:{}),repelling,notes};
}
