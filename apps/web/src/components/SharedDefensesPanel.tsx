type Props=Readonly<{damageResistances:readonly string[];conditionImmunities:readonly string[];damageImmunities?:readonly string[];source?:string}>;
/** Presentación reutilizable de protecciones calculadas. No adjudica daño ni condiciones. */
export default function SharedDefensesPanel({damageResistances,conditionImmunities,damageImmunities=[],source}:Props){
 if(!damageResistances.length&&!conditionImmunities.length&&!damageImmunities.length)return null;
 return <section className="overview-panel panel" aria-label="Resistencias e inmunidades"><h3>Resistencias e inmunidades</h3><div className="overview-records">
 {damageResistances.length>0&&<div className="overview-record"><span>Resistencia al daño</span><strong>{damageResistances.join(', ')}</strong></div>}
 {damageImmunities.length>0&&<div className="overview-record"><span>Inmunidad al daño</span><strong>{damageImmunities.join(', ')}</strong></div>}
 {conditionImmunities.length>0&&<div className="overview-record"><span>Inmunidad a condición</span><strong>{conditionImmunities.join(', ')}</strong></div>}
 </div>{source&&<p className="overview-panel-note">{source}</p>}</section>;
}
