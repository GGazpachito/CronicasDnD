'use client';
import {useState} from 'react';
import {EPIC_BOONS} from '../../../../packages/rules-engine/src/epic-boons';
import {rollClericEpicFate,rollClericSpellRecall,setClericEpicFlag,type CalculatedCleric,type GuidedClericInput,type ClericState} from '../../../../packages/rules-engine/src/cleric';
import {WeaponRollCards,type WeaponRollCard} from './WeaponRollCards';
import BarbarianToggle from './BarbarianToggle';
export function clericFateRollCard(result:ReturnType<typeof rollClericEpicFate>):WeaponRollCard{
 return {label:'Destino',kind:'damage',dice:result.dice,bonus:0,total:result.total,formula:'2d4',note:`Añade o resta ${result.total} a la prueba D20 elegida en mesa.`};
}
export function clericRecallRollCard(result:ReturnType<typeof rollClericSpellRecall>):WeaponRollCard{
 return {label:'Recuperación de conjuros',kind:'damage',dice:[result.die],bonus:0,total:result.die,formula:'1d4',note:result.keepsSlot?`Nivel ${result.slotLevel}: no se consume el espacio. Si ya lo marcaste, recupéralo.`:`Nivel ${result.slotLevel}: el espacio se gasta normalmente.`};
}
export default function ClericEpicBoonPanel({input,sheet,state,onChange}:{input:GuidedClericInput;sheet:CalculatedCleric;state:ClericState;onChange:(state:ClericState)=>void}){
 const [result,setResult]=useState<WeaponRollCard|null>(null),[slot,setSlot]=useState(1),[error,setError]=useState('');
 const boon=input.epicBoon;if(!boon||!['combat_prowess','fate','spell_recall','night_spirit'].includes(boon.id))return null;
 function act(fn:()=>void){try{fn();setError('');}catch(e){setError(e instanceof Error?e.message:'No se pudo resolver el beneficio');}}
 return <div className="overview-panel-note"><strong>{EPIC_BOONS[boon.id]}</strong>
 {boon.id==='combat_prowess'&&<div className="barbarian-resource-row"><BarbarianToggle checked={!!state.epicProwessUsed} onChange={checked=>act(()=>onChange(setClericEpicFlag(input,state,'epicProwessUsed',checked)))}>Pericia en combate gastada</BarbarianToggle><small>Convierte un fallo de ataque en impacto en mesa. Desmarca al empezar tu turno.</small></div>}
 {boon.id==='fate'&&<><div className="overview-quick-actions"><button type="button" disabled={!!state.epicFateUsed} onClick={()=>act(()=>{const r=rollClericEpicFate(input,state);onChange(r.state);setResult(clericFateRollCard(r));})}>Destino · tirar 2d4</button></div><small>{state.epicFateUsed?'Gastado':'Disponible'} · recupera al tirar iniciativa o descansar.</small></>}
 {boon.id==='spell_recall'&&<><label className="field"><span>Nivel del espacio usado</span><select value={slot} onChange={e=>{setSlot(Number(e.target.value));setResult(null);}}>{[1,2,3,4].map(n=><option key={n} value={n}>{n}</option>)}</select></label><div className="overview-quick-actions"><button type="button" onClick={()=>act(()=>setResult(clericRecallRollCard(rollClericSpellRecall(input,slot))))}>Tirar recuperación · 1d4</button></div><small>Una tirada por lanzamiento; el espacio se marca manualmente.</small></>}
 {boon.id==='night_spirit'&&<div className="barbarian-resource-row"><BarbarianToggle checked={!!state.epicNightDark} onChange={checked=>act(()=>onChange(setClericEpicFlag(input,state,'epicNightDark',checked)))}>En penumbra u oscuridad</BarbarianToggle><small>{sheet.epicNightActive?'Resistencias activas.':'Resistencias inactivas.'} Invisibilidad en mesa.</small></div>}
 {result&&(boon.id!=='fate'||state.epicFateUsed)&&<WeaponRollCards rolls={[result]}/>}
 {error&&<p role="alert" className="overview-dice-error">{error}</p>}</div>;
}
