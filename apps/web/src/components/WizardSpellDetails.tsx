'use client';
import {useState} from 'react';
import {rollD20,type D20Mode} from '../../../../packages/rules-engine/src/d20';
import {rollSpellDice,rollSpellDamage} from '../../../../packages/rules-engine/src/spell-dice';
import {spellDiceForCharacter,spellRangeFeetForCharacter,type WizardSpellRule} from '../../../../packages/rules-engine/src/wizard-spell-details';

const SCHOOL_NAMES:Record<string,string>={abjuration:'Abjuración',conjuration:'Conjuración',divination:'Adivinación',enchantment:'Encantamiento',evocation:'Evocación',illusion:'Ilusión',necromancy:'Nigromancia',transmutation:'Transmutación'};
function presentCast(value:string){return value.replace(/Bonus Action/gi,'Acción adicional').replace(/Reaction/gi,'Reacción').replace(/Action/gi,'Acción').replace(/Ritual/gi,'Ritual').replace(/l minute|1 minute/gi,'1 minuto').replace(/l hour|1 hour/gi,'1 hora');}
function presentRange(value:string){return value.replace(/Self/gi,'Personal').replace(/Touch/gi,'Toque').replace(/(\d+) feet/gi,'$1 pies');}
function presentDuration(value:string){return value.replace(/Concentration/gi,'Concentración').replace(/Instantaneous/gi,'Instantánea').replace(/up to/gi,'hasta').replace(/minute/gi,'minuto').replace(/hour/gi,'hora').replace(/round/gi,'asalto').replace(/Until dispelled/gi,'Hasta disipación');}
/** Ajustes pasivos opcionales aportados por la clase o un módulo.
 * El componente compartido no necesita conocer qué clase concede el efecto.
 */
export type SpellRollAdjustments=Readonly<{damageBonus?:number;damageBonusLabel?:string;healingBonus?:number;healingBonusLabel?:string;rangeFeet?:number;rangeLabel?:string;notes?:readonly string[]}>;
export type WizardSpellDetailsProps=Readonly<{spell:WizardSpellRule;characterLevel:number;spellAttackBonus:number;mode:D20Mode;showTitle?:boolean;readOnly?:boolean;adjustments?:SpellRollAdjustments}>;
/** Un mismo desplegable con reglas y tiradas para el asistente y la pestaña Hechizos. */
export default function WizardSpellDetails({spell,characterLevel,spellAttackBonus,mode,showTitle=false,readOnly=false,adjustments}:WizardSpellDetailsProps){
 const [result,setResult]=useState('');
 const scaledRange=spellRangeFeetForCharacter(spell,characterLevel);
 function rollAttack(){try{const r=rollD20(spellAttackBonus,mode);setResult(`Ataque mágico: ${r.dice.join(' / ')} ${spellAttackBonus>=0?'+':'−'} ${Math.abs(spellAttackBonus)} = ${r.total}`);}catch(e){setResult(e instanceof Error?e.message:'Error de tirada');}}
 function rollDice(formula:string,label:string,damageRoll:boolean,healingRoll:boolean){try{
  const bonus=damageRoll?(adjustments?.damageBonus??0):healingRoll?(adjustments?.healingBonus??0):0;
  const r=damageRoll?rollSpellDamage(formula,bonus):rollSpellDice(formula);
  const total=healingRoll?Math.max(0,r.total+bonus):r.total;
  const base=r.modifier===0?'':r.modifier>0?` + ${r.modifier}`:` − ${-r.modifier}`;
  const extra=bonus===0?'':bonus>0?` + ${bonus} (${(healingRoll?adjustments?.healingBonusLabel:adjustments?.damageBonusLabel)??'Carisma'})`:` − ${-bonus} (${(healingRoll?adjustments?.healingBonusLabel:adjustments?.damageBonusLabel)??'Carisma'})`;
  setResult(`${label}: [${r.dice.join(', ')}]${base}${extra} = ${total}`);
 }catch(e){setResult(e instanceof Error?e.message:'Error de tirada');}}
 return <details className="wizard-spell-details">
  <summary>{showTitle?`${spell.name} · `:''}{readOnly?'Ver ficha del conjuro':'Ver reglas y tiradas'}</summary>
  <div className="wizard-spell-details-body">
   <p className="wizard-spell-full-text">{spell.description}</p>
   <div className="wizard-spell-facts">
    <span><strong>Escuela</strong>{SCHOOL_NAMES[spell.school]??spell.school}</span>
    {spell.castingTime&&<span><strong>Lanzamiento</strong>{presentCast(spell.castingTime)}</span>}
    {spell.range&&<span><strong>Alcance</strong>{adjustments?.rangeFeet!==undefined?`${adjustments.rangeFeet} pies (${adjustments.rangeLabel??'invocación'})`:scaledRange!==undefined?`${scaledRange} pies`:presentRange(spell.range)}</span>}
    {spell.components&&<span><strong>Componentes</strong>{spell.components}</span>}
    {spell.duration&&<span><strong>Duración</strong>{presentDuration(spell.duration)}</span>}
    {spell.ritual&&<span><strong>Ritual</strong>Sí</span>}
   </div>
   {!readOnly&&(spell.attack||spell.rolls.length>0)&&<div className="wizard-spell-rolls" aria-label={`Tiradas de ${spell.name}`}>
    {spell.attack&&<button type="button" onClick={rollAttack}>Tirar ataque mágico · d20</button>}
    {spell.rolls.map((roll,index)=>{
      const formula=spellDiceForCharacter(roll.formula,spell.cantripScales&&roll.scales!==false,characterLevel);
      const isDamage=/^daño\b/i.test(roll.label);
      const isHealing=/^curación\b/i.test(roll.label);
      const bonus=isDamage?(adjustments?.damageBonus??0):isHealing?(adjustments?.healingBonus??0):0;
      const formattedBonus=bonus===0?'':bonus>0?` +${bonus}`:` ${bonus}`;
      return <button type="button" key={`${spell.id}-${index}`} onClick={()=>rollDice(formula,roll.label,isDamage,isHealing)}>{roll.label} · {formula}{formattedBonus}</button>;
    })}
   </div>}
   {adjustments?.notes&&adjustments.notes.length>0&&<div className="muted-note" aria-label="Reglas de los modificadores aplicados"><strong>Modificadores aplicados:</strong><ul>{adjustments.notes.map((note,index)=><li key={`${spell.id}-inv-${index}`}>{note}</li>)}</ul></div>}
   {result&&<output className="wizard-spell-result" aria-live="polite">{result}</output>}
   <p className="muted-note">Resumen de consulta del SRD 5.2.1. Para condiciones, escalados y excepciones no resumidos, consulta la regla completa del SRD. {readOnly?'Las tiradas se realizan desde la hoja de cada personaje.':'Las tiradas no gastan ranuras ni aplican efectos automáticamente.'}</p>
  </div>
 </details>;
}
