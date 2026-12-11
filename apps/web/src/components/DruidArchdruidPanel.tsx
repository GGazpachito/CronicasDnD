'use client';
import {useState} from 'react';
import type {DruidState} from '../../../../packages/rules-engine/src/druid';
import SpellSlotDiamonds from './SpellSlotDiamonds';

type Props=Readonly<{state:DruidState;onConvert:(uses:number)=>void;onSpent:(spent:boolean)=>void;onExternalInitiative:()=>void}>;
export default function DruidArchdruidPanel({state,onConvert,onSpent,onExternalInitiative}:Props){
 const [uses,setUses]=useState(1);
 const available=state.wildShape.remaining;
 const selected=Math.min(uses,Math.max(1,available));
 return <section className="overview-panel panel">
  <div className="overview-panel-heading"><h3>Archidruida</h3><span>Nivel 20</span></div>
  <p className="level-wizard-choice-info"><strong>Forma salvaje perpetua</strong> Al tirar iniciativa sin cargas, recuperas una. Se aplica con la tirada de Principal.</p>
  <button type="button" disabled={available!==0} onClick={onExternalInitiative}>Confirmar iniciativa tirada fuera de la web</button>
  <h4>Mago de la naturaleza · Archidruida</h4>
  <p>Convierte cargas disponibles en una única ranura adicional, una vez por descanso largo. Cargas restantes: {available}.</p>
  {state.archdruidSlot?<><p>Conversión utilizada desde el último descanso largo.</p><SpellSlotDiamonds level={state.archdruidSlot.level} spent={[state.archdruidSlot.spent]} onToggle={()=>onSpent(!state.archdruidSlot!.spent)}/><small>Ranura adicional independiente de las ordinarias; puedes corregir su gasto manualmente.</small></>:<><label className="field"><span>Cargas a convertir</span><select value={selected} disabled={!available} onChange={event=>setUses(Number(event.target.value))}>{Array.from({length:Math.max(1,available)},(_,i)=><option key={i+1} value={i+1}>{i+1} → ranura de nivel {(i+1)*2}</option>)}</select></label><button type="button" disabled={!available} onClick={()=>onConvert(selected)}>Convertir {selected} {selected===1?'carga':'cargas'}</button></>}
  <p className="muted-note"><strong>Longevidad:</strong> envejeces un año por cada diez años transcurridos. La edad narrativa la gestiona la mesa.</p>
 </section>;
}
