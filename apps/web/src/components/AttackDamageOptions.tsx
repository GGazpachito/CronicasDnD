'use client';
import type {AdditionalAttackDamage} from '../../../../packages/rules-engine/src/attack-damage';
/** Control integrado en el ataque, no un panel ni un recurso de combate. */
export default function AttackDamageOptions({spec,choice,onChange}:{spec:AdditionalAttackDamage;choice:string;onChange:(choice:string)=>void}){
 return <label className="field"><span>{spec.label} · {spec.count}d{spec.sides} opcionales al daño</span><select value={spec.types.includes(choice)?choice:''} onChange={event=>onChange(event.target.value)}><option value="">No añadir en este impacto</option>{spec.types.map(type=><option key={type} value={type}>{type}</option>)}</select><small>{spec.note}</small></label>;
}
