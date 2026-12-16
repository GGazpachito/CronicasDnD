'use client';
import {useState} from 'react';
import {calculatePaladin,type GuidedPaladinInput,type PaladinState} from '../../../../packages/rules-engine/src/paladin';
import {spendPaladinAbjureFoes} from '../../../../packages/rules-engine/src/paladin-level-nine-ten';
import {adjustPaladinChannelDivinity,spendPaladinDivineSense,sacredWeaponOptions} from '../../../../packages/rules-engine/src/paladin-level-three';

export default function PaladinChannelResources({input,state,onChange,sacredWeapon,sacredRadiant,onSacredRadiantChange,onSacredWeaponActivate,onSacredWeaponEnd}:{input:GuidedPaladinInput;state:PaladinState;onChange:(state:PaladinState)=>void;sacredWeapon:string|null;sacredRadiant:boolean;onSacredRadiantChange:(value:boolean)=>void;onSacredWeaponActivate:(id:string)=>void;onSacredWeaponEnd:()=>void}){
 const [message,setMessage]=useState(''),[error,setError]=useState('');
 const sheet=calculatePaladin(input),[targets,setTargets]=useState(1);
 const [weaponChoice,setWeaponChoice]=useState(''),[sacredError,setSacredError]=useState('');
 const eligible=sacredWeaponOptions(sheet),selected=eligible.find(p=>p.selectionId===weaponChoice)??eligible[0];
 const activeWeapon=eligible.find(p=>p.selectionId===sacredWeapon);
 function activateSacred(){if(!selected)return;try{onSacredWeaponActivate(selected.selectionId);setSacredError('');}catch(e){setSacredError(e instanceof Error?e.message:'No se pudo activar Arma sagrada');}}
 const maximum=sheet.channelDivinityMaximum,remaining=state.channelDivinityRemaining??0;
 function activate(){try{onChange(spendPaladinDivineSense(input,state));setMessage('Se ha gastado un uso para Sentido divino. Resuelve la detección en mesa.');setError('');}catch(e){setError(e instanceof Error?e.message:'No se pudo gastar el recurso');}}
 function abjure(){try{onChange(spendPaladinAbjureFoes(input,state,Math.min(targets,sheet.abjureFoesMaximum)));setMessage(`Abjurar enemigos: ${Math.min(targets,sheet.abjureFoesMaximum)} objetivos, salvación SAB CD ${sheet.spellSaveDC}.`);setError('');}catch(e){setError(e instanceof Error?e.message:'No se pudo gastar el recurso');}}
 function restore(){try{onChange(adjustPaladinChannelDivinity(input,state,1));setMessage('Uso recuperado manualmente.');setError('');}catch(e){setError(e instanceof Error?e.message:'No se pudo recuperar el recurso');}}
 if(input.level<3)return null;
 return <div className="overview-panel-note"><div className="spell-diamond-line"><div className="spell-diamond-label"><strong>Canalizar divinidad</strong><span>{remaining}/{maximum} usos</span></div><div className="spell-diamonds" aria-hidden="true">{Array.from({length:maximum},(_,i)=><span key={i} className={`spell-diamond${i<remaining?' is-available':''}`}><span/></span>)}</div></div>
 <div className="overview-quick-actions"><button type="button" disabled={remaining===0} onClick={activate}>Sentido divino · 1 uso</button><button type="button" disabled={remaining===maximum} onClick={restore}>Recuperar 1 uso</button></div>
 {input.level>=9&&<div className="overview-panel-note"><strong>Abjurar enemigos</strong><p>Acción de Magia · hasta {sheet.abjureFoesMaximum} criaturas visibles a 60 pies · salvación SAB CD {sheet.spellSaveDC}.</p><label className="field"><span>Objetivos</span><select value={Math.min(targets,sheet.abjureFoesMaximum)} onChange={e=>setTargets(Number(e.target.value))}>{Array.from({length:sheet.abjureFoesMaximum},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label><button type="button" disabled={!remaining} onClick={abjure}>Abjurar enemigos · 1 uso</button><small>Fallo: Asustado 1 minuto o hasta recibir daño. En cada turno solo puede moverse, realizar una acción o una acción adicional. Resuelve salvaciones y duración en mesa.</small></div>}
 <div className="overview-panel-note"><strong>Arma sagrada · Juramento de Devoción</strong>
 {eligible.length>0?<><label className="field"><span>Arma cuerpo a cuerpo sostenida</span><select value={selected?.selectionId??''} onChange={e=>setWeaponChoice(e.target.value)}>{eligible.map(p=><option key={p.selectionId} value={p.selectionId}>{p.name}</option>)}</select></label><button type="button" disabled={!selected||!state.channelDivinityRemaining} onClick={activateSacred}>{sacredWeapon?'Renovar o cambiar arma · 1 uso':'Activar al tomar la acción Atacar · 1 uso'}</button></>:<p>Equipa un arma cuerpo a cuerpo para activar el rasgo.</p>}
 {sacredWeapon&&<div><p role="status">{activeWeapon?`Activa en ${activeWeapon.name} · +${Math.max(1,sheet.abilityModifiers.charisma)} al ataque`:'Activa en un arma que portas pero no está equipada.'}</p>{activeWeapon&&<label><input type="checkbox" checked={sacredRadiant} onChange={e=>onSacredRadiantChange(e.target.checked)}/> Daño radiante en lugar del tipo normal de esta arma</label>}<button type="button" onClick={()=>{onSacredWeaponEnd();setSacredError('');}}>Terminar Arma sagrada</button></div>}
 <small>Hasta 10 minutos. Luz brillante 20 pies y tenue otros 20. El jugador declara la acción y controla la duración y el tipo de daño en cada impacto. No añade daño ni gasta con cada tirada.</small>{sacredError&&<p role="alert" className="overview-dice-error">{sacredError}</p>}</div>
 <small>Reserva compartida con Arma sagrada. Descanso corto: recupera un uso; largo: todos.</small>
 <details><summary>Sentido divino</summary><p>Acción adicional. Durante hasta 10 minutos o hasta quedar Incapacitado, detectas celestiales, infernales y muertos vivientes a 60 pies, su ubicación y tipo, y la presencia de lugares u objetos consagrados o profanados. La detección y el tiempo se resuelven manualmente.</p></details>
 {message&&<p role="status">{message}</p>}{error&&<p role="alert" className="overview-dice-error">{error}</p>}</div>;
}
