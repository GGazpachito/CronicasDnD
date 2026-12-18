'use client';
import {ActiveSpellAttackSummary} from './SpellAttackEffects';

import {memo,useMemo,useState} from 'react';
import type {WizardSpellRule} from '../../../../packages/rules-engine/src/wizard-spell-details';
import type {WizardSpellSelection} from '../../../../packages/rules-engine/src/wizard-spell-library';
import type {D20Mode,D20Correction} from '../../../../packages/rules-engine/src/d20';
import {SHARED_CLASS_SPELL_LISTS,SHARED_SPELL_RULES} from '../../../../packages/rules-engine/src/shared-spell-catalog';
import WizardSpellDetails,{type SpellRollAdjustments} from './WizardSpellDetails';

export type SpellListFilter=Readonly<{id:string;label:string;spellIds:readonly string[]}>;
type Tab='prepared'|'learned'|'catalog';
const CATALOG_PAGE_SIZE=24;
type Props=Readonly<{
 rules:readonly WizardSpellRule[];
 /** Excepciones de presentación del personaje sin modificar el catálogo maestro. */
 catalogRuleOverrides?:readonly WizardSpellRule[];
 classLists:readonly SpellListFilter[];
 selection:WizardSpellSelection;
 limits:{cantrips:number;learnedMinimum:number;prepared:number};
 characterLevel:number;spellAttackBonus:number;spellSaveDC:number;mode:D20Mode;
 onLearned:(id:string,checked:boolean)=>void;
 onPrepared:(id:string,checked:boolean)=>void;
 /** Una sola interfaz para todas las clases: solo cambian reglas y permisos. */
 editable?:boolean;
 readOnlyDetails?:boolean;
 /** Trucos listos y dos controles independientes para el repertorio flexible. */
 flexibleRepertoire?:boolean;
 /** Cuando se proporciona, separa los preparados propios de los conjuros concedidos. */
 ordinaryPreparedIds?:readonly string[];
 grantedSpellIds?:readonly string[];
 editableForSpell?:(id:string)=>boolean;
 learnedLabel?:string;
 preparedLabel?:string;
 knownLabel?:string;
 note?:string;
 maxSlotLevel?:number;
 statsAvailable?:boolean;
 /** Bonificaciones pasivas opcionales por conjuro, independientes de la clase. */
 spellAdjustments?:Readonly<Record<string,SpellRollAdjustments>>;
 spellAttackBonuses?:Readonly<Record<string,number>>;
 d20Correction?:D20Correction;
}>;

/** Las acciones son inyectadas por la clase: la vista nunca decide cómo preparar/guardar. */
function SpellLibraryPanel({rules,catalogRuleOverrides,classLists,selection,limits,characterLevel,spellAttackBonus,spellSaveDC,mode,onLearned,onPrepared,
 editable=true,readOnlyDetails=false,flexibleRepertoire=false,ordinaryPreparedIds,grantedSpellIds=[],editableForSpell=()=>true,learnedLabel='Aprendidos',preparedLabel='Preparados',knownLabel='En el libro',note,maxSlotLevel,statsAvailable=true,spellAdjustments,spellAttackBonuses,d20Correction}:Props){
 const [tab,setTab]=useState<Tab>('prepared');
 const [query,setQuery]=useState('');
 const [classFilter,setClassFilter]=useState('all');
 const [levels,setLevels]=useState<number[]>([0,1,2,3,4,5,6,7,8,9]);
 const [displayLimit,setDisplayLimit]=useState(CATALOG_PAGE_SIZE);
 // El catálogo es global incluso cuando la clase solo recibe sus conjuros.
 // Los filtros particulares (p. ej. conjuros de origen) no alteran las fichas maestras.
 const catalogLists=useMemo(()=>[...SHARED_CLASS_SPELL_LISTS,...classLists.filter(list=>!SHARED_CLASS_SPELL_LISTS.some(shared=>shared.id===list.id))],[classLists]);
 const learned=new Set(selection.learnedIds),prepared=new Set(selection.preparedIds);
 const knownLeveled=rules.filter(spell=>spell.level>0&&learned.has(spell.id)).length;
 const cantrips=rules.filter(spell=>spell.level===0&&learned.has(spell.id)).length;
 const preparedCount=rules.filter(spell=>spell.level>0&&prepared.has(spell.id)).length;
 const referencePreparedCount=ordinaryPreparedIds?.length??preparedCount,referencePreparedLabel=ordinaryPreparedIds?'Preparados ordinarios':preparedLabel;
 const visible=(tab==='catalog'?SHARED_SPELL_RULES:rules).filter(spell=>{
  if(tab==='prepared'&&!prepared.has(spell.id)&&!(flexibleRepertoire&&spell.level===0&&learned.has(spell.id)))return false;
  if(tab==='learned'&&!learned.has(spell.id))return false;
  if(tab==='catalog'&&(!levels.includes(spell.level)||(classFilter!=='all'&&!catalogLists.find(list=>list.id===classFilter)?.spellIds.includes(spell.id))))return false;
  if(query.trim()&&!`${spell.name} ${spell.school} ${spell.description}`.toLocaleLowerCase('es').includes(query.trim().toLocaleLowerCase('es')))return false;
  return true;
 });
 const tabs:[Tab,string,string][]=[['prepared',flexibleRepertoire?`${preparedLabel} y trucos`:preparedLabel,String(preparedCount+(flexibleRepertoire?cantrips:0))],['learned',learnedLabel,String(knownLeveled+(flexibleRepertoire?cantrips:0))],['catalog','Todos los conjuros',String(SHARED_SPELL_RULES.length)]];
 const shown=tab==='catalog'?visible.slice(0,displayLimit).map(rule=>catalogRuleOverrides?.find(override=>override.id===rule.id)??rule):visible;
 return <section className="wizard-spell-library" aria-label="Biblioteca de conjuros compartida">
  <div className="stat-cards wizard-magic-stats">
   <div className="stat-card"><span>CD DE SALVACIÓN</span><strong>{statsAvailable?spellSaveDC:'—'}</strong><small>8 + competencia + característica mágica</small></div>
   <div className="stat-card"><span>ATAQUE MÁGICO</span><strong>{statsAvailable?`${spellAttackBonus>=0?'+':''}${spellAttackBonus}`:'—'}</strong><small>Referencia para las tiradas pertinentes</small></div>
   <div className="stat-card"><span>{referencePreparedLabel.toUpperCase()}</span><strong>{referencePreparedCount}<small> / {limits.prepared}</small></strong><small>{flexibleRepertoire?'Referencia orientativa, no límite':'Cantidad reglamentaria de la clase'}</small></div>
  </div>
  <div className="wizard-spell-summary"><span>Trucos conocidos: <strong>{cantrips} / {limits.cantrips}</strong></span><span>{knownLabel}: <strong>{knownLeveled}{editable&&ordinaryPreparedIds===undefined?` / ${limits.learnedMinimum} mínimo`:''}</strong></span><span>{referencePreparedLabel}: <strong>{referencePreparedCount} / {limits.prepared}</strong></span></div>
  <p className="muted-note">{note??(editable?'Los contadores son orientativos: puedes aprender y preparar tantos conjuros como desees. Las decisiones activas siguen bajo control del jugador.':'La selección se realiza en creación o subida de nivel. Consultar fichas o tirar dados no gasta ranuras ni lanza automáticamente conjuros.')}</p>
  <ActiveSpellAttackSummary/><div className="wizard-spell-tabbar" role="tablist" aria-label="Secciones de hechizos">{tabs.map(([id,label,count])=><button key={id} type="button" role="tab" aria-selected={tab===id} className={tab===id?'is-active':''} onClick={()=>{setTab(id);setQuery('');setDisplayLimit(CATALOG_PAGE_SIZE);}}>{label} <small>{count}</small></button>)}</div>
  <div className="wizard-spell-search"><label htmlFor="shared-spell-query">Buscar conjuro</label><input id="shared-spell-query" type="search" value={query} onChange={event=>{setQuery(event.target.value);setDisplayLimit(CATALOG_PAGE_SIZE);}} placeholder="Nombre, escuela o efecto..."/></div>
  {tab==='catalog'&&<div className="wizard-spell-filters"><fieldset><legend>Lista de clase · catálogo maestro</legend><label className="field"><span>Mostrar conjuros de</span><select value={classFilter} onChange={event=>{setClassFilter(event.target.value);setDisplayLimit(CATALOG_PAGE_SIZE);}}><option value="all">Todas las listas · {SHARED_SPELL_RULES.length} conjuros</option>{catalogLists.map(list=><option key={list.id} value={list.id}>{list.label} ({list.spellIds.length})</option>)}</select></label><small>La consulta no concede conjuros a ninguna clase. El Libro de conjuros del inicio muestra estas mismas fichas.</small></fieldset>
   <fieldset><legend>Nivel del conjuro</legend><div className="wizard-spell-level-filters">{Array.from({length:10},(_,n)=>n).map(level=><label key={level}><input type="checkbox" checked={levels.includes(level)} onChange={event=>{setLevels(prev=>event.target.checked?[...prev,level]:prev.filter(n=>n!==level));setDisplayLimit(CATALOG_PAGE_SIZE);}}/> {level===0?'Trucos':`N. ${level}`}</label>)}</div></fieldset>
  </div>}
  <div role="tabpanel" className="wizard-spell-list">
   {tab==='catalog'&&<p className="muted-note" role="status">{visible.length} conjuros coinciden con tus filtros. Mostrando {shown.length} del catálogo común.</p>}
   {visible.length===0?<p className="spells-empty">No hay conjuros que coincidan con estos filtros.</p>:shown.map(spell=><SpellSelectionCard key={spell.id} spell={spell} tab={tab} known={learned.has(spell.id)} ready={prepared.has(spell.id)} editable={editable&&editableForSpell(spell.id)} flexibleRepertoire={flexibleRepertoire} ordinaryPrepared={ordinaryPreparedIds?.includes(spell.id)} grantedByTrait={grantedSpellIds.includes(spell.id)} onLearned={onLearned} onPrepared={onPrepared} characterLevel={characterLevel} spellAttackBonus={spellAttackBonuses?.[spell.id]??spellAttackBonus} mode={mode} maxSlotLevel={maxSlotLevel??Math.floor((characterLevel+1)/2)} adjustments={spellAdjustments?.[spell.id]} readOnlyDetails={readOnlyDetails} d20Correction={d20Correction}/>)}
   {tab==='catalog'&&shown.length<visible.length&&<button type="button" className="equipment-secondary-button" onClick={()=>setDisplayLimit(current=>current+CATALOG_PAGE_SIZE)}>Mostrar otros {Math.min(CATALOG_PAGE_SIZE,visible.length-shown.length)} conjuros</button>}
  </div>
 </section>;
}

/** Mantiene filtros y resultados al alternar pestañas sin reconciliar de nuevo
 * todas las fichas cuando sus entradas siguen siendo idénticas. */
export default memo(SpellLibraryPanel);

type SpellCardProps=Readonly<{
 spell:WizardSpellRule;tab:Tab;known:boolean;ready:boolean;editable:boolean;flexibleRepertoire:boolean;ordinaryPrepared?:boolean;grantedByTrait:boolean;
 onLearned:(id:string,checked:boolean)=>void;onPrepared:(id:string,checked:boolean)=>void;
 characterLevel:number;spellAttackBonus:number;mode:D20Mode;maxSlotLevel:number;
 adjustments?:SpellRollAdjustments;
 readOnlyDetails?:boolean;
 d20Correction?:D20Correction;
}>;
function SpellSelectionCard({spell,tab,known,ready,editable,flexibleRepertoire,ordinaryPrepared,grantedByTrait,onLearned,onPrepared,characterLevel,spellAttackBonus,mode,maxSlotLevel,adjustments,readOnlyDetails,d20Correction}:SpellCardProps){
 const checked=tab==='catalog'?known:ready;
 return <article className="wizard-spell-entry">
  <div className="wizard-spell-entry-top"><div><h4>{spell.name}</h4><small>{spell.level===0?'Truco':`Nivel ${spell.level}`} · {spell.school} {spell.ritual?'· Ritual':''}</small></div>
   {ordinaryPrepared!==undefined?<div className="wizard-spell-entry-checks">{grantedByTrait&&<small>Concedido · siempre disponible</small>}{editable?<label className="wizard-spell-entry-check"><input type="checkbox" checked={ordinaryPrepared} onChange={event=>onPrepared(spell.id,event.target.checked)}/><span>Preparado ordinario</span></label>:!grantedByTrait&&<small>Solo consulta · no disponible para preparar</small>}</div>:flexibleRepertoire?<div className="wizard-spell-entry-checks">{grantedByTrait&&<small>Concedido por rasgo · disponible por regla SRD; editable como excepción</small>}{editable?<><label className="wizard-spell-entry-check"><input type="checkbox" checked={known} onChange={event=>onLearned(spell.id,event.target.checked)}/><span>{spell.level===0?'Truco aprendido':'Aprendido'}</span></label>{spell.level>0&&<label className="wizard-spell-entry-check"><input type="checkbox" checked={ready} onChange={event=>onPrepared(spell.id,event.target.checked)}/><span>Preparado</span></label>}</>:<small>Concedido por rasgo · siempre disponible</small>}</div>:<label className="wizard-spell-entry-check"><input type="checkbox" checked={checked} disabled={!editable} onChange={event=>tab==='catalog'?onLearned(spell.id,event.target.checked):onPrepared(spell.id,event.target.checked)}/><span>{tab==='catalog'?'Aprendido':'Preparado'}{editable?'':' (consulta)'}</span></label>}
  </div>
  {spell.level>maxSlotLevel&&<p className="muted-note">El personaje no dispone de ranuras de nivel {spell.level}. Consultar o elegir este conjuro no concede ranuras adicionales.</p>}
  <WizardSpellDetails spell={spell} characterLevel={characterLevel} spellAttackBonus={spellAttackBonus} mode={mode} adjustments={adjustments} readOnly={readOnlyDetails} d20Correction={d20Correction}/>
 </article>;
}
