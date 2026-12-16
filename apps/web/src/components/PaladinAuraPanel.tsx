'use client';
import {type CalculatedPaladin,type PaladinState} from '../../../../packages/rules-engine/src/paladin';
export default function PaladinAuraPanel({sheet,state,onIncapacitated}:{sheet:CalculatedPaladin;state:PaladinState;onIncapacitated:(value:boolean)=>void}){
 const aura=sheet.auraProtection;
 if(!aura.available)return null;
 const zero=state.hitPointsCurrent===0;
 return <section className="overview-panel panel" aria-label="Aura de protección">
  <div className="overview-panel-heading"><h3>Aura de protección</h3><span>{aura.radiusFeet} pies</span></div>
  <strong className="overview-spotlight">+{aura.bonus}</strong>
  <p className="overview-panel-note" role="status">{aura.active?`Activa · +${aura.bonus} a tus seis salvaciones y a las de aliados dentro del aura.`:`Inactiva · no añade bonificación${zero?' (0 PG)':''}.`}</p>
  {sheet.auraDevotion.available&&<div className="overview-panel-note"><strong>Aura de devoción · {sheet.auraDevotion.active?'Activa':'Inactiva'}</strong><p>{sheet.auraDevotion.active?'Inmunidad a Hechizado para ti y aliados dentro del aura.':'No concede inmunidad mientras Aura de protección esté inactiva.'} Una condición Hechizado previa de un aliado queda sin efecto mientras permanezca en el aura, sin eliminarse permanentemente.</p></div>}
  {sheet.auraCourage.available&&<div className="overview-panel-note"><strong>Aura de valor · {sheet.auraCourage.active?'Activa':'Inactiva'}</strong><p>{sheet.auraCourage.active?'Inmunidad a Asustado para ti y aliados dentro del aura.':'Sin inmunidad mientras Aura de protección esté inactiva.'} Una condición previa queda sin efecto mientras el aliado permanezca en el aura.</p></div>}
  <label className="overview-panel-note"><input type="checkbox" checked={!!state.auraIncapacitated} onChange={event=>onIncapacitated(event.target.checked)}/> Incapacitado (condición declarada)</label>
  <p className="overview-panel-note">Sin coste ni límite de usos. La hoja suspende el aura a 0 PG suponiendo inconsciencia; desmarca la condición cuando termine. Los aliados aplican el bono en mesa y eligen una sola aura de protección si coinciden varias.</p>
 </section>;
}
