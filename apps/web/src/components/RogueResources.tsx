'use client';
import {useState} from 'react';
import {ROGUE_MASTERY_OPTIONS,type GuidedRogueInput,type RogueState} from '../../../../packages/rules-engine/src/rogue';
import {WEAPONS,type WeaponId} from '../../../../packages/rules-engine/src/martial';
import SharedRestButtons from './SharedRestButtons';
/** Los PG por dados de golpe se gestionan en mesa. Los descansos restauran recursos de clase. */
export default function RogueResources({input,state,onShortRest,onLongRest,onRegisterLuck}:{input:GuidedRogueInput;state:RogueState;onShortRest:()=>void;onLongRest:(masteries?:readonly WeaponId[])=>boolean;onRegisterLuck?:()=>void}){
 const [chosen,setChosen]=useState<readonly WeaponId[]|null>(null);
 const masteries=chosen??input.weaponMasteries;
 return <>{input.level===20&&<div className="barbarian-resource-row"><span>Golpe de suerte · {state.strokeOfLuckUsed?'0/1':'1/1'}</span><button type="button" className="overview-roll-button" disabled={!!state.strokeOfLuckUsed} onClick={onRegisterLuck}>Registrar uso manual</button></div>}
 <details className="overview-panel-note"><summary>Maestrías del descanso largo</summary><p>Al terminar un descanso largo puedes cambiar ambas maestrías.</p>{masteries.map((w,i)=><label className="field" key={i}><span>Maestría {i+1}</span><select value={w} onChange={e=>setChosen(masteries.map((v,j)=>i===j?e.target.value as WeaponId:v))}>{ROGUE_MASTERY_OPTIONS.map(id=><option key={id} value={id} disabled={masteries.some((v,j)=>j!==i&&v===id)}>{WEAPONS[id].name} · {WEAPONS[id].mastery}</option>)}</select></label>)}<button type="button" className="overview-roll-button" onClick={()=>setChosen(null)}>Conservar maestrías actuales</button></details><SharedRestButtons onShortRest={onShortRest} onLongRest={()=>{if(onLongRest(masteries))setChosen(null);}}/></>;
}
