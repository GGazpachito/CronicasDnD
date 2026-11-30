'use client';
import {useState} from 'react';
import {druidBestiaryBeasts,druidShapeAdvice,wildShapeLimits,type DruidState,type GuidedDruidInput} from '../../../../packages/rules-engine/src/druid';
import CreatureStatBlock from './CreatureStatBlock';

type Props=Readonly<{input:GuidedDruidInput;state:DruidState;onKnownForms:(ids:readonly string[])=>void;
 onTransform:(id:string)=>void;onEnd:()=>void;onShortRest:()=>void;onLongRest:()=>void;onAdjustUses:(delta:-1|1)=>void}>;

/** Pestaña adicional del Druida; la criatura se consulta en Bestiario por ID.
 * Seleccionar una ficha NO gasta un uso. La transformación requiere pulsar.
 */
export default function DruidWildShapePanel({input,state,onKnownForms,onTransform,onEnd,onShortRest,onLongRest,onAdjustUses}:Props){
 const beasts=druidBestiaryBeasts(),limits=wildShapeLimits(input.level);
 const known=input.knownForms??[];
 const [selectedId,setSelectedId]=useState(known[0]??beasts[0]?.id??'');
 const [replaceId,setReplaceId]=useState(known[0]??'');
 const [message,setMessage]=useState('');
 const selected=beasts.find(entry=>entry.id===selectedId)??beasts[0];
 const active=state.wildShape.activeShapeId?beasts.find(entry=>entry.id===state.wildShape.activeShapeId):undefined;
 const advice=selected?druidShapeAdvice(input.level,selected):[];
 function run(action:()=>void,ok:string){try{action();setMessage(ok);}catch(e){setMessage(e instanceof Error?e.message:'No se pudo completar la acción');}}
 function replaceKnown(id:string){
  if(known.includes(id)){setMessage('Esta forma ya está entre las conocidas.');return;}
  if(!known.includes(replaceId)){setMessage('Selecciona una de tus formas conocidas para sustituirla.');return;}
  run(()=>onKnownForms(known.map(current=>current===replaceId?id:current)),'Forma conocida sustituida. Guarda la hoja cuando termines.');
 }
 return <section className="bestiary-content" aria-label="Forma salvaje del Druida">
  <div className="bestiary-page-heading"><div><span className="eyebrow">DRUIDA · FORMA SALVAJE</span><h2>Transformaciones</h2><p>Consulta cualquier Bestia del bestiario. Solo una transformación confirmada consume un uso; tu personaje conserva sus PG, características mentales, lenguas y dotes.</p></div></div>
  <section className="panel" aria-label="Usos de Forma salvaje">
   <h3>Cargas de Forma salvaje</h3>
   <p><strong>{state.wildShape.remaining} / {limits.maximum}</strong> disponibles · Recuperas 1 tras descanso corto y todas tras descanso largo.</p>
   <div className="spell-diamonds" role="group" aria-label="Cargas restantes">{Array.from({length:limits.maximum},(_,i)=><span key={i} className={`spell-diamond${i<state.wildShape.remaining?' is-available':''}`} title={i<state.wildShape.remaining?'Disponible':'Gastada'}><span/></span>)}</div>
   <div className="character-header-actions"><button type="button" disabled={state.wildShape.remaining===0} onClick={()=>run(()=>onAdjustUses(-1),'Se ha gastado manualmente un uso.')}>− Gastar 1</button><button type="button" disabled={state.wildShape.remaining===limits.maximum} onClick={()=>run(()=>onAdjustUses(1),'Se ha recuperado manualmente un uso.')}>+ Recuperar 1</button></div>
   <div className="character-header-actions"><button type="button" onClick={()=>run(onShortRest,'Has recuperado hasta un uso tras descanso corto.')}>Descanso corto</button><button type="button" onClick={()=>run(onLongRest,'Usos y ranuras restablecidos tras descanso largo.')}>Descanso largo</button></div>
   {active?<p role="status" className="level-wizard-ok">Forma activa: <strong>{active.name}</strong> · PG temporales del personaje: {state.temporaryHitPoints} <button type="button" onClick={()=>run(onEnd,'Has recuperado tu forma natural.')}>Volver a forma natural</button></p>:<p className="muted-note">Actualmente estás en tu forma natural.</p>}
   {message&&<p role="status" className="muted-note">{message}</p>}
  </section>
  <div className="bestiary-layout">
   <section className="panel bestiary-catalog">
    <h3>Animales del bestiario</h3>
    <p className="muted-note">Conoces {known.length}/{limits.known} formas. VD máximo {limits.maxChallengeRating}; {limits.fly?'el vuelo está permitido':'las formas voladoras se desbloquean en nivel 8'}.</p>
    <label className="field"><span>Forma que quieres consultar</span><select value={selected?.id??''} onChange={event=>setSelectedId(event.target.value)}>{beasts.map(entry=><option key={entry.id} value={entry.id}>{entry.name} · VD {entry.sheet.challengeRating}</option>)}</select></label>
    {selected&&<>
      <p className="muted-note">{known.includes(selected.id)?'✓ Forma conocida: puedes transformarte.':'Forma no conocida: puedes consultar su ficha, o intercambiarla por una que ya conozcas.'}</p>
      {!known.includes(selected.id)&&<div className="field"><label htmlFor="druid-replace-known">Sustituir una forma conocida</label><select id="druid-replace-known" value={known.includes(replaceId)?replaceId:known[0]??''} onChange={event=>setReplaceId(event.target.value)}>{known.map(id=><option key={id} value={id}>{beasts.find(entry=>entry.id===id)?.name??id}</option>)}</select><button type="button" onClick={()=>replaceKnown(selected.id)}>Aprender {selected.name} en su lugar</button></div>}
      {advice.length>0&&<div className="play-warning" role="note"><strong>Reglas SRD para esta forma:</strong><ul>{advice.map(reason=><li key={reason}>{reason}</li>)}</ul><p>Consulta con tu director de juego si quieres permitir una excepción; la ficha puede inspeccionarse igualmente.</p></div>}
      <button type="button" className="primary" disabled={!known.includes(selected.id)} onClick={()=>run(()=>onTransform(selected.id),`Transformación confirmada en ${selected.name}.`)}>Transformarme en {selected.name}</button>
      {!known.includes(selected.id)&&<p className="muted-note">Aprende la forma mediante el selector anterior antes de transformarte.</p>}
    </>}
    <p className="muted-note">Las formas conocidas pueden revisarse después de un descanso largo; tu director de juego determina qué cambios están disponibles. El programa no sustituye sus decisiones.</p>
   </section>
   <section className="bestiary-details" aria-label="Ficha del animal seleccionado">
    {selected&&<><p className="muted-note">Bloque original de {selected.name} tomado del mismo catálogo del Bestiario. En Forma salvaje conservas tus PG, INT/SAB/CAR, competencias y rasgos; obtienes PG temporales iguales a tu nivel de Druida.</p><CreatureStatBlock key={selected.id} sheet={selected.sheet} readOnly/></>}
   </section>
  </div>
 </section>;
}
