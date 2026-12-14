'use client';
import {useState} from 'react';
import {rollDie} from '../../../../packages/rules-engine/src/dice';
import {calculateMonk,adjustMonkWholeness,healMonkWholeness,monkWholenessRemaining,type GuidedMonkInput,type MonkState} from '../../../../packages/rules-engine/src/monk';
import {WeaponRollCards,type WeaponRollCard} from './WeaponRollCards';
const signed=(n:number)=>n>=0?`+ ${n}`:`− ${Math.abs(n)}`;
export default function MonkWholenessControls({input,state,onChange}:{input:GuidedMonkInput;state:MonkState;onChange:(state:MonkState)=>void}){
 const [rolls,setRolls]=useState<WeaponRollCard[]>([]),[error,setError]=useState('');
 const sheet=calculateMonk(input),remaining=monkWholenessRemaining(sheet,state),maximum=sheet.wholenessOfBodyMaximum;
 function adjust(delta:-1|1){try{onChange(adjustMonkWholeness(input,state,delta));setError('');}catch(e){setError(e instanceof Error?e.message:'No se pudo ajustar el recurso');}}
 function heal(){try{
  const result=healMonkWholeness(input,state,rollDie(sheet.martialArtsDie));onChange(result.state);
  // El mínimo reglamentario se refleja en la ecuación sin ocultar el modificador original.
  const effectiveBonus=result.total-result.dice[0];
  setRolls([{label:'Plenitud corporal · Curación',kind:'damage',dice:result.dice,bonus:effectiveBonus,total:result.total,formula:`1d${sheet.martialArtsDie} ${signed(result.bonus)}`,note:`${effectiveBonus!==result.bonus?'Mínimo 1 PG · ':''}PG recuperados: ${result.healed}`}]);setError('');
 }catch(e){setRolls([]);setError(e instanceof Error?e.message:'No se pudo curar');}}
 return <div className="spell-diamond-line" aria-label="Plenitud corporal"><div className="spell-diamond-label"><strong>Plenitud corporal</strong><span>{remaining}/{maximum}</span></div><div className="spell-diamonds" role="group" aria-label="Usos de Plenitud corporal">{Array.from({length:maximum},(_,i)=><button type="button" key={i} className={`spell-diamond${i<remaining?' is-available':''}`} aria-pressed={i<remaining} aria-label={`Uso ${i+1}: ${i<remaining?'gastar uno':'recuperar uno'}`} onClick={()=>adjust(i<remaining?-1:1)}><span aria-hidden="true"/></button>)}</div><div className="overview-quick-actions"><button type="button" disabled={remaining===0} onClick={heal}>Curar · 1d{sheet.martialArtsDie} {signed(sheet.abilityModifiers.wisdom)}</button><button type="button" disabled={(state.wholenessOfBodySpent??0)===0} onClick={()=>adjust(1)}>Recuperar 1</button></div><small>Acción adicional · Usos recuperados en descanso largo.</small><WeaponRollCards rolls={rolls}/>{error&&<p role="alert" className="overview-dice-error">{error}</p>}</div>;
}
