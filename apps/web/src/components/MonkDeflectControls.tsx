'use client';
import {useState} from 'react';
import {rollDie} from '../../../../packages/rules-engine/src/dice';
import {calculateMonk,monkDeflectReduction,redirectMonkAttack,type GuidedMonkInput,type MonkState} from '../../../../packages/rules-engine/src/monk';
import {WeaponRollCards,type WeaponRollCard} from './WeaponRollCards';
const signed=(n:number)=>n>=0?`+ ${n}`:`− ${Math.abs(n)}`;
/** Las tiradas comparten la presentación del módulo de ataques. */
export default function MonkDeflectControls({input,state,onChange}:{input:GuidedMonkInput;state:MonkState;onChange:(state:MonkState)=>void}){
 const [rolls,setRolls]=useState<WeaponRollCard[]>([]),[error,setError]=useState('');
 const sheet=calculateMonk(input);
 function reduce(){
  try{const r=monkDeflectReduction(input,rollDie(10));setRolls([{label:'Reducción de daño',kind:'damage',dice:r.dice,bonus:r.total-r.dice[0],total:r.total,formula:`1d10 ${signed(r.bonus)}`,...(r.total!==r.dice[0]+r.bonus?{note:'Reducción mínima: 0.'}:{})}]);setError('');}
  catch(e){setRolls([]);setError(e instanceof Error?e.message:'No se pudo tirar');}
 }
 function redirect(){
  try{const r=redirectMonkAttack(input,state,[rollDie(sheet.martialArtsDie),rollDie(sheet.martialArtsDie)]);onChange(r.state);setRolls([{label:'Daño redirigido',kind:'damage',dice:r.dice,bonus:r.total-r.dice.reduce((a,b)=>a+b,0),total:r.total,formula:`2d${sheet.martialArtsDie} ${signed(r.bonus)}`,note:`Salvación DES · CD ${r.saveDC} · tipo de daño original${r.total!==r.dice.reduce((a,b)=>a+b,r.bonus)?' · mínimo 0':''}`}]);setError('');}
  catch(e){setRolls([]);setError(e instanceof Error?e.message:'No se pudo redirigir');}
 }
 return <div className="overview-panel-note"><strong>{sheet.deflectEnergy?'Desviar ataques / Desviar energía':'Desviar ataques'}</strong><p>Reacción · 1d10 {signed(sheet.abilityModifiers.dexterity+input.level)} de reducción ({sheet.deflectEnergy?'impacto de cualquier tipo de daño':'impacto con daño contundente, perforante o cortante'}).</p><div className="overview-quick-actions"><button type="button" className="overview-roll-button" onClick={reduce}>Reducir daño</button><button type="button" className="overview-roll-button" disabled={(state.focusRemaining??0)===0} onClick={redirect}>Redirigir · 1 punto</button></div><small>Redirigir si el daño queda en 0: 2d{sheet.martialArtsDie} {signed(sheet.abilityModifiers.dexterity)} · CD {sheet.focusSaveDC} DES.</small><WeaponRollCards rolls={rolls}/>{error&&<p role="alert" className="overview-dice-error">{error}</p>}</div>;
}
