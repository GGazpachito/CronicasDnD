/** Conjuros de bestia (SRD 5.2.1, p. 43). Avisos, no resolución de acciones.
 * Un resumen sin detalle de componentes no demuestra que sean gratuitos.
 */
import {DRUID_SRD_SPELL_IDS} from './druid-spell-list';
import {DRUID_LANDS,circleLandSpellIds} from './druid-circle-land';
export type BeastSpellAdvice = Readonly<{status:'allowed'|'restricted'|'review';message:string}>;
const RESTRICTED=new Set(['augury','continual_flame','find_familiar','protection_from_evil_and_good','revivify','stoneskin','divination','awaken','greater_restoration','planar_binding','reincarnate','scrying','find_the_path','heroes_feast','plane_shift','symbol','true_resurrection','shapechange']);
// Las tablas SRD de Druida, pp. 44–46, identifican las M específicas.
// Las entradas de RESTRICTED prevalecen; las de dotes ajenas siguen siendo conservadoras.
const ORDINARY=new Set<string>([...DRUID_SRD_SPELL_IDS,...DRUID_LANDS.flatMap(land=>circleLandSpellIds(land,9))]);
export function druidBeastSpellAdvice(level:number,transformed:boolean,spell:{id:string;components?:string}):BeastSpellAdvice|undefined{
 if(!transformed)return undefined;
 if(level<18)return {status:'restricted',message:'Forma salvaje: normalmente no puedes lanzar conjuros antes del nivel 18. Las tiradas son de consulta.'};
 const c=spell.components?.trim();
 if(RESTRICTED.has(spell.id)||c&&/\b(?:gp|sp|cp|pp|ep|po|mp|pc|pe|pt)\b|consum(?:e|es|ed|ido|ida|idos|idas|en)\b/i.test(c))return {status:'restricted',message:'Conjuros de bestia: este conjuro requiere componentes con coste o consumidos; no se puede lanzar en Forma salvaje según la regla general.'};
 if(ORDINARY.has(spell.id)||c&&/^[VS](?:\s*,\s*[VS])*$/i.test(c))return {status:'allowed',message:'Conjuros de bestia: puedes lanzar este conjuro en Forma salvaje si cumples los demás requisitos.'};
 return {status:'review',message:'Conjuros de bestia: verifica los componentes materiales en el SRD; solo se permiten los que no tienen coste indicado ni se consumen. La ficha puede estar resumida.'};
}
