'use client';
/** Los diamantes y el uso de metabolismo pertenecen al único estado de la ficha. */
export default function MonkFocusResources({remaining,maximum,saveDC,metabolismUsed,onAdjust,onMetabolism}:{remaining:number;maximum:number;saveDC:number;metabolismUsed:boolean;onAdjust:(delta:-1|1)=>void;onMetabolism?:()=>void}){
 if(maximum===0)return null;
 return <>
  <div className="spell-diamond-line" aria-label="Puntos de concentración"><div className="spell-diamond-label"><strong>Concentración</strong><span>{remaining}/{maximum} · CD {saveDC}</span></div><div className="spell-diamonds" role="group" aria-label="Gestionar puntos de concentración">{Array.from({length:maximum},(_,i)=><button type="button" key={i} className={`spell-diamond${i<remaining?' is-available':''}`} aria-pressed={i<remaining} aria-label={`Punto ${i+1}: ${i<remaining?'gastar uno':'recuperar uno'}`} onClick={()=>onAdjust(i<remaining?-1:1)}><span aria-hidden="true"/></button>)}</div><div className="overview-quick-actions"><button type="button" disabled={remaining===0} onClick={()=>onAdjust(-1)}>Gastar 1</button><button type="button" disabled={remaining===maximum} onClick={()=>onAdjust(1)}>Recuperar 1</button></div><small>Recuperación completa: descanso corto o largo.</small></div>
  <div className="overview-record"><span><strong>Metabolismo extraordinario</strong><small>Al tirar iniciativa · 1/descanso largo</small></span>{onMetabolism?<button type="button" className="overview-roll-button" disabled={metabolismUsed} onClick={onMetabolism}>{metabolismUsed?'Gastado':'Usar'}</button>:<strong>{metabolismUsed?'Gastado':'Disponible en iniciativa'}</strong>}</div>
 </>;
}
