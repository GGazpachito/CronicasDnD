'use client';
import BarbarianToggle from './BarbarianToggle';
import {useSpellAttackEffects} from './SpellAttackEffects';
import type {CalculatedRanger} from '../../../../packages/rules-engine/src/ranger';
export default function RangerMarkToggle({sheet}:{sheet:CalculatedRanger}){
 const c=useSpellAttackEffects();const active=!!c?.effects.hunters_mark;
 return <><div className="barbarian-resource-row"><BarbarianToggle checked={active} disabled={!c} onChange={checked=>c?.toggle('hunters_mark',checked)}>Marca del cazador · +1d{sheet.hunterMarkDie} fuerza{sheet.preciseHunter?' · ventaja':''}</BarbarianToggle><small>Declara que el objetivo de tu siguiente tirada está marcado. El dado se añade solo al impacto de una tirada de ataque{sheet.preciseHunter?' y obtienes la ventaja de Cazador preciso':''}; desmarca si cambias de objetivo o termina la Marca. Registra el lanzamiento y la concentración aparte.</small></div>{sheet.superiorHunterPrey&&<div className="barbarian-resource-row"><BarbarianToggle checked={active&&!!c?.effects.hunters_mark?.superiorPrey} disabled={!active} onChange={checked=>c?.configure('hunters_mark',{superiorPrey:checked})}>Presa superior · +1d{sheet.hunterMarkDie} al segundo objetivo</BarbarianToggle><small>Confirma que el próximo daño propio es a la criatura marcada y que la segunda es visible y está a 30 pies o menos de la primera. Una vez por turno; daño separado, sin crítico. Se desmarca al resolver el daño.</small></div>}</>;
}
