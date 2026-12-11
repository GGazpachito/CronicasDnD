'use client';
/** El componente solo presenta acciones. La página/adaptador posee la sesión y la transición completa. */
export default function SharedRestButtons({onShortRest,onLongRest,disabled=false}:{onShortRest:()=>void;onLongRest:()=>void;disabled?:boolean}){
 return <div className="overview-quick-actions" role="group" aria-label="Descansos de toda la hoja"><button type="button" disabled={disabled} onClick={onShortRest}>Descanso corto</button><button type="button" disabled={disabled} onClick={onLongRest}>Descanso largo</button></div>;
}
