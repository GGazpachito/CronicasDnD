'use client';
import {useState} from 'react';
import {RANGER_MASTERY_OPTIONS,type GuidedRangerInput,type RangerState} from '../../../../packages/rules-engine/src/ranger';
import {WEAPONS,type WeaponId} from '../../../../packages/rules-engine/src/martial';
import {rangerProgression} from '../../../../packages/rules-engine/src/ranger-progression';
import SharedRestButtons from './SharedRestButtons';
/** Los PG por dados de golpe se gestionan en mesa. Los descansos restauran recursos de clase. */
export default function RangerResources({input,state,onShortRest,onLongRest,onResource}:{input:GuidedRangerInput;state:RangerState;onShortRest:()=>void;onLongRest:(masteries?:readonly WeaponId[])=>boolean;onResource:(key:'favoredEnemyRemaining',delta:-1|1)=>void}){
 const [chosen,setChosen]=useState<readonly WeaponId[]|null>(null);
 const masteries=chosen??input.weaponMasteries,maximum=rangerProgression(input.level).favoredEnemyMaximum;
 return <><div className="barbarian-resource-row"><span>Marca del cazador · {state.favoredEnemyRemaining}/{maximum} lanzamientos gratuitos</span><button type="button" className="overview-roll-button" disabled={state.favoredEnemyRemaining===0} onClick={()=>onResource('favoredEnemyRemaining',-1)}>Gastar uso</button><button type="button" className="overview-roll-button" disabled={state.favoredEnemyRemaining===maximum} onClick={()=>onResource('favoredEnemyRemaining',1)}>Recuperar uso</button></div>
 <details className="overview-panel-note"><summary>Maestrías del descanso largo</summary><p>Al terminar un descanso largo puedes cambiar ambas maestrías.</p>{masteries.map((w,i)=><label className="field" key={i}><span>Maestría {i+1}</span><select value={w} onChange={e=>setChosen(masteries.map((v,j)=>i===j?e.target.value as WeaponId:v))}>{RANGER_MASTERY_OPTIONS.map(id=><option key={id} value={id} disabled={masteries.some((v,j)=>j!==i&&v===id)}>{WEAPONS[id].name} · {WEAPONS[id].mastery}</option>)}</select></label>)}<button type="button" className="overview-roll-button" onClick={()=>setChosen(null)}>Conservar maestrías actuales</button></details><SharedRestButtons onShortRest={onShortRest} onLongRest={()=>{if(onLongRest(masteries))setChosen(null);}}/></>;
}
