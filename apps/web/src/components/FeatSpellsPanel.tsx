import type {SpellGrant} from '../../../../packages/rules-engine/src/origin-magic';

/** Los conjuros de la dote no se mezclan con el máximo ordinario de preparados. */
export default function FeatSpellsPanel({spells}:{spells:readonly SpellGrant[]|undefined}){
 if(!spells?.length)return null;
 return <section className="level-wizard-fieldset"><h3>Conjuros obtenidos por dotes alternativas</h3>
  <p className="muted-note">Siempre conocidos/preparados por la dote; no ocupan las elecciones ordinarias de la clase. Marca los usos gratuitos manualmente hasta que exista una gestión de fuentes de magia compartida.</p>
  <ul>{spells.map((spell,index)=><li key={`${index}-${spell.id}`}><strong>{spell.name}</strong> · {spell.level===0?'Truco':'Nivel 1 · una vez gratis por descanso largo'} · {spell.sourceInstance??'Dote'} · Característica mágica: {spell.spellcastingAbility}</li>)}</ul>
 </section>;
}
