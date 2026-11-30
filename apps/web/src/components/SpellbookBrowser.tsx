'use client';

import {useMemo,useState} from 'react';
import Link from 'next/link';
import {SHARED_SPELL_RULES,SHARED_CLASS_SPELL_LISTS} from '../../../../packages/rules-engine/src/shared-spell-catalog';
import WizardSpellDetails from './WizardSpellDetails';

const CLASS_LISTS=SHARED_CLASS_SPELL_LISTS;
const SCHOOLS:Record<string,string>={abjuration:'Abjuración',conjuration:'Conjuración',divination:'Adivinación',enchantment:'Encantamiento',evocation:'Evocación',illusion:'Ilusión',necromancy:'Nigromancia',transmutation:'Transmutación'};
const LEVELS=[0,1,2,3,4,5,6,7,8,9];
const PAGE_SIZE=24;
const classSets=new Map(CLASS_LISTS.map(list=>[list.id,new Set(list.spellIds)]));

/** Índice de consulta: las mismas instancias de fichas que usa SpellLibraryPanel. */
export default function SpellbookBrowser(){
 const [query,setQuery]=useState('');
 const [classId,setClassId]=useState('all');
 const [level,setLevel]=useState('all');
 const [school,setSchool]=useState('all');
 const [ritualsOnly,setRitualsOnly]=useState(false);
 const [limit,setLimit]=useState(PAGE_SIZE);
 const filtered=useMemo(()=>{
  const term=query.trim().toLocaleLowerCase('es');
  return SHARED_SPELL_RULES.filter(spell=>{
   if(classId!=='all'&&!classSets.get(classId)?.has(spell.id))return false;
   if(level!=='all'&&spell.level!==Number(level))return false;
   if(school!=='all'&&spell.school!==school)return false;
   if(ritualsOnly&&!spell.ritual)return false;
   return !term||`${spell.name} ${spell.description} ${spell.id}`.toLocaleLowerCase('es').includes(term);
  });
 },[query,classId,level,school,ritualsOnly]);
 const shown=filtered.slice(0,limit);
 function update<T>(setter:(value:T)=>void,value:T){setter(value);setLimit(PAGE_SIZE);}
 return <main className="app-shell spellbook-page">
  <header className="topbar"><Link href="/" className="brand"><span className="brand-mark">D20</span><div><strong>CrónicasDnD</strong><span>Biblioteca maestra · SRD 5.2.1</span></div></Link><Link href="/" className="overview-link">Volver al inicio</Link></header>
  <div className="spellbook-content">
   <header className="bestiary-page-heading"><div><span className="eyebrow">REFERENCIA TRANSVERSAL</span><h1>Libro de conjuros</h1><p>Un único catálogo para todas las clases. Cada ficha se consulta desde la misma base que utiliza la hoja del personaje, sin duplicar reglas ni alterar cómo se aprenden o preparan los conjuros.</p></div></header>
   <section className="panel spellbook-filters" aria-label="Filtros del libro de conjuros">
    <div className="spellbook-filter-grid">
     <label className="field"><span>Buscar por nombre o efecto</span><input type="search" value={query} onChange={event=>update(setQuery,event.target.value)} placeholder="Ej. Detectar magia, fuego, curación..."/></label>
     <label className="field"><span>Lista de clase</span><select value={classId} onChange={event=>update(setClassId,event.target.value)}><option value="all">Todas las listas</option>{CLASS_LISTS.map(list=><option key={list.id} value={list.id}>{list.label} ({list.spellIds.length})</option>)}</select></label>
     <label className="field"><span>Nivel</span><select value={level} onChange={event=>update(setLevel,event.target.value)}><option value="all">Todos los niveles</option>{LEVELS.map(n=><option key={n} value={n}>{n===0?'Trucos':`Nivel ${n}`}</option>)}</select></label>
     <label className="field"><span>Escuela</span><select value={school} onChange={event=>update(setSchool,event.target.value)}><option value="all">Todas las escuelas</option>{Object.entries(SCHOOLS).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
    </div>
    <div className="spellbook-filter-footer"><label className="spellbook-ritual"><input type="checkbox" checked={ritualsOnly} onChange={event=>update(setRitualsOnly,event.target.checked)}/> Solo rituales</label><button type="button" className="equipment-secondary-button" onClick={()=>{setQuery('');setClassId('all');setLevel('all');setSchool('all');setRitualsOnly(false);setLimit(PAGE_SIZE);}}>Limpiar filtros</button></div>
   </section>
   <div className="spellbook-results-heading" role="status"><strong>{filtered.length} conjuros encontrados</strong><span>De {SHARED_SPELL_RULES.length} fichas únicas · Mostrando {shown.length}</span></div>
   {shown.length===0?<section className="panel"><p>No hay conjuros que cumplan estos filtros.</p></section>:<div className="spellbook-grid">{shown.map(spell=>{
    const lists=CLASS_LISTS.filter(list=>classSets.get(list.id)?.has(spell.id));
    return <article className="panel spellbook-entry" key={spell.id}><div className="spellbook-entry-header"><div><span className="eyebrow">{spell.level===0?'TRUCO':`NIVEL ${spell.level}`} · {SCHOOLS[spell.school]??spell.school}</span><h2>{spell.name}</h2></div>{spell.ritual&&<span className="spellbook-ritual-badge">Ritual</span>}</div>
      <div className="spellbook-class-badges" aria-label="Listas de conjuros">{lists.map(list=><span key={list.id}>{list.label}</span>)}</div>
      <WizardSpellDetails spell={spell} characterLevel={1} spellAttackBonus={0} mode="normal" readOnly/>
    </article>;
   })}</div>}
   {shown.length<filtered.length&&<div className="spellbook-load-more"><button type="button" onClick={()=>setLimit(n=>n+PAGE_SIZE)}>Mostrar otros {Math.min(PAGE_SIZE,filtered.length-shown.length)} conjuros</button></div>}
   <p className="muted-note spellbook-footnote">La lista solo muestra fichas de conjuros ya modeladas. Las listas de clase se ampliarán sin crear copias de los conjuros existentes; Guerrero usa la magia concedida por sus rasgos de origen, no una lista propia de clase.</p>
  </div>
 </main>;
}
