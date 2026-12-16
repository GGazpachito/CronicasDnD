'use client';
import {useState} from 'react';
import {EPIC_BOONS} from '../../../../packages/rules-engine/src/epic-boons';
import {EPIC_BOON_EXPLANATIONS} from '../../../../packages/rules-engine/src/rules-explanations';
import {calculateBarbarian,rollBarbarianEpicFate,setBarbarianEpicFlag,type GuidedBarbarianInput,type BarbarianState} from '../../../../packages/rules-engine/src/barbarian';
import BarbarianToggle from './BarbarianToggle';
export default function BarbarianEpicBoonPanel({input,state,onChange}:{input:GuidedBarbarianInput;state:BarbarianState;onChange:(next:BarbarianState)=>void}){
 const [result,setResult]=useState(''),[error,setError]=useState('');const boon=input.epicBoon;if(!boon)return null;
 const sheet=calculateBarbarian(input,state);
 function act(fn:()=>void){try{fn();setError('');}catch(e){setError(e instanceof Error?e.message:'No se pudo resolver el beneficio');}}
 return <div className="overview-panel-note"><strong>{EPIC_BOONS[boon.id]}</strong><p>{EPIC_BOON_EXPLANATIONS[boon.id]}</p>
 {boon.id==='combat_prowess'&&<div className="barbarian-resource-row"><BarbarianToggle checked={!!state.epicProwessUsed} onChange={checked=>act(()=>onChange(setBarbarianEpicFlag(input,state,'epicProwessUsed',checked)))}>Pericia en combate gastada</BarbarianToggle><small>Convierte un fallo en impacto en mesa. Desmarca al empezar tu turno.</small></div>}
 {boon.id==='fate'&&<div className="barbarian-resource-row"><button type="button" className="overview-roll-button" disabled={!!state.epicFateUsed} onClick={()=>act(()=>{const r=rollBarbarianEpicFate(input,state);onChange(r.state);setResult(`${r.dice.join(' + ')} = ${r.total}. Añade o resta ${r.total} a la prueba elegida.`);})}>Destino · tirar 2d4</button><small>{state.epicFateUsed?'Gastado':'Disponible'} · recupera al tirar iniciativa o descansar.</small></div>}
 {boon.id==='night_spirit'&&<div className="barbarian-resource-row"><BarbarianToggle checked={!!state.epicNightDark} onChange={checked=>act(()=>onChange(setBarbarianEpicFlag(input,state,'epicNightDark',checked)))}>En penumbra u oscuridad</BarbarianToggle><small>{sheet.epicNightActive?'Resistencias activas.':'Resistencias del beneficio inactivas.'} Invisibilidad manual.</small></div>}
 {boon.id==='truesight'&&<p>Visión verdadera: {sheet.truesightFeet} pies.</p>}
 {boon.id==='irresistible_offense'&&<p>Daño adicional opcional al obtener 20 natural: +{sheet.abilityScores[boon.ability]} del tipo del ataque, sin duplicar; se ofrece en Ataques después de un 20 natural. Aplica la excepción de resistencias en mesa.</p>}
 {result&&state.epicFateUsed&&<p role="status">{result}</p>}{error&&<p role="alert" className="overview-dice-error">{error}</p>}</div>;
}
