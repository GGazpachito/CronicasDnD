'use client';
import {useState} from 'react';
import {druidBestiaryBeasts,druidWildShapeDurationHours,type DruidTemporaryHpChoice,druidEffectiveDamageResistances,druidResourceSlots,druidShapeAdvice,wildShapeLimits,type DruidState,type GuidedDruidInput,type DruidWildEquipment,type DruidEquipmentDisposition} from '../../../../packages/rules-engine/src/druid';
import DruidPrimalStrikePanel from './DruidPrimalStrikePanel';
import {projectDruidActiveForm} from '../../../../packages/rules-engine/src/druid-active-form';
import {ABILITIES} from '../../../../packages/rules-engine/src/abilities';
import {SKILLS,SKILL_NAMES} from '../../../../packages/rules-engine/src/proficiencies';
import CreatureStatBlock from './CreatureStatBlock';
import SharedDefensesPanel from './SharedDefensesPanel';
import {druidNaturesWard} from '../../../../packages/rules-engine/src/druid-circle-land';

type Props=Readonly<{input:GuidedDruidInput;state:DruidState;onKnownForms:(ids:readonly string[])=>void;
 onTransform:(id:string,temporaryChoice:DruidTemporaryHpChoice)=>void;onEnd:()=>void;onShortRest:()=>void;onLongRest:()=>void;onAdjustUses:(delta:-1|1)=>void;
 onResurgeShape?:(slotIndex:number)=>void;onResurgeSlot?:()=>void;onInitiativeRolled?:()=>void;onEquipmentChange:(choice:Pick<DruidWildEquipment,'armor'|'shield'>)=>void}>;

/** Pestaña adicional del Druida; la criatura se consulta en Bestiario por ID.
 * Seleccionar una ficha NO gasta un uso. La transformación requiere pulsar.
 */
export default function DruidWildShapePanel({input,state,onKnownForms,onTransform,onEnd,onShortRest,onLongRest,onAdjustUses,onResurgeShape,onResurgeSlot,onInitiativeRolled,onEquipmentChange}:Props){
 const beasts=druidBestiaryBeasts(),limits=wildShapeLimits(input.level);
 const known=input.knownForms??[];
 const [selectedId,setSelectedId]=useState(known[0]??beasts[0]?.id??'');
 const [temporaryChoice,setTemporaryChoice]=useState<DruidTemporaryHpChoice>('best');
 const [replaceId,setReplaceId]=useState(known[0]??'');
 const [message,setMessage]=useState('');
 const [selectedSpendSlot,setSelectedSpendSlot]=useState(0);
 const selected=beasts.find(entry=>entry.id===selectedId)??beasts[0];
 const ward=druidNaturesWard(input.level,input.circleLand);
 const active=state.wildShape.activeShapeId?beasts.find(entry=>entry.id===state.wildShape.activeShapeId):undefined;
 const effective=projectDruidActiveForm(input,state);
 const advice=selected?druidShapeAdvice(input.level,selected):[];
 const ratings=[...new Set(beasts.map(entry=>entry.sheet.challengeRating))];
 const resources=druidResourceSlots(input.level,state);
 const spendable=resources.filter(slot=>!slot.spent).map(slot=>slot.index);
 const spendSlot=spendable.includes(selectedSpendSlot)?selectedSpendSlot:spendable[0]??-1;
 const slotLabel=(index:number)=>{const slot=resources.find(item=>item.index===index)!;return slot.source==='ordinary'?`Nivel ${slot.level} · ranura ${resources.filter(item=>item.source==='ordinary'&&item.level===slot.level&&item.index<=index).length}`:`Nivel ${slot.level} · adicional de ${slot.source==='archdruid'?'Archidruida':'Resurgimiento salvaje'}`;};
 function run(action:()=>void,ok:string){try{action();setMessage(ok);}catch(e){setMessage(e instanceof Error?e.message:'No se pudo completar la acción');}}
 function replaceKnown(id:string){
  if(known.includes(id)){setMessage('Esta forma ya está entre las conocidas.');return;}
  const actualReplaceId=known.includes(replaceId)?replaceId:known[0];
  if(!actualReplaceId){setMessage('Selecciona una de tus formas conocidas para sustituirla.');return;}
  run(()=>onKnownForms(known.map(current=>current===actualReplaceId?id:current)),'Forma conocida sustituida. Guarda la hoja cuando termines.');
 }
 return <section className="druid-wild-shape" aria-label="Forma salvaje del Druida">
  <header className="druid-wild-heading"><span className="eyebrow">DRUIDA · FORMA SALVAJE</span><h2>Transformaciones</h2><p>Consulta el bestiario, elige una forma conocida y confirma si quieres transformarte. Seleccionar una ficha nunca consume una carga.</p></header>
  <section className="panel druid-wild-resources" aria-label="Usos de Forma salvaje">
   <div className="druid-wild-resource-summary"><div><span className="eyebrow">CARGAS DISPONIBLES</span><strong className="druid-wild-counter">{state.wildShape.remaining} <small>/ {limits.maximum}</small></strong><p>Una tras descanso corto · Todas tras descanso largo</p></div>
    <div className="spell-diamonds" role="group" aria-label="Cargas restantes">{Array.from({length:limits.maximum},(_,i)=><span key={i} className={`spell-diamond${i<state.wildShape.remaining?' is-available':''}`} title={i<state.wildShape.remaining?'Disponible':'Gastada'}><span/></span>)}</div>
   </div>
   <div className="druid-wild-resource-actions"><div className="druid-wild-action-group"><span>Ajuste manual</span><button type="button" disabled={state.wildShape.remaining===0} onClick={()=>run(()=>onAdjustUses(-1),'Se ha gastado manualmente un uso.')}>− Gastar 1</button><button type="button" disabled={state.wildShape.remaining===limits.maximum} onClick={()=>run(()=>onAdjustUses(1),'Se ha recuperado manualmente un uso.')}>+ Recuperar 1</button></div>
    <div className="druid-wild-action-group"><span>Recuperación</span><button type="button" onClick={()=>run(onShortRest,'Has recuperado hasta un uso tras descanso corto.')}>Descanso corto</button><button type="button" onClick={()=>run(onLongRest,'Usos y ranuras restablecidos tras descanso largo.')}>Descanso largo</button></div>
   </div>
   <div className="druid-wild-active">{active?<><span role="status">Forma activa: <strong>{active.name}</strong> · PG temporales: {state.temporaryHitPoints}</span><button type="button" onClick={()=>setSelectedId(active.id)}>Ver ficha efectiva</button><button type="button" onClick={()=>run(onEnd,'Has recuperado tu forma natural.')}>Volver a forma natural</button></>:<span>Forma actual: <strong>Natural</strong></span>}</div>
   {effective&&<section className="druid-wild-resurgence" aria-label="Equipo durante Forma salvaje"><h3>Equipo durante la transformación</h3><p className="muted-note">Declara qué ocurre con la armadura y el escudo equipados. Solo selecciona «Llevado» si el director confirma que la forma puede utilizarlos; el equipo no cambia de tamaño. No se modifica el inventario natural. Al cambiar de forma, vuelve a declarar el equipo; recoge manualmente lo que dejes en el suelo.</p>
    <div className="druid-resurgence-actions">
     <label className="field"><span>Armadura · {effective.equipment.armorName}</span><select disabled={!effective.equipment.armorId} value={effective.equipment.armor} onChange={event=>run(()=>onEquipmentChange({armor:event.target.value as DruidEquipmentDisposition,shield:effective.equipment.shield}),'Equipo de la forma actualizado.')}><option value="merged">Fusionada / no aplicada</option><option value="dropped">En el suelo</option><option value="worn">Llevada (confirmada por DJ)</option></select></label>
     <label className="field"><span>Escudo · {effective.equipment.shieldAvailable?'equipado':'no equipado'}</span><select disabled={!effective.equipment.shieldAvailable} value={effective.equipment.shield} onChange={event=>run(()=>onEquipmentChange({armor:effective.equipment.armor,shield:event.target.value as DruidEquipmentDisposition}),'Equipo de la forma actualizado.')}><option value="merged">Fusionado / no aplicado</option><option value="dropped">En el suelo</option><option value="worn">Llevado (confirmado por DJ)</option></select></label>
    </div><p role="status">CA efectiva de la forma: <strong>{effective.equipment.armorClass}</strong>.</p>{effective.equipment.warnings.map(warning=><p key={warning} className="muted-note">{warning}</p>)}<p className="muted-note">La CA usa la fórmula base más favorable, escudo confirmado y cobertura del Santuario si corresponde. Armas, objetos mágicos y demás efectos se adjudican en mesa.</p>
   </section>}
   <p className="muted-note">Duración de cada transformación: hasta {druidWildShapeDurationHours(input.level)} horas de juego. Termina al agotarse el tiempo, quedar incapacitado, morir o volver voluntariamente a tu forma natural (acción adicional). Una nueva transformación sustituye la anterior. La pérdida de PG temporales no termina Forma salvaje; tampoco rompe por sí sola la concentración. El tiempo y las condiciones se confirman en mesa.</p>
   {active&&state.hitPointsCurrent===0&&<p role="note" className="play-warning">Estás a 0 PG: si la mesa confirma incapacitación o muerte, termina la forma con el control superior. Los PG temporales no recuperan la consciencia.</p>}
   {input.level>=5&&<section className="druid-wild-resurgence" aria-label="Resurgimiento salvaje"><h3>Resurgimiento salvaje · nivel 5</h3><p className="muted-note">Elige la ranura que gastas y confirma cada intercambio. Una vez por turno, si te quedan cero usos de Forma salvaje, puedes gastar una ranura disponible para recuperar un uso. Una vez por descanso largo puedes gastar un uso de Forma salvaje para crear una ranura adicional de nivel 1, aunque todas las ordinarias estén disponibles.</p>
    <div className="druid-resurgence-actions"><div><label className="field"><span>Ranura disponible que gastarás</span><select value={spendSlot} onChange={event=>setSelectedSpendSlot(Number(event.target.value))} disabled={!spendable.length}>{spendable.length?spendable.map(index=><option key={index} value={index}>{slotLabel(index)}</option>):<option value={-1}>No hay ranuras disponibles</option>}</select></label><button type="button" disabled={state.wildShape.remaining!==0||spendSlot<0||!onResurgeShape} onClick={()=>run(()=>onResurgeShape?.(spendSlot),'Intercambio confirmado: una ranura gastada y un uso de Forma salvaje recuperado.')}>Gastar ranura → recuperar Forma salvaje</button></div>
     <div><button type="button" disabled={state.wildShape.remaining===0||Boolean(state.wildResurgenceSlotRestored)||!onResurgeSlot} onClick={()=>run(()=>onResurgeSlot?.(),'Intercambio confirmado: una Forma salvaje gastada y una ranura adicional de nivel 1 creada.')}>Gastar Forma salvaje → crear ranura 1</button>{state.wildResurgenceSlotSpent!==undefined&&<p className="muted-note">Ranura adicional: {state.wildResurgenceSlotSpent?'gastada':'disponible'}. Gestiona su gasto en Hechizos.</p>}</div>
    </div><p className="muted-note">Creación diaria de ranura: <strong>{state.wildResurgenceSlotRestored?'usada · vuelve tras descanso largo':'disponible'}</strong>. Los intercambios no se ejecutan sin pulsar.</p>
   </section>}
   {message&&<p role="status" className="druid-wild-message">{message}</p>}
  </section>
  <div className="bestiary-layout druid-wild-layout">
   <section className="panel bestiary-catalog druid-wild-picker">
    <div className="druid-wild-picker-title"><h3>Elegir animal</h3><span>{known.length} / {limits.known} conocidas</span></div>
    <p className="muted-note">★ Indica que conoces esa forma y puedes usarla. Máximo orientativo: VD {limits.maxChallengeRating}; {limits.fly?'vuelo permitido':'sin vuelo hasta nivel 8'}.</p>
    <label className="field"><span>Forma que quieres consultar</span><select value={selected?.id??''} onChange={event=>setSelectedId(event.target.value)}>{ratings.map(rating=><optgroup key={rating} label={`VD ${rating}${rating==='1/2'?' · nivel 4':rating==='1'?' · nivel 8':''}`}>{beasts.filter(entry=>entry.sheet.challengeRating===rating).map(entry=><option key={entry.id} value={entry.id}>{entry.name}{known.includes(entry.id)?' ★':''} · VD {entry.sheet.challengeRating}</option>)}</optgroup>)}</select></label>
    {selected&&<>
      <p className={`druid-wild-known-status${known.includes(selected.id)?' is-known':''}`}>{known.includes(selected.id)?'★ Forma conocida · Disponible para transformarse':'☆ Forma no conocida · Puedes consultar su ficha'}</p>
      {!known.includes(selected.id)&&<div className="druid-wild-replace"><label className="field" htmlFor="druid-replace-known"><span>Sustituir una forma conocida</span><select id="druid-replace-known" value={known.includes(replaceId)?replaceId:known[0]??''} onChange={event=>setReplaceId(event.target.value)}>{known.map(id=><option key={id} value={id}>{beasts.find(entry=>entry.id===id)?.name??id}</option>)}</select></label><button type="button" onClick={()=>replaceKnown(selected.id)}>Aprender {selected.name} en su lugar</button></div>}
      {advice.length>0&&<div className="play-warning" role="note"><strong>Reglas SRD para esta forma:</strong><ul>{advice.map(reason=><li key={reason}>{reason}</li>)}</ul><p>Consulta con tu director de juego si quieres permitir una excepción; la ficha puede inspeccionarse igualmente.</p></div>}
      {known.includes(selected.id)&&state.temporaryHitPoints>0&&state.temporaryHitPoints!==input.level&&<label className="field"><span>PG temporales al transformarte (no se suman)</span><select value={temporaryChoice} onChange={event=>setTemporaryChoice(event.target.value as DruidTemporaryHpChoice)}><option value="best">Conservar el mayor valor</option><option value="keep">Conservar los actuales ({state.temporaryHitPoints})</option><option value="replace">Aceptar los nuevos ({input.level})</option></select></label>}
      <button type="button" className="primary druid-wild-transform" disabled={!known.includes(selected.id)||state.wildShape.remaining===0} onClick={()=>run(()=>onTransform(selected.id,temporaryChoice),`Transformación confirmada en ${selected.name}.`)}>Transformarme en {selected.name}</button>
    </>}
    <p className="muted-note druid-wild-rule-note">Las formas conocidas pueden revisarse después de un descanso largo, según las reglas y lo acordado con el director de juego.</p>
   </section>
   <section className="bestiary-details druid-wild-preview" aria-label="Ficha del animal seleccionado">
    {selected&&<><p className="muted-note">{effective&&active?.id===selected.id?`Valores derivados de la forma activa de ${input.name}.`:`Bloque original de ${selected.name} tomado del mismo catálogo del Bestiario.`} En Forma salvaje conservas tus PG, INT/SAB/CAR, competencias y rasgos; obtienes PG temporales iguales a tu nivel de Druida.</p>{effective&&active?.id===selected.id?<CreatureStatBlock key={`active:${selected.id}`} sheet={effective.sheet} readOnly referenceNote="Proyección de la forma activa; PG del Druida, CA según equipo y cobertura confirmados." checks={{initiative:effective.initiative,savingThrows:ABILITIES.map(ability=>({label:ability,modifier:effective.savingThrows[ability]})),skills:SKILLS.map(skill=>({label:SKILL_NAMES[skill],modifier:effective.skillBonuses[skill]}))}} onInitiativeRolled={onInitiativeRolled}/>:<CreatureStatBlock key={selected.id} sheet={selected.sheet} readOnly/>}{active?.id===selected.id&&<SharedDefensesPanel damageResistances={druidEffectiveDamageResistances(input,state)} conditionImmunities={ward.conditionImmunities} source="Protecciones del Druida conservadas durante Forma salvaje"/>}{active?.id===selected.id&&input.epicBoon?.id==='truesight'&&<p className="level-wizard-choice-info">Visión verdadera: 60 pies (beneficio épico).</p>}{active?.id===selected.id&&input.level>=14&&state.sanctuary?.inside&&<p className="level-wizard-choice-info"><strong>Santuario activo · cobertura media:</strong> +2 a CA y salvaciones de Destreza de la forma activa, cuando corresponda. El ajuste se incluye en la proyección efectiva; no modifica el Bestiario.</p>}{input.elementalFury==='primal_strike'&&active?.id===selected.id&&<DruidPrimalStrikePanel key={input.level} level={input.level}/>}</>}
   </section>
  </div>
 </section>;
}
