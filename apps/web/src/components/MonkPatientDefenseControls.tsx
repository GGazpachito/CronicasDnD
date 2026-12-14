'use client';
import {useState} from 'react';
import {rollDie} from '../../../../packages/rules-engine/src/dice';
import {calculateMonk,activateMonkPatientDefense,type GuidedMonkInput,type MonkState} from '../../../../packages/rules-engine/src/monk';
import {WeaponRollCards,type WeaponRollCard} from './WeaponRollCards';
/** Una tirada de técnica intensificada: usa el contador común, no un recurso independiente. */
export default function MonkPatientDefenseControls({input,state,onChange}:{input:GuidedMonkInput;state:MonkState;onChange:(state:MonkState)=>void}){
 const [rolls,setRolls]=useState<WeaponRollCard[]>([]),[error,setError]=useState('');
 const sheet=calculateMonk(input);
 if(!sheet.heightenedFocus)return null;
 function activate(){try{
  const result=activateMonkPatientDefense(input,state,Array.from({length:sheet.patientDefenseTemporaryDice},()=>rollDie(sheet.martialArtsDie)));
  onChange(result.state);
  setRolls([{label:'Defensa paciente · PG temporales',kind:'damage',dice:result.dice,bonus:0,total:result.total,formula:`2d${sheet.martialArtsDie}`,note:`PG temporales actuales: ${result.state.temporaryHitPoints} · 1 punto de concentración`}]);setError('');
 }catch(e){setRolls([]);setError(e instanceof Error?e.message:'No se pudo utilizar Defensa paciente');}}
 return <><div className="overview-record"><span><strong>Defensa paciente</strong><small>Acción adicional · Destrabarse, Esquivar y 2d{sheet.martialArtsDie} PG temporales · 1 punto</small></span><button type="button" className="overview-roll-button" disabled={(state.focusRemaining??0)===0} onClick={activate}>PG temporales</button></div><WeaponRollCards rolls={rolls}/>{error&&<p role="alert" className="overview-dice-error">{error}</p>}</>;
}
