'use client';
import {useId,useState} from 'react';
import type {WizardSpellRule} from '../../../../packages/rules-engine/src/wizard-spell-details';
import styles from './CompactSpellPicker.module.css';
const schools:Record<string,string>={abjuration:'Abjuración',conjuration:'Conjuración',divination:'Adivinación',enchantment:'Encantamiento',evocation:'Evocación',illusion:'Ilusión',necromancy:'Nigromancia',transmutation:'Transmutación'};
const school=(s:string)=>schools[s.toLowerCase()]??s;
const normalize=(s:string)=>s.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
/** Conserva la ficha maestra y completa los campos de consulta omitidos en ella. */
export function spellChoiceRule(fallback:WizardSpellRule,canonical:WizardSpellRule|undefined):WizardSpellRule{
 if(!canonical)return fallback;return {...canonical,castingTime:canonical.castingTime??fallback.castingTime,range:canonical.range??fallback.range,components:canonical.components??fallback.components,duration:canonical.duration??fallback.duration};
}
export function SpellChoiceDetails({spell}:{spell:WizardSpellRule}){
 const meta=[['Lanzamiento',spell.castingTime],['Alcance',spell.range],['Componentes',spell.components],['Duración',spell.duration]].filter(([,v])=>v);
 return <div className={styles.detail}><p>{spell.description}</p>{meta.length>0&&<dl>{meta.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}{spell.rolls.length>0&&<p className={styles.dice}>{spell.rolls.map(r=>`${r.label}: ${r.formula}`).join(' · ')}</p>}</div>;
}
/** Selección compacta: consultar detalles nunca marca ni desmarca un conjuro. */
export default function CompactSpellPicker({rules,selected,onChange,reference,lockedIds=[],strict=false,title='Conjuros preparados'}:{rules:readonly WizardSpellRule[];selected:readonly string[];onChange:(ids:string[])=>void;reference:number;lockedIds?:readonly string[];strict?:boolean;title?:string}){
 const id=useId(),[query,setQuery]=useState(''),[expanded,setExpanded]=useState<string|null>(null);
 const visible=rules.filter(s=>normalize(`${s.name} ${school(s.school)} ${s.description}`).includes(normalize(query.trim())));
 return <div className={styles.picker} role="group" aria-label={title}>
  <div className={styles.heading}><span><strong>{selected.length}/{reference}</strong> {strict?'elegidos':'ordinarios · referencia'}</span>{lockedIds.length>0&&<small>{lockedIds.length} adicional(es) por rasgo</small>}</div>
  <label className={styles.search} htmlFor={`${id}-search`}><span>Buscar conjuro</span><input id={`${id}-search`} type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nombre, escuela o efecto"/></label>
  {selected.length>0&&<p className={styles.selected}>Elegidos: {selected.map(value=>rules.find(s=>s.id===value)?.name??value).join(' · ')}</p>}
  <div className={styles.list}>
   {visible.length===0&&<p className={styles.empty}>No hay coincidencias.</p>}
   {visible.map((spell,index)=>{const locked=lockedIds.includes(spell.id),checked=locked||selected.includes(spell.id),open=expanded===spell.id;const detailsId=`${id}-details-${index}`;return <div key={spell.id} className={styles.item}>
    <div className={styles.row}>
     <label className={styles.choice}><input type="checkbox" checked={checked} disabled={locked||strict&&!checked&&selected.length>=reference} onChange={e=>onChange(e.target.checked?[...selected,spell.id]:selected.filter(s=>s!==spell.id))}/><span><strong>{spell.name}</strong><small>{spell.level===0?'Truco':`N. ${spell.level}`} · {school(spell.school)}{locked?' · Siempre preparado':''}</small></span></label>
     <button type="button" className={styles.info} aria-expanded={open} aria-controls={detailsId} aria-label={`${open?'Ocultar':'Ver'} información de ${spell.name}`} onClick={()=>setExpanded(open?null:spell.id)}>{open?'Ocultar':'Ver'}</button>
    </div><div id={detailsId} hidden={!open}>{open&&<SpellChoiceDetails spell={spell}/>}</div>
   </div>;})}
  </div>
 </div>;
}
