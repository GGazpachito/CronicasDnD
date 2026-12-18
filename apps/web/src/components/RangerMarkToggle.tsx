'use client';
import BarbarianToggle from './BarbarianToggle';
import {useSpellAttackEffects} from './SpellAttackEffects';
import type {CalculatedRanger} from '../../../../packages/rules-engine/src/ranger';
export default function RangerMarkToggle({sheet}:{sheet:CalculatedRanger}){
 const c=useSpellAttackEffects();const active=!!c?.effects.hunters_mark;
 return <div className="barbarian-resource-row"><BarbarianToggle checked={active} disabled={!c} onChange={checked=>c?.toggle('hunters_mark',checked)}>Marca del cazador · +1d{sheet.hunterMarkDie} fuerza{sheet.preciseHunter?' · ventaja':''}</BarbarianToggle><small>Declara que atacas a tu criatura marcada. El daño se añade al impacto{sheet.preciseHunter?' y obtienes la ventaja de Cazador preciso':''}; desmarca si cambias de objetivo o termina la Marca. Registra el lanzamiento y la concentración aparte.</small></div>;
}
