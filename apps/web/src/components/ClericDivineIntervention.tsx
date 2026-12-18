'use client';

/** Contador manual: el conjuro, los efectos y las circunstancias se resuelven en mesa. */
export default function ClericDivineIntervention({available,onCorrect}:{available:number;onCorrect?:(delta:-1|1)=>void}){
 return <div className="overview-panel-note"><div className="spell-diamond-line"><div className="spell-diamond-label"><strong>Intervención divina</strong><span>{available}/1 uso · descanso largo</span></div><div className="spell-diamonds" role="group" aria-label="Marcar uso de Intervención divina"><button type="button" className={`spell-diamond${available?' is-available':''}`} aria-pressed={!!available} aria-label={available?'Intervención divina disponible, pulsar para gastar':'Intervención divina gastada, pulsar para recuperar'} onClick={()=>onCorrect?.(available?-1:1)}><span aria-hidden="true"/></button></div></div></div>;
}
