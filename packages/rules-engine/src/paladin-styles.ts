/** Elecciones de nivel 2 del Paladín; SRD 5.2.1, pp. 38, 54, 87–88. */
export const PALADIN_FIGHTING_STYLES={
 archery:{name:'Tiro con arco',description:'+2 a las tiradas de ataque con armas a distancia.'},
 defense:{name:'Defensa',description:'+1 a la CA mientras llevas armadura.'},
 great_weapon_fighting:{name:'Combate con arma a dos manos',description:'En daño con arma cuerpo a cuerpo a dos manos (A dos manos o Versátil), puedes tratar los dados de 1 y 2 como 3.'},
 two_weapon_fighting:{name:'Combate con dos armas',description:'Añade el modificador de característica al daño del ataque adicional de la propiedad Ligera.'},
 blessed_warrior:{name:'Guerrero bendecido',description:'Dos trucos de Clérigo a elección; usan Carisma. Al subir de nivel de Paladín puedes cambiar uno.'},
} as const;
export type PaladinFightingStyle=keyof typeof PALADIN_FIGHTING_STYLES;
export const BLESSED_WARRIOR_CANTRIPS=['guidance','light','mending','resistance','sacred_flame','spare_the_dying','thaumaturgy'] as const;
export function validatePaladinStyle(style:unknown,cantrips:unknown){
 if(typeof style!=='string'||!Object.hasOwn(PALADIN_FIGHTING_STYLES,style))throw new RangeError('Selecciona un estilo de combate válido');
 if(style==='blessed_warrior'){
  if(!Array.isArray(cantrips)||cantrips.length!==2||new Set(cantrips).size!==2||cantrips.some(id=>!(BLESSED_WARRIOR_CANTRIPS as readonly string[]).includes(id)))throw new RangeError('Guerrero bendecido: elige dos trucos distintos de Clérigo');
 }else if(cantrips!==undefined)throw new RangeError('Los trucos de Guerrero bendecido requieren ese estilo');
}
