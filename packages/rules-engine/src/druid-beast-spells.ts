/** Conjuros de bestia (SRD 5.2.1, p. 43). Avisos, no resolución de acciones.
 * Un resumen sin detalle de componentes no demuestra que sean gratuitos.
 */
import {DRUID_SRD_SPELL_IDS} from './druid-spell-list';
import {DRUID_LANDS,circleLandSpellIds} from './druid-circle-land';
export type BeastSpellAdvice = Readonly<{status:'allowed'|'restricted'|'review';message:string}>;
/** Componentes de coste indicado en el SRD 5.2.1: metadatos de restricción,
 * no una segunda ficha de conjuro. Encontrar familiar se incluye por Compañero salvaje. */
export const DRUID_RESTRICTED_MATERIALS:Readonly<Record<string,Readonly<{costGp:number;consumed:boolean;component:string}>>>=Object.freeze({
 protection_from_evil_and_good:{costGp:25,consumed:true,component:'agua bendita'},
 augury:{costGp:25,consumed:false,component:'instrumentos de adivinación marcados'},
 continual_flame:{costGp:50,consumed:true,component:'polvo de rubí'},
 revivify:{costGp:300,consumed:true,component:'diamante'},
 divination:{costGp:25,consumed:true,component:'incienso'},
 stoneskin:{costGp:100,consumed:true,component:'polvo de diamante'},
 awaken:{costGp:1000,consumed:true,component:'ágata'},
 greater_restoration:{costGp:100,consumed:true,component:'polvo de diamante'},
 planar_binding:{costGp:1000,consumed:true,component:'joya'},
 reincarnate:{costGp:1000,consumed:true,component:'aceites raros'},
 scrying:{costGp:1000,consumed:false,component:'foco de adivinación'},
 find_the_path:{costGp:100,consumed:false,component:'instrumentos de adivinación'},
 heroes_feast:{costGp:1000,consumed:true,component:'cuenco con gemas'},
 plane_shift:{costGp:250,consumed:false,component:'varilla metálica bifurcada afinada a un plano'},
 symbol:{costGp:1000,consumed:true,component:'polvo de diamante'},
 shapechange:{costGp:1500,consumed:false,component:'diadema de jade'},
 true_resurrection:{costGp:25000,consumed:true,component:'diamantes'},
 find_familiar:{costGp:10,consumed:true,component:'incienso'},
});
// Las tablas SRD de Druida, pp. 44–46, identifican las M específicas.
// Los materiales de coste indicado prevalecen; las dotes ajenas siguen siendo conservadoras.
const ORDINARY=new Set<string>([...DRUID_SRD_SPELL_IDS,...DRUID_LANDS.flatMap(land=>circleLandSpellIds(land,9))]);
export function druidBeastSpellAdvice(level:number,transformed:boolean,spell:{id:string;components?:string}):BeastSpellAdvice|undefined{
 if(!transformed)return undefined;
 if(level<18)return {status:'restricted',message:'Forma salvaje: normalmente no puedes lanzar conjuros antes del nivel 18. Las tiradas son de consulta.'};
 const c=spell.components?.trim();
 const material=Object.hasOwn(DRUID_RESTRICTED_MATERIALS,spell.id)?DRUID_RESTRICTED_MATERIALS[spell.id]:undefined;
 if(material)return {status:'restricted',message:'Conjuros de bestia: '+material.component+' ('+material.costGp.toLocaleString('es-ES')+' po o más; '+(material.consumed?'se consume':'no se consume')+'). No puedes lanzar este conjuro con sus componentes ordinarios en Forma salvaje.'+(spell.id==='find_familiar'?' Compañero salvaje exime de los materiales: consulta y confirma esa vía con la mesa.':'')};
 if(ORDINARY.has(spell.id))return {status:'allowed',message:'Conjuros de bestia: puedes lanzar este conjuro en Forma salvaje si cumples los demás requisitos.'};
 if(c&&/\b(?:gp|sp|cp|pp|ep|po|mp|pc|pe|pt)\b|consum(?:e|es|ed|ido|ida|idos|idas|en)\b/i.test(c))return {status:'restricted',message:'Conjuros de bestia: este conjuro requiere componentes con coste o consumidos; no se puede lanzar en Forma salvaje según la regla general.'};
 if(c&&/^[VS](?:\s*,\s*[VS])*$/i.test(c))return {status:'allowed',message:'Conjuros de bestia: puedes lanzar este conjuro en Forma salvaje si cumples los demás requisitos.'};
 return {status:'review',message:'Conjuros de bestia: verifica los componentes materiales en el SRD; solo se permiten los que no tienen coste indicado ni se consumen. La ficha puede estar resumida.'};
}
