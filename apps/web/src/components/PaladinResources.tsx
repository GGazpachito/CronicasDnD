'use client';
import {useState} from 'react';
import {calculatePaladin,spendPaladinLayOnHands,adjustPaladinLayOnHands,type GuidedPaladinInput,type PaladinState} from '../../../../packages/rules-engine/src/paladin';
export default function PaladinResources({input,state,onChange}:{input:GuidedPaladinInput;state:PaladinState;onChange:(state:PaladinState)=>void}){
 const sheet=calculatePaladin(input),[amount,setAmount]=useState(1),[message,setMessage]=useState(''),[error,setError]=useState('');
 const value=Math.min(amount,state.layOnHandsRemaining);
 function spend(target:'self'|'other'|'poison'){
  try{const points=target==='poison'?5:value;onChange(spendPaladinLayOnHands(input,state,points,target));setMessage(target==='poison'?'5 puntos gastados para eliminar Envenenado.':`${points} PG ${target==='self'?'recuperados':'de curación para otra criatura'}.`);setError('');}catch(e){setError(e instanceof Error?e.message:'No se pudo gastar el recurso');}
 }
 function restore(){try{onChange(adjustPaladinLayOnHands(input,state,1));setMessage('');setError('');}catch(e){setError(e instanceof Error?e.message:'No se pudo recuperar el punto');}}
 return <div className="overview-panel-note"><div className="spell-diamond-line"><div className="spell-diamond-label"><strong>Imposición de manos</strong><span>{state.layOnHandsRemaining}/{sheet.layOnHandsMaximum} PG</span></div><div className="spell-diamonds" aria-hidden="true">{Array.from({length:sheet.layOnHandsMaximum},(_,i)=><span key={i} className={`spell-diamond${i<state.layOnHandsRemaining?' is-available':''}`}><span/></span>)}</div></div>
 <label className="field"><span>PG que gastar</span><select value={value} disabled={state.layOnHandsRemaining===0} onChange={e=>setAmount(Number(e.target.value))}>{state.layOnHandsRemaining===0?<option value={0}>0</option>:Array.from({length:state.layOnHandsRemaining},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label>
 <div className="overview-quick-actions"><button type="button" disabled={!value||value>sheet.maximumHitPoints-state.hitPointsCurrent} onClick={()=>spend('self')}>Curarme</button><button type="button" disabled={!value} onClick={()=>spend('other')}>Curar a otro</button><button type="button" disabled={state.layOnHandsRemaining<5} onClick={()=>spend('poison')}>Eliminar Envenenado · 5</button><button type="button" disabled={state.layOnHandsRemaining===sheet.layOnHandsMaximum} onClick={restore}>Recuperar 1 punto</button></div><small>Acción adicional · toque · recuperación en descanso largo.</small>{message&&<p role="status">{message}</p>}{error&&<p role="alert" className="overview-dice-error">{error}</p>}</div>;
}
