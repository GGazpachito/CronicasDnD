'use client';
import {useState} from 'react';
import {calculatePaladin,type GuidedPaladinInput,type PaladinState} from '../../../../packages/rules-engine/src/paladin';
import {spendPaladinAbjureFoes} from '../../../../packages/rules-engine/src/paladin-level-nine-ten';
import {adjustPaladinChannelDivinity,spendPaladinDivineSense} from '../../../../packages/rules-engine/src/paladin-level-three';

export default function PaladinChannelResources({input,state,onChange}:{input:GuidedPaladinInput;state:PaladinState;onChange:(state:PaladinState)=>void}){
 const [message,setMessage]=useState(''),[error,setError]=useState('');
 const sheet=calculatePaladin(input),[targets,setTargets]=useState(1);
 const maximum=sheet.channelDivinityMaximum,remaining=state.channelDivinityRemaining??0;
 function activate(){try{onChange(spendPaladinDivineSense(input,state));setMessage('Se ha gastado un uso para Sentido divino. Resuelve la detección en mesa.');setError('');}catch(e){setError(e instanceof Error?e.message:'No se pudo gastar el recurso');}}
 function abjure(){try{onChange(spendPaladinAbjureFoes(input,state,Math.min(targets,sheet.abjureFoesMaximum)));setMessage(`Abjurar enemigos: ${Math.min(targets,sheet.abjureFoesMaximum)} objetivos, salvación SAB CD ${sheet.spellSaveDC}.`);setError('');}catch(e){setError(e instanceof Error?e.message:'No se pudo gastar el recurso');}}
 function restore(){try{onChange(adjustPaladinChannelDivinity(input,state,1));setMessage('Uso recuperado manualmente.');setError('');}catch(e){setError(e instanceof Error?e.message:'No se pudo recuperar el recurso');}}
 if(input.level<3)return null;
 return <div className="overview-panel-note"><div className="spell-diamond-line"><div className="spell-diamond-label"><strong>Canalizar divinidad</strong><span>{remaining}/{maximum} usos</span></div><div className="spell-diamonds" aria-hidden="true">{Array.from({length:maximum},(_,i)=><span key={i} className={`spell-diamond${i<remaining?' is-available':''}`}><span/></span>)}</div></div>
 <div className="overview-quick-actions"><button type="button" disabled={remaining===0} onClick={activate}>Sentido divino · 1 uso</button><button type="button" disabled={remaining===maximum} onClick={restore}>Recuperar 1 uso</button></div>
 {input.level>=9&&<div className="overview-panel-note"><strong>Abjurar enemigos</strong><p>Acción de Magia · hasta {sheet.abjureFoesMaximum} criaturas visibles a 60 pies · salvación SAB CD {sheet.spellSaveDC}.</p><label className="field"><span>Objetivos</span><select value={Math.min(targets,sheet.abjureFoesMaximum)} onChange={e=>setTargets(Number(e.target.value))}>{Array.from({length:sheet.abjureFoesMaximum},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label><button type="button" disabled={!remaining} onClick={abjure}>Abjurar enemigos · 1 uso</button><small>Fallo: Asustado 1 minuto o hasta recibir daño. En cada turno solo puede moverse, realizar una acción o una acción adicional. Resuelve salvaciones y duración en mesa.</small></div>}
 <small>Reserva compartida con Arma sagrada (Ataques). Descanso corto: recupera un uso; largo: todos.</small>
 <details><summary>Sentido divino</summary><p>Acción adicional. Durante hasta 10 minutos o hasta quedar Incapacitado, detectas celestiales, infernales y muertos vivientes a 60 pies, su ubicación y tipo, y la presencia de lugares u objetos consagrados o profanados. La detección y el tiempo se resuelven manualmente.</p></details>
 {message&&<p role="status">{message}</p>}{error&&<p role="alert" className="overview-dice-error">{error}</p>}</div>;
}
