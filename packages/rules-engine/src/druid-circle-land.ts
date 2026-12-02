/** Círculo de la Tierra, SRD 5.2.1: elección del terreno tras descanso largo.
 * Solo se conceden en nivel 3 las tres fichas de su fila inicial.
 * Las de niveles posteriores quedan documentadas para progresión futura.
 */
export const CIRCLE_LAND_SPELLS={
 arid:{label:'Árido',description:'Poder de regiones secas, calor y espejismos.',level3:['blur','burning_hands','fire_bolt'],later:{5:['fireball'],7:['blight'],9:['wall_of_stone']}},
 polar:{label:'Polar',description:'Frío, niebla y dominio del hielo.',level3:['fog_cloud','hold_person','ray_of_frost'],later:{5:['sleet_storm'],7:['ice_storm'],9:['cone_of_cold']}},
 temperate:{label:'Templado',description:'Bosques, brisas y relámpagos.',level3:['misty_step','shocking_grasp','sleep'],later:{5:['lightning_bolt'],7:['freedom_of_movement'],9:['tree_stride']}},
 tropical:{label:'Tropical',description:'Vegetación exuberante, ácido y redes.',level3:['acid_splash','ray_of_sickness','web'],later:{5:['stinking_cloud'],7:['polymorph'],9:['insect_plague']}},
} as const;
export type DruidLand=keyof typeof CIRCLE_LAND_SPELLS;
export const DRUID_LANDS=Object.keys(CIRCLE_LAND_SPELLS) as DruidLand[];
export function isDruidLand(value:unknown):value is DruidLand{return typeof value==='string'&&Object.hasOwn(CIRCLE_LAND_SPELLS,value);}
/** Proyecta solo los conjuros del terreno desbloqueados por el nivel del personaje. */
export function circleLandSpellIds(land:DruidLand,level:number=3):readonly string[]{
 return [...CIRCLE_LAND_SPELLS[land].level3,...(level>=5?CIRCLE_LAND_SPELLS[land].later[5]:[]),...(level>=7?CIRCLE_LAND_SPELLS[land].later[7]:[])];
}
