'use client';
import {useState} from 'react';
import {druidWildCompanionForms,druidResourceSlots,type DruidState,type GuidedDruidInput} from '../../../../packages/rules-engine/src/druid';
import CreatureStatBlock from './CreatureStatBlock';

type Props=Readonly<{input:GuidedDruidInput;state:DruidState;onSummon:(id:string,resource:'wild_shape'|number)=>void;onPresence:(present:boolean)=>void;onDismiss:()=>void}>;
export default function DruidWildCompanionPanel({input,state,onSummon,onPresence,onDismiss}:Props){
 const forms=druidWildCompanionForms();
 const [selectedId,setSelectedId]=useState(forms[0]?.id??'');
 const [selectedResource,setSelectedResource]=useState('wild_shape');
 const [message,setMessage]=useState('');
 const slots=druidResourceSlots(input.level,state).filter(slot=>!slot.spent);
 const resources=[...(state.wildShape.remaining>0?[{id:'wild_shape',label:'Un uso de Forma salvaje'}]:[]),...slots.map(slot=>({id:String(slot.index),label:`Ranura de nivel ${slot.level} · ${slot.source==='ordinary'?`ordinaria ${slot.index+1}`:slot.source==='archdruid'?'Archidruida':'Resurgimiento salvaje'}`}))];
 const resource=resources.some(item=>item.id===selectedResource)?selectedResource:resources[0]?.id??'';
 const active=forms.find(entry=>entry.id===state.wildCompanion?.formId);
 function run(action:()=>void,ok:string){try{action();setMessage(ok);}catch(e){setMessage(e instanceof Error?e.message:'No se pudo completar la acción');}}
 if(input.level<2)return null;
 return <section className="panel overview-panel" aria-label="Compañero salvaje"><h3>Compañero salvaje · nivel 2</h3>
  <p>Registra la invocación cuando la confirmes en mesa. Es un familiar feérico sin coste de componentes materiales; desaparece tras un descanso largo. No ocupa una ficha manual ni puede atacar.</p>
  <p className="muted-note">Solo un familiar a la vez. Si ya tienes uno por otro rasgo, acuerda el cambio en mesa. Su actuación, posición, daño y comunicación siguen siendo manuales.</p>
  {state.wildShape.activeShapeId&&<p className="muted-note">Estás transformado: comprueba las restricciones de lanzamiento con la mesa antes de confirmar la invocación.</p>}
  <label className="field"><span>Forma del familiar</span><select value={selectedId} onChange={event=>setSelectedId(event.target.value)}>{forms.map(form=><option key={form.id} value={form.id}>{form.name} · VD {form.sheet.challengeRating}</option>)}</select></label>
  <label className="field"><span>Recurso que vas a gastar</span><select value={resource} onChange={event=>setSelectedResource(event.target.value)} disabled={!resources.length}>{resources.length?resources.map(item=><option key={item.id} value={item.id}>{item.label}</option>):<option value="">Sin recursos disponibles</option>}</select></label>
  <button type="button" className="overview-roll-button" disabled={!resource||!selectedId} onClick={()=>run(()=>onSummon(selectedId,resource==='wild_shape'?'wild_shape':Number(resource)),'Invocación registrada y recurso consumido.')}>Confirmar invocación / cambio de forma</button>
  {active&&<><p role="status">Familiar: {active.name} · {state.wildCompanion?.dismissed?'retirado temporalmente':'presente'}</p><button type="button" onClick={()=>run(()=>onPresence(Boolean(state.wildCompanion?.dismissed)),'Presencia actualizada.')}>{state.wildCompanion?.dismissed?'Hacerlo reaparecer':'Retirar temporalmente'}</button> <button type="button" onClick={()=>{if(window.confirm('¿Registrar la desaparición definitiva del familiar?'))run(onDismiss,'Familiar retirado.');}}>Registrar desaparición definitiva</button>
  {!state.wildCompanion?.dismissed&&<CreatureStatBlock key={active.id} readOnly referenceNote="Plantilla del familiar feérico. Los PG son de referencia; registra manualmente su desaparición si llega a 0." sheet={{...active.sheet,id:`wild-companion:${active.id}`,name:`${active.name} · familiar`,creatureType:'Feérico',attacks:[],notes:'No puede atacar. Puede actuar normalmente dentro de las demás reglas de Encontrar familiar.'}}/>}</>}
  {message&&<p role="status">{message}</p>}
 </section>;
}
