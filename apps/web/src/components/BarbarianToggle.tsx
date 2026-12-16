import type {ReactNode} from 'react';
/** Control compacto: evita que .field input expanda las casillas al ancho completo. */
export default function BarbarianToggle({checked,onChange,disabled=false,children}:{checked:boolean;onChange:(checked:boolean)=>void;disabled?:boolean;children:ReactNode}){
 return <button type="button" className="barbarian-toggle" role="switch" aria-checked={checked} disabled={disabled} onClick={()=>onChange(!checked)}><span className="barbarian-toggle-track" aria-hidden="true"><span/></span><span>{children}</span></button>;
}
