'use client';
import {useState} from 'react';
import {clericInterventionSpellIds} from '../../../../packages/rules-engine/src/cleric-spells';
import {sharedSpellRule} from '../../../../packages/rules-engine/src/shared-spell-catalog';
import type {CalculatedCleric} from '../../../../packages/rules-engine/src/cleric';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import WizardSpellDetails,{type SpellRollAdjustments} from './WizardSpellDetails';

const options=clericInterventionSpellIds().flatMap(id=>{const rule=sharedSpellRule(id);return rule?[rule]:[];}).sort((a,b)=>a.level-b.level||a.name.localeCompare(b.name,'es'));
export function clericInterventionRollAdjustments(sheet:CalculatedCleric,id:string):SpellRollAdjustments{
 const wisdom=sheet.abilityModifiers.wisdom;
 return {rollCards:true,...(['cure_wounds','healing_word','mass_healing_word','mass_cure_wounds'].includes(id)?{healingBonus:wisdom,healingBonusLabel:'Sabiduría'}:{}),...(id==='spiritual_weapon'?{damageBonus:wisdom,damageBonusLabel:'Sabiduría'}:{}),notes:['Intervención divina: nivel base, sin espacio ni componentes materiales. No se aplica Discípulo de la Vida ni Sanador bendito.']};
}
export default function ClericDivineIntervention({sheet,available,disabled,mode,onCast,onCorrect}:{sheet:CalculatedCleric;available:number;disabled:boolean;mode:D20Mode;onCast?:(id:string)=>boolean;onCorrect?:(delta:-1|1)=>void}){
 const [selected,setSelected]=useState(options[0]?.id??''),[castId,setCastId]=useState<string|null>(null);
 const rule=sharedSpellRule(castId??selected);
 const spent=!available,canCast=!spent&&!disabled&&!!onCast;
 return <div className="overview-panel-note">
  <div className="spell-diamond-line"><div className="spell-diamond-label"><strong>Intervención divina</strong><span>{available}/1 uso · descanso largo</span></div><div className="spell-diamonds" role="group" aria-label="Marcar uso de Intervención divina"><button type="button" className={`spell-diamond${available?' is-available':''}`} aria-pressed={!!available} aria-label={available?'Intervención divina disponible, pulsar para gastar':'Intervención divina gastada, pulsar para recuperar'} onClick={()=>{onCorrect?.(available?-1:1);setCastId(null);}}><span aria-hidden="true"/></button></div></div>
  <details className="overview-panel-note"><summary>Elegir conjuro de Intervención divina</summary>
   <p>Acción de magia · nivel 1–5, incluso sin preparar. No requiere espacio ni componentes materiales.</p>
   <label className="field"><span>Conjuro</span><select value={selected} disabled={!canCast} onChange={event=>{setSelected(event.target.value);setCastId(null);}}>{[1,2,3,4,5].map(level=><optgroup key={level} label={`Nivel ${level}`}>{options.filter(spell=>spell.level===level).map(spell=><option key={spell.id} value={spell.id}>{spell.name}</option>)}</optgroup>)}</select></label>
   {rule&&<><button type="button" className="overview-roll-button" disabled={!canCast} onClick={()=>{if(onCast?.(selected))setCastId(selected);}}>Usar Intervención divina</button>
   {castId&&spent&&<p role="status" className="overview-action-message">{rule.name} · Intervención divina utilizada. CD {sheet.spellSaveDC}. Resuelve el conjuro sin gastar espacio.</p>}
   <WizardSpellDetails key={rule.id+':'+(castId??'preview')} spell={{...rule,castingTime:'Acción de magia · Intervención divina',components:'Sin materiales; los componentes verbales y somáticos originales se mantienen.'}} characterLevel={sheet.level} spellAttackBonus={sheet.spellAttackBonus} mode={mode} readOnly={!castId||!spent||disabled} adjustments={clericInterventionRollAdjustments(sheet,rule.id)}/></>}
   {spent&&!castId&&<p>Sin usos disponibles hasta el descanso largo.</p>}
  </details>
 </div>;
}
