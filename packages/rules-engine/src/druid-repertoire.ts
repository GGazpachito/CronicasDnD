/** Paso 124: repertorio editable y reglas orientativas. No concede ranuras. */
import type {GuidedDruidInput} from './druid';
import type {RuleAdvisory} from './rule-advisories';
import {DRUID_SPELL_IDS,sharedSpellRule} from './shared-spell-catalog';

const PREPARED=[4,5,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22] as const;
const unique=(ids:readonly string[])=>[...new Set(ids)];
const classIds=new Set<string>(DRUID_SPELL_IDS);
export function druidMagicLimits(level:number,order:GuidedDruidInput['primalOrder']){
 if(!Number.isInteger(level)||level<1||level>20)throw new RangeError('Nivel de Druida inválido');
 return {cantrips:(order==='magician'?3:2)+(level>=4?1:0)+(level>=10?1:0),prepared:PREPARED[level-1]!,maxSlotLevel:Math.min(9,Math.ceil(level/2))};
}
/** Los preparados de un guardado antiguo constituyen el repertorio inicial.
 * El catálogo completo sigue disponible para aprendizaje. Las concesiones son una vista, no se copian al input. */
export function druidLearnedSpellIds(input:Pick<GuidedDruidInput,'learnedSpellIds'|'preparedIds'>):readonly string[]{
 return unique([...(input.learnedSpellIds??[]),...input.preparedIds]);
}
export function druidSpellSelection(input:Pick<GuidedDruidInput,'learnedSpellIds'|'preparedIds'|'cantripIds'|'excludedGrantedLearnedIds'|'excludedGrantedPreparedIds'>,automaticIds:readonly string[]=[]){
 const grantedLearned=automaticIds.filter(id=>!input.excludedGrantedLearnedIds?.includes(id));
 const grantedPrepared=grantedLearned.filter(id=>!input.excludedGrantedPreparedIds?.includes(id));
 return {learnedIds:unique([...input.cantripIds,...druidLearnedSpellIds(input),...grantedLearned]),preparedIds:unique([...input.cantripIds,...input.preparedIds,...grantedPrepared])};
}
/** Aprende/olvida y prepara/desprepara de forma independiente. Los trucos aprendidos están listos para usar. */
export function editDruidSpellSelection(input:GuidedDruidInput,id:string,kind:'learned'|'prepared',checked:boolean,automaticIds:readonly string[]=[]):GuidedDruidInput{
 const rule=sharedSpellRule(id);
 if(!rule||typeof checked!=='boolean'||(kind!=='learned'&&kind!=='prepared'))throw new RangeError('Selección de conjuro inválida');
 const update=(ids:readonly string[],include:boolean)=>include?unique([...ids,id]):ids.filter(value=>value!==id);
 if(automaticIds.includes(id)){
  const unlearned=input.excludedGrantedLearnedIds??[],unprepared=input.excludedGrantedPreparedIds??[];
  const forget=kind==='learned'||rule.level===0;
  const excludedGrantedLearnedIds=forget?update(unlearned,!checked):checked?update(unlearned,false):unlearned;
  const excludedGrantedPreparedIds=forget&&checked&&rule.level>0?unprepared:update(unprepared,!checked);
  // La excepción se registra aparte: no convierte una concesión en elección ordinaria.
  const result={...input,excludedGrantedLearnedIds,excludedGrantedPreparedIds};
  if(checked)return result;
  if(rule.level===0)return {...result,cantripIds:update(input.cantripIds,false)};
  return {...result,preparedIds:update(input.preparedIds,false),...(forget?{learnedSpellIds:update(druidLearnedSpellIds(input),false)}:{learnedSpellIds:druidLearnedSpellIds(input)})};
 }
 if(rule.level===0)return {...input,cantripIds:update(input.cantripIds,checked)};
 const learned=druidLearnedSpellIds(input);
 if(kind==='learned')return {...input,learnedSpellIds:update(learned,checked),preparedIds:checked?input.preparedIds:update(input.preparedIds,false)};
 return {...input,learnedSpellIds:checked?update(learned,true):learned,preparedIds:update(input.preparedIds,checked)};
}
export function druidSpellAdvisories(input:Pick<GuidedDruidInput,'level'|'primalOrder'|'cantripIds'|'preparedIds'|'learnedSpellIds'|'excludedGrantedLearnedIds'|'excludedGrantedPreparedIds'>,automaticIds:readonly string[]=[]):readonly RuleAdvisory[]{
 const limits=druidMagicLimits(input.level,input.primalOrder),out:RuleAdvisory[]=[];
 const add=(id:string,summary:string,explanation:string)=>out.push({id:`druid:magic:${id}`,summary,explanation,source:'SRD 5.2.1'});
 if(input.cantripIds.length!==limits.cantrips)add('cantrips','Número orientativo de trucos',`El SRD recomienda ${limits.cantrips}; has elegido ${input.cantripIds.length}. Puedes guardar esta selección.`);
 if(input.preparedIds.length!==limits.prepared)add('prepared','Número orientativo de preparados',`El SRD indica ${limits.prepared} preparados ordinarios; has elegido ${input.preparedIds.length}. Los concedidos por rasgos son adicionales. Puedes guardar esta selección.`);
 const ids=unique([...input.cantripIds,...druidLearnedSpellIds(input)]);
 const names=(values:readonly string[])=>values.map(id=>sharedSpellRule(id)?.name??id).join(', ');
 const foreign=ids.filter(id=>!classIds.has(id));
 if(foreign.length)add('class','Conjuros fuera de la lista del Druida',`Elecciones acordadas en mesa: ${names(foreign)}. No se bloquean por pertenecer a otra lista.`);
 const higher=ids.filter(id=>(sharedSpellRule(id)?.level??0)>limits.maxSlotLevel);
 if(higher.length)add('level','Conjuros de nivel superior a las ranuras',`${names(higher)}. Elegirlos no concede ranuras ni autoriza su lanzamiento por sí solo.`);
 const excluded=unique([...(input.excludedGrantedLearnedIds??[]),...(input.excludedGrantedPreparedIds??[])]).filter(id=>automaticIds.includes(id));
 if(excluded.length)add('grants','Concesiones de rasgos modificadas',`El SRD las mantiene disponibles: ${names(excluded)}. Has acordado una excepción manual.`);
 return out;
}
