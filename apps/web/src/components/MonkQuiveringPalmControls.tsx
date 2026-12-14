'use client';
import {useState} from 'react';
import {rollDie} from '../../../../packages/rules-engine/src/dice';
import {calculateMonk,beginMonkQuiveringPalm,resolveMonkQuiveringPalm,type GuidedMonkInput,type MonkState} from '../../../../packages/rules-engine/src/monk';
import {WeaponRollCards,type WeaponRollCard} from './WeaponRollCards';
/** Separa el gasto al impacto de la tirada posterior. No registra objetivos ni turnos. */
export default function MonkQuiveringPalmControls({input,state,onChange}:{input:GuidedMonkInput;state:MonkState;onChange:(state:MonkState)=>void}){
 const [rolls,setRolls]=useState<WeaponRollCard[]>([]),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const sheet=calculateMonk(input);
 if(!sheet.quiveringPalm)return null;
 function begin(){try{const next=beginMonkQuiveringPalm(input,state);onChange(next);setRolls([]);setError('');setNotice('Vibraciones iniciadas · 4 puntos gastados.');}catch(e){setError(e instanceof Error?e.message:'No se pudo iniciar Palma vibrante');}}
 function detonate(){try{const result=resolveMonkQuiveringPalm(input,Array.from({length:10},()=>rollDie(12)));setRolls([{label:'Palma vibrante · Fuerza',kind:'damage',dice:result.dice,bonus:0,total:result.total,formula:'10d12',note:`Salvación CON CD ${result.saveDC} · si supera: ${result.halfDamage} de fuerza`}]);setNotice('');setError('');}catch(e){setRolls([]);setError(e instanceof Error?e.message:'No se pudo tirar Palma vibrante');}}
 return <div className="overview-panel-note"><strong>Palma vibrante</strong><p>Al impactar sin armas · 4 puntos · duración {input.level} días.</p><div className="overview-quick-actions"><button type="button" className="overview-roll-button" disabled={(state.focusRemaining??0)<4} onClick={begin}>Iniciar · 4 puntos</button><button type="button" className="overview-roll-button" onClick={detonate}>Detonar · 10d12</button></div><small>Salvación CON CD {sheet.focusSaveDC} · mitad si supera.</small><WeaponRollCards rolls={rolls}/>{notice&&<p role="status">{notice}</p>}{error&&<p role="alert" className="overview-dice-error">{error}</p>}</div>;
}
