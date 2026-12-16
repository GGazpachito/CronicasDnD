'use client';
import {useState} from 'react';
import {dismissBarbarianRelentless,rollBarbarianRelentless, type GuidedBarbarianInput,type BarbarianState} from '../../../../packages/rules-engine/src/barbarian';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
export default function BarbarianRelentlessPanel({input,state,mode,onChange,onError}:{input:GuidedBarbarianInput;state:BarbarianState;mode:D20Mode;onChange:(state:BarbarianState)=>void;onError:(message:string)=>void}){
 const [result,setResult]=useState<ReturnType<typeof rollBarbarianRelentless>|null>(null);
 if(input.level<11)return null;
 function roll(){try{const next=rollBarbarianRelentless(input,state,mode);setResult(next);onChange(next.state);onError('');}catch(e){onError(e instanceof Error?e.message:'No se pudo tirar Furia implacable');}}
 return <div className="overview-panel-note" aria-label="Furia implacable"><div className="barbarian-resource-row"><strong>Furia implacable</strong><small>CD {state.relentlessDC??10} · salvación CON</small></div>
 {state.relentlessPending?<><p>Has caído a 0 PG durante Furia. Si no has muerto instantáneamente, puedes intentar la salvación para quedarte en {input.level*2} PG y continuar en Furia.</p><div className="overview-roll-actions"><button type="button" className="overview-roll-button" onClick={roll}>Tirar salvación</button><button type="button" className="overview-roll-button" onClick={()=>{try{onChange(dismissBarbarianRelentless(input,state));setResult(null);onError('');}catch(e){onError(e instanceof Error?e.message:'No se pudo descartar');}}}>Descartar</button></div></>:<small>Al caer a 0 PG durante Furia aparece la opción. La CD sube 5 por intento y se reinicia al descansar.</small>}
 {result&&!state.relentlessPending&&state.relentlessDC===result.dc+5&&<p role="status">Última salvación: {result.roll.dice.join(' / ')} → {result.roll.chosen} {result.roll.modifier>=0?'+':''}{result.roll.modifier} = <strong>{result.roll.total}</strong> (CD {result.dc}) · {result.success?'Éxito: Furia continúa.':'Fallo: 0 PG.'}</p>}
 </div>;
}
