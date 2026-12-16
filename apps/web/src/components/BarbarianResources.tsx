'use client';
import {useState} from 'react';
import {BARBARIAN_MASTERY_OPTIONS,calculateBarbarian,startBarbarianRage,endBarbarianRage,setBarbarianIncapacitated,type GuidedBarbarianInput,type BarbarianState} from '../../../../packages/rules-engine/src/barbarian';
import {WEAPONS,type WeaponId} from '../../../../packages/rules-engine/src/martial';
import SharedRestButtons from './SharedRestButtons';
export type MasteryReplacement=Readonly<{from:WeaponId;to:WeaponId}>;
export default function BarbarianResources({input,state,onChange,onShortRest,onLongRest,onError}:{input:GuidedBarbarianInput;state:BarbarianState;onChange:(s:BarbarianState)=>void;onShortRest:(dice:number)=>void;onLongRest:(replacement?:MasteryReplacement)=>boolean;onError:(s:string)=>void}){
 const sheet=calculateBarbarian(input,state);
 const [restDice,setRestDice]=useState(0),[from,setFrom]=useState<WeaponId|''>(''),[to,setTo]=useState<WeaponId|''>('');
 const dice=Math.min(restDice,input.level-state.spentHitDice);
 const selectedFrom=input.weaponMasteries.includes(from as WeaponId)?from:'';
 const selectedTo=BARBARIAN_MASTERY_OPTIONS.includes(to as WeaponId)&&!input.weaponMasteries.includes(to as WeaponId)?to:'';
 function run(action:()=>BarbarianState){try{onChange(action());onError('');}catch(e){onError(e instanceof Error?e.message:'No se pudo cambiar Furia');}}
 return <><div className="overview-panel-heading"><h3>Furia</h3><span>{state.rageRemaining}/{sheet.rageMaximum}</span></div>
 <p className="overview-panel-note"><strong>{sheet.rageActive?'Activa':'Inactiva'}</strong> · +{sheet.rageDamage} daño con Fuerza · Acción adicional</p>
 <div className="overview-quick-actions"><button type="button" disabled={state.rageActive||state.rageRemaining===0||state.incapacitated||state.hitPointsCurrent===0||sheet.heavyArmor} onClick={()=>run(()=>startBarbarianRage(input,state))}>Entrar en Furia</button><button type="button" disabled={!state.rageActive} onClick={()=>run(()=>endBarbarianRage(input,state))}>Terminar Furia</button></div>
 <label className="field"><span><input type="checkbox" checked={state.incapacitated} onChange={e=>run(()=>setBarbarianIncapacitated(input,state,e.target.checked))}/> Incapacitado</span></label>
 {sheet.rageActive&&<p className="overview-panel-note">Ventaja en Fuerza; resistencia contundente, perforante y cortante. Finaliza tu concentración propia. Extiende la Furia al atacar a un enemigo, forzar su salvación o gastar una acción adicional; termina al final del turno siguiente si no la prolongas, y como máximo tras 10 minutos. Control manual.</p>}
 <details className="overview-panel-note"><summary>Opciones de descanso</summary><label className="field"><span>Dados de golpe para descanso corto ({input.level-state.spentHitDice} disponibles)</span><select value={dice} onChange={e=>setRestDice(Number(e.target.value))}>{Array.from({length:input.level-state.spentHitDice+1},(_,i)=><option key={i} value={i}>{i}d12</option>)}</select></label>
 <p>En descanso largo puedes sustituir una maestría.</p><label className="field"><span>Maestría que sustituir</span><select value={selectedFrom} onChange={e=>{setFrom(e.target.value as WeaponId|'');setTo('');}}><option value="">Mantener las actuales</option>{input.weaponMasteries.map(w=><option key={w} value={w}>{WEAPONS[w].name}</option>)}</select></label>
 {selectedFrom&&<label className="field"><span>Nueva arma</span><select value={selectedTo} onChange={e=>setTo(e.target.value as WeaponId|'')}><option value="">Elige otra arma cuerpo a cuerpo</option>{BARBARIAN_MASTERY_OPTIONS.filter(w=>!input.weaponMasteries.includes(w)).map(w=><option value={w} key={w}>{WEAPONS[w].name} · {WEAPONS[w].mastery}</option>)}</select></label>}</details>
 <SharedRestButtons onShortRest={()=>{onShortRest(dice);setRestDice(0);}} onLongRest={()=>{if(selectedFrom&&!selectedTo){onError('Elige la nueva maestría o conserva las actuales');return;}if(onLongRest(selectedFrom&&selectedTo?{from:selectedFrom,to:selectedTo}:undefined)){setFrom('');setTo('');setRestDice(0);}}}/></>;
}
