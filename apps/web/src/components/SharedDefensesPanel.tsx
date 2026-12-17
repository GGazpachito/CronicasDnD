type Props=Readonly<{damageResistances:readonly string[];conditionImmunities:readonly string[];damageImmunities?:readonly string[];source?:string;hideWhenEmpty?:boolean}>;
/** Presentación compacta y acotada; no adjudica daño ni condiciones. */
export default function SharedDefensesPanel({damageResistances,conditionImmunities,damageImmunities=[],source,hideWhenEmpty=false}:Props){
 const groups=[{label:'Resistencia al daño',values:damageResistances},{label:'Inmunidad al daño',values:damageImmunities},{label:'Inmunidad a condición',values:conditionImmunities}].filter(group=>group.values.length>0);
 if(!groups.length&&hideWhenEmpty)return null;
 const count=groups.reduce((sum,group)=>sum+group.values.length,0);
 return <section className="overview-panel panel overview-defenses" aria-label="Resistencias e inmunidades"><h3>Resistencias e inmunidades</h3><div className={`overview-defenses-list${count>8?' is-dense':''}`} tabIndex={0} role="region" aria-label="Lista de protecciones">
 {!groups.length&&<p className="overview-defense-source">Sin resistencias ni inmunidades activas.</p>}
 {groups.map(group=><div className="overview-defense-group" key={group.label}><span>{group.label}</span><p>{group.values.join(' · ')}</p></div>)}
 {source&&groups.length>0&&<p className="overview-defense-source">{source}</p>}</div></section>;
}
