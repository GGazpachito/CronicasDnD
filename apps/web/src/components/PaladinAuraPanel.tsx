'use client';
import {type CalculatedPaladin,type PaladinState} from '../../../../packages/rules-engine/src/paladin';
export default function PaladinAuraPanel({sheet,state,onIncapacitated,onEndSmiteProtection}:{sheet:CalculatedPaladin;state:PaladinState;onIncapacitated:(value:boolean)=>void;onEndSmiteProtection:()=>void}){
 const aura=sheet.auraProtection;
 if(!aura.available)return null;
 const zero=state.hitPointsCurrent===0;
 return <section className="overview-panel panel" aria-label="Aura de protección">
  <div className="overview-panel-heading"><h3>Aura de protección</h3><span>{aura.radiusFeet} pies</span></div>
  {sheet.level>=18&&<p className="overview-panel-note"><strong>Expansión del aura:</strong> las auras y Castigo de protección comparten el radio de 30 pies.</p>}
  <strong className="overview-spotlight">+{aura.bonus}</strong>
  <p className="overview-panel-note" role="status">{aura.active?`Activa · +${aura.bonus} a tus seis salvaciones y a las de aliados dentro del aura.`:`Inactiva · no añade bonificación${zero?' (0 PG)':''}.`}</p>
  {sheet.auraDevotion.available&&<div className="overview-panel-note"><strong>Aura de devoción · {sheet.auraDevotion.active?'Activa':'Inactiva'}</strong><p>{sheet.auraDevotion.active?'Inmunidad a Hechizado para ti y aliados dentro del aura.':'No concede inmunidad mientras Aura de protección esté inactiva.'} Una condición Hechizado previa de un aliado queda sin efecto mientras permanezca en el aura, sin eliminarse permanentemente.</p></div>}
  {sheet.auraCourage.available&&<div className="overview-panel-note"><strong>Aura de valor · {sheet.auraCourage.active?'Activa':'Inactiva'}</strong><p>{sheet.auraCourage.active?'Inmunidad a Asustado para ti y aliados dentro del aura.':'Sin inmunidad mientras Aura de protección esté inactiva.'} Una condición previa queda sin efecto mientras el aliado permanezca en el aura.</p></div>}
  {sheet.smiteProtection.available&&<div className="overview-panel-note"><strong>Castigo de protección · {sheet.smiteProtection.active?'Activo':sheet.smiteProtection.pending?'Suspendido con el aura':'Inactivo'}</strong><p>{sheet.smiteProtection.active?'Cobertura media: +2 a CA y salvaciones de Destreza.':'Lanza Castigo divino desde Ataques para conceder cobertura media.'} Se aplica también a aliados en el aura. No se acumula con otra cobertura; confirma las circunstancias en mesa.</p>{sheet.smiteProtection.pending&&<button type="button" className="overview-roll-button" onClick={onEndSmiteProtection}>Inicio de mi turno · terminar protección</button>}<small>Hasta el comienzo de tu siguiente turno; sin consumo adicional.</small></div>}
  {sheet.holyNimbus.available&&<p className="overview-panel-note"><strong>Halo sagrado · {sheet.holyNimbus.active?'Activo':sheet.holyNimbus.pending?'Suspendido':'Inactivo'}</strong> {sheet.holyNimbus.active?`Luz solar y ${sheet.holyNimbus.radiantDamage} daño radiante fijo por enemigo al iniciar su turno en el aura. `:''}Gestiona su uso y el origen de las salvaciones desde Recursos.</p>}
  <label className="overview-panel-note"><input type="checkbox" checked={!!state.auraIncapacitated} onChange={event=>onIncapacitated(event.target.checked)}/> Incapacitado (condición declarada)</label>
  <p className="overview-panel-note">Sin coste ni límite de usos. La hoja suspende el aura a 0 PG suponiendo inconsciencia; desmarca la condición cuando termine. Los aliados aplican el bono en mesa y eligen una sola aura de protección si coinciden varias.</p>
 </section>;
}
