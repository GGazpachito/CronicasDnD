import type {RuleAdvisory} from '../../../../packages/rules-engine/src/rule-advisories';

/** Reglas consultables y accesibles: nunca deshabilita acciones del jugador. */
export default function RuleAdvisoryList({advisories}:{advisories:readonly RuleAdvisory[]}){
 if(advisories.length===0)return null;
 return <aside className="muted-note" aria-label="Orientaciones de reglas que no bloquean tus decisiones">
  <strong>Reglas para consultar (no bloquean tus elecciones)</strong>
  <ul>{advisories.map(advice=><li key={advice.id}><strong>{advice.summary} · {advice.source}.</strong> {advice.explanation}</li>)}</ul>
 </aside>;
}
