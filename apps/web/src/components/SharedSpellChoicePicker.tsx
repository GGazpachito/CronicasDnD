'use client';

import {useState} from 'react';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import type {WizardSpellRule} from '../../../../packages/rules-engine/src/wizard-spell-details';
import WizardSpellDetails from './WizardSpellDetails';

type Props=Readonly<{
 title:string;spells:readonly WizardSpellRule[];selectedIds:readonly string[];required:number;
 onToggle:(id:string,selected:boolean)=>void;characterLevel:number;spellAttackBonus:number;mode?:D20Mode;
 explanation?:string;
 recommendedIds?:readonly string[];
}>;

/** Selector de creación y subida: fichas originales del catálogo y reglas a un clic.
 * Los avisos son orientativos: la validación del personaje ocurre al confirmar.
 */
export default function SharedSpellChoicePicker({title,spells,selectedIds,required,onToggle,characterLevel,spellAttackBonus,mode='normal',explanation,recommendedIds}:Props){
 const [query,setQuery]=useState('');
 const [showAll,setShowAll]=useState(false);
 const term=query.trim().toLocaleLowerCase('es');
 const filtered=spells.filter(spell=>(!recommendedIds||showAll||recommendedIds.includes(spell.id)||selectedIds.includes(spell.id))&&(!term||`${spell.name} ${spell.school} ${spell.description}`.toLocaleLowerCase('es').includes(term)));
 return <fieldset className="level-wizard-fieldset shared-choice-picker">
  <legend>{title}</legend>
  <p className="shared-choice-count" role="status">Seleccionados <strong>{selectedIds.length} / {required}</strong> {selectedIds.length===required?'✓':selectedIds.length>required?'· Revisa las elecciones adicionales':'· Faltan elecciones'}</p>
  {explanation&&<p className="level-wizard-explanation">{explanation}</p>}{recommendedIds&&<><p className="muted-note">Las cantidades y listas son orientativas. Puedes conservar cualquier elección conocida por el catálogo.</p><label><input type="checkbox" checked={showAll} onChange={event=>setShowAll(event.target.checked)}/> Mostrar también conjuros fuera de las recomendaciones</label></>}
  <label className="field"><span>Buscar por nombre, escuela o efecto</span><input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Buscar conjuro..."/></label>
  <div className="shared-choice-list">
   {filtered.length===0&&<p className="muted-note">No se han encontrado conjuros con ese filtro.</p>}
   {filtered.map(spell=><article key={spell.id} className={`wizard-spell-entry shared-choice-entry${selectedIds.includes(spell.id)?' is-selected':''}`}>
    <div className="wizard-spell-entry-top"><div><h4>{spell.name}</h4><small>{spell.level===0?'Truco':`Nivel ${spell.level}`} · {spell.school}{spell.ritual?' · Ritual':''}</small></div>
     <label className="wizard-spell-entry-check"><input type="checkbox" checked={selectedIds.includes(spell.id)} onChange={event=>onToggle(spell.id,event.target.checked)}/><span>Elegir</span></label>
    </div>
    <p className="shared-choice-summary">{spell.description.length>210?`${spell.description.slice(0,210).trimEnd()}…`:spell.description}</p>
    <WizardSpellDetails spell={spell} characterLevel={characterLevel} spellAttackBonus={spellAttackBonus} mode={mode} readOnly/>
   </article>)}
  </div>
 </fieldset>;
}
