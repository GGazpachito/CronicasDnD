'use client';
import {useState} from 'react';
import {EPIC_BOONS} from '../../../../packages/rules-engine/src/epic-boons';
import {EPIC_BOON_EXPLANATIONS} from '../../../../packages/rules-engine/src/rules-explanations';
import {rangerEpicFate,rangerSpellRecall,setRangerEpicFlag} from '../../../../packages/rules-engine/src/ranger-level-nineteen-twenty';
import type {CalculatedRanger,GuidedRangerInput,RangerState} from '../../../../packages/rules-engine/src/ranger';
import BarbarianToggle from './BarbarianToggle';
export default function RangerEpicBoonPanel({input,sheet,state,onChange}:{input:GuidedRangerInput;sheet:CalculatedRanger;state:RangerState;onChange:(state:RangerState)=>void}){
 const [result,setResult]=useState(''),[error,setError]=useState(''),[slot,setSlot]=useState(1);const boon=input.epicBoon;if(!boon)return null;
 function act(fn:()=>void){try{fn();setError('');}catch(e){setError(e instanceof Error?e.message:'No se pudo resolver el beneficio');}}
 return <div className="overview-panel-note"><strong>{EPIC_BOONS[boon.id]}</strong><p>{EPIC_BOON_EXPLANATIONS[boon.id]}</p>
 {boon.id==='combat_prowess'&&<div className="barbarian-resource-row"><BarbarianToggle checked={!!state.epicProwessUsed} onChange={checked=>act(()=>onChange(setRangerEpicFlag(input,state,'epicProwessUsed',checked)))}>Pericia en combate gastada</BarbarianToggle><small>Convierte un fallo en impacto en mesa. Desmarca al empezar tu turno.</small></div>}
 {boon.id==='fate'&&<div className="barbarian-resource-row"><button type="button" className="overview-roll-button" disabled={!!state.epicFateUsed} onClick={()=>act(()=>{const r=rangerEpicFate(input,state);onChange(r.state);setResult(`${r.dice.join(' + ')} = ${r.total}. Añade o resta ${r.total} a la prueba elegida.`);})}>Destino · tirar 2d4</button><small>{state.epicFateUsed?'Gastado':'Disponible'} · recupera al tirar iniciativa o descansar.</small></div>}
 {boon.id==='spell_recall'&&<><label className="field"><span>Nivel del espacio usado</span><select value={slot} onChange={e=>{setSlot(Number(e.target.value));setResult('');}}>{[1,2,3,4].map(n=><option key={n} value={n}>{n}</option>)}</select></label><button type="button" className="overview-roll-button" onClick={()=>act(()=>{const r=rangerSpellRecall(input,slot);setResult(`d4: ${r.die}. ${r.keepsSlot?'El espacio no se gasta; si ya lo marcaste, recupéralo.':'Gasta el espacio correspondiente si todavía no lo marcaste.'}`);})}>Tirar recuperación · 1d4</button><small>Una tirada por lanzamiento; el gasto o recuperación del espacio se marca en la reserva.</small></>}
 {boon.id==='night_spirit'&&<div className="barbarian-resource-row"><BarbarianToggle checked={!!state.epicNightDark} onChange={checked=>act(()=>onChange(setRangerEpicFlag(input,state,'epicNightDark',checked)))}>En penumbra u oscuridad</BarbarianToggle><small>{sheet.epicNightActive?'Resistencias activas.':'Resistencias inactivas.'} Invisibilidad manual.</small></div>}
 {boon.id==='truesight'&&<p>Visión verdadera: {sheet.truesightFeet} pies.</p>}
 {boon.id==='irresistible_offense'&&<p>Daño fijo opcional en 20 natural: +{sheet.abilityScores[boon.ability]} del tipo del ataque. En ataques con armas se ofrece al tirar; en ataques mágicos y resistencias, resuelve en mesa.</p>}
 {result&&(boon.id!=='fate'||state.epicFateUsed)&&<p role="status">{result}</p>}{error&&<p role="alert" className="overview-dice-error">{error}</p>}</div>;
}
