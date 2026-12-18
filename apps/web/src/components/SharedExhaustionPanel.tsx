'use client';
import {exhaustionEffects,toggleExhaustionPoint} from '../../../../packages/rules-engine/src/exhaustion';
export type ExhaustionPanelProps=Readonly<{
 level:number;onChange:(level:number)=>void;disabled?:boolean;weaponRollsAlreadyAdjusted?:boolean;shortRestReduces?:boolean;
}>;
/** Fuente de estado externa: seis puntos acumulativos, sin contador local duplicado. */
export default function SharedExhaustionPanel({level,onChange,disabled=false,weaponRollsAlreadyAdjusted=false,shortRestReduces=false}:ExhaustionPanelProps){
 const effects=exhaustionEffects(level);
 return <section className="overview-panel panel overview-exhaustion" aria-label="Agotamiento">
  <div className="overview-panel-heading"><h3>Agotamiento</h3><span>{level}/6</span></div>
  <div className="overview-exhaustion-points" role="group" aria-label="Puntos de Agotamiento">
   {Array.from({length:6},(_,index)=><button type="button" className={index<level?'is-marked':''} key={index} aria-pressed={index<level} aria-label={`Punto ${index+1} de 6: ${index<level?'quitar':'añadir'} un nivel`} disabled={disabled} onClick={()=>onChange(toggleExhaustionPoint(level,index))}><span aria-hidden="true">{index<level?'✓':index+1}</span></button>)}
  </div>
  <div className="overview-exhaustion-effects" role="status" aria-live="polite">
   {effects.dead?<p className="overview-exhaustion-death"><strong>Muerte por Agotamiento.</strong> Resuelve el estado del personaje en mesa.</p>:level===0?<p>Sin penalizaciones.</p>:<><div><span>Pruebas de d20</span><strong>−{Math.abs(effects.d20Penalty)}</strong></div><div><span>Velocidad</span><strong>−{effects.speedPenaltyFeet} pies</strong></div></>}
  </div>
  <p className="overview-panel-note">Marca o desmarca un punto. Descanso largo: elimina uno{shortRestReduces?' (también el corto por Incansable)':''}.</p>
  {level>0&&!effects.dead&&<p className="overview-panel-note">{weaponRollsAlreadyAdjusted?'Los ataques con armas ya aplican el penalizador. Comprueba el desglose de otras tiradas antes de ajustarlas en mesa.':'Aplica estas penalizaciones en mesa; no alteran las cifras base de la hoja.'}</p>}
 </section>;
}
