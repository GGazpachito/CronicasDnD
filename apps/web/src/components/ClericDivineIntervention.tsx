'use client';
import {useState} from 'react';
import {WeaponRollCards,type WeaponRollCard} from './WeaponRollCards';
import type {registerClericWish} from '../../../../packages/rules-engine/src/cleric';
export function clericWishRollCard(result:ReturnType<typeof registerClericWish>):WeaponRollCard{
 return {label:'Espera de Intervención divina',kind:'damage',dice:result.dice,bonus:0,total:result.total,formula:'2d4',note:'Descansos largos pendientes. No se gasta espacio de conjuro.'};
}
/** Contador manual: el conjuro, los efectos y las circunstancias se resuelven en mesa. */
export default function ClericDivineIntervention({available,onCorrect,greater=false,cooldown,onWish,onWishCorrect}:{available:number;onCorrect?:(delta:-1|1)=>void;greater?:boolean;cooldown?:number;onWish?:()=>ReturnType<typeof registerClericWish>|null;onWishCorrect?:(remaining:number)=>void}){
 const [result,setResult]=useState<ReturnType<typeof registerClericWish>|null>(null);
 return <div className="overview-panel-note"><div className="spell-diamond-line"><div className="spell-diamond-label"><strong>{greater?'Intervención divina superior':'Intervención divina'}</strong><span>{available}/1 uso · {cooldown?(cooldown===1?'falta 1 descanso largo':`faltan ${cooldown} descansos largos`):'descanso largo'}</span></div><div className="spell-diamonds" role="group" aria-label="Marcar uso de Intervención divina"><button type="button" disabled={!!cooldown} className={`spell-diamond${available?' is-available':''}`} aria-pressed={!!available} aria-label={cooldown?'Intervención divina en espera de Deseo':available?'Intervención divina disponible, pulsar para gastar':'Intervención divina gastada, pulsar para recuperar'} onClick={()=>{onCorrect?.(available?-1:1);setResult(null);}}><span aria-hidden="true"/></button></div></div>
 {greater&&(!cooldown?<div className="overview-quick-actions"><button type="button" disabled={!available} onClick={()=>{const r=onWish?.();if(r)setResult(r);}}>Registrar uso con Deseo · 2d4</button></div>:<><div className="overview-quick-actions"><button type="button" onClick={()=>{onWishCorrect?.(cooldown-1);setResult(null);}}>−1 descanso</button><button type="button" disabled={cooldown>=8} onClick={()=>{onWishCorrect?.(cooldown+1);setResult(null);}}>+1 descanso</button></div><small>Corrección manual de la espera. Cada descanso largo completado resta uno.</small></>)}
 {result&&cooldown===result.total&&<WeaponRollCards rolls={[clericWishRollCard(result)]}/>}</div>;
}
