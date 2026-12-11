/** Tabla de referencia SRD 5.2.1, pp. 49–52. Solo el nivel 1 es jugable en el paso 126. */
import {proficiencyBonus} from './abilities';
export const MONK_IMPLEMENTED_MAX_LEVEL=1 as const;
export const MONK_SUBCLASS={id:'open_hand',name:'Guerrero de la Mano Abierta',levels:[3,6,11,17]} as const;
const FEATURES=[
 ['Artes marciales','Defensa sin armadura'],
 ['Concentración del Monje','Movimiento sin armadura','Metabolismo extraordinario'],
 ['Desviar ataques','Subclase: Guerrero de la Mano Abierta','Técnica de la Mano Abierta'],
 ['Mejora de característica o dote','Caída lenta'],
 ['Ataque adicional','Golpe aturdidor'],
 ['Golpes potenciados','Plenitud corporal'],
 ['Evasión'],['Mejora de característica o dote'],['Movimiento acrobático'],
 ['Concentración intensificada','Autorrestauración'],['Paso veloz'],['Mejora de característica o dote'],
 ['Desviar energía'],['Superviviente disciplinado'],['Concentración perfecta'],['Mejora de característica o dote'],
 ['Palma vibrante'],['Defensa superior'],['Beneficio épico o dote'],['Cuerpo y mente'],
] as const;
export function monkProgression(level:number){
 const proficiency=proficiencyBonus(level);
 return {level,proficiencyBonus:proficiency,martialArtsDie:level>=17?12:level>=11?10:level>=5?8:6,
  focusMaximum:level===1?0:level,unarmoredMovement:level>=18?30:level>=14?25:level>=10?20:level>=6?15:level>=2?10:0,
  features:FEATURES.slice(0,level).flatMap((features,index)=>features.map((name,i)=>({id:`monk:${index+1}:${i}`,name,level:index+1}))),
  subclass:level>=3?MONK_SUBCLASS.id:undefined,implemented:level<=MONK_IMPLEMENTED_MAX_LEVEL};
}
