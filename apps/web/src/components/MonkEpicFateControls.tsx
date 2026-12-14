'use client';
import {useState} from 'react';
import {rollDie} from '../../../../packages/rules-engine/src/dice';
import {rollMonkEpicFate,type GuidedMonkInput,type MonkState} from '../../../../packages/rules-engine/src/monk';
import {WeaponRollCards,type WeaponRollCard} from './WeaponRollCards';
export default function MonkEpicFateControls({input,state,onChange}:{input:GuidedMonkInput;state:MonkState;onChange:(state:MonkState)=>void}){
 const [rolls,setRolls]=useState<WeaponRollCard[]>([]),[error,setError]=useState('');
 function roll(){try{const r=rollMonkEpicFate(input,state,[rollDie(4),rollDie(4)]);onChange(r.state);setRolls([{label:'Destino',kind:'damage',dice:r.dice,bonus:r.bonus,total:r.total,formula:'2d4',note:'Suma o resta a la prueba d20.'}]);setError('');}catch(e){setError(e instanceof Error?e.message:'No se pudo tirar');}}
 return <div className="overview-panel-note"><strong>Destino · {state.epicFateUsed?'Gastado':'Disponible'}</strong><p>2d4 · Recuperación al tirar iniciativa o descansar.</p><button type="button" className="overview-roll-button" disabled={state.epicFateUsed} onClick={roll}>Tirar 2d4</button><WeaponRollCards rolls={rolls}/>{error&&<p role="alert" className="overview-dice-error">{error}</p>}</div>;
}
