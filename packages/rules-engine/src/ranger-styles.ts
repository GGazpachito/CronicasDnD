/** SRD 5.2.1 pp. 59, 87–88. Los cuatro estilos del catálogo marcial y Guerrero druídico. */
import {FIGHTING_STYLES} from './martial';
import {DRUID_SPELL_RULES} from './shared-spell-catalog';
export const RANGER_FIGHTING_STYLES={
 archery:{name:FIGHTING_STYLES.archery,description:'+2 al ataque con armas a distancia.'},
 defense:{name:FIGHTING_STYLES.defense,description:'+1 a la CA mientras llevas armadura.'},
 great_weapon_fighting:{name:FIGHTING_STYLES.great_weapon_fighting,description:'Con arma cuerpo a cuerpo a dos manos (A dos manos o Versátil), los dados de daño de 1 y 2 pueden tratarse como 3.'},
 two_weapon_fighting:{name:FIGHTING_STYLES.two_weapon_fighting,description:'Añade el modificador de característica al daño del ataque adicional de Ligera si aún no se suma.'},
 druidic_warrior:{name:'Guerrero druídico',description:'Dos trucos de Druida con Sabiduría; al subir de nivel de Explorador puedes sustituir uno.'},
} as const;
export type RangerFightingStyle=keyof typeof RANGER_FIGHTING_STYLES;
export const DRUIDIC_WARRIOR_RULES=DRUID_SPELL_RULES.filter(s=>s.level===0);
export const DRUIDIC_WARRIOR_IDS=DRUIDIC_WARRIOR_RULES.map(s=>s.id);
export function validateRangerStyle(style:unknown,cantrips:unknown){
 if(typeof style!=='string'||!Object.hasOwn(RANGER_FIGHTING_STYLES,style))throw new RangeError('Elige un estilo de combate válido');
 if(style==='druidic_warrior'){
  if(!Array.isArray(cantrips)||cantrips.length!==2||new Set(cantrips).size!==2||cantrips.some(id=>!DRUIDIC_WARRIOR_IDS.includes(id)))throw new RangeError('Guerrero druídico: elige dos trucos distintos de Druida');
 }else if(cantrips!==undefined)throw new RangeError('Los trucos requieren Guerrero druídico');
}
