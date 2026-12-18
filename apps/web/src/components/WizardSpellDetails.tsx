'use client';
import {isSpellAttackEffect,spellHitDamage,rollSpellHitDamage,rollSuperiorMarkedDamage,type SpellAttackEffectId} from '../../../../packages/rules-engine/src/spell-attack-effects';
import {useSpellAttackEffects,SpellAttackEffectControl,SpellHitOptions,hitEffects} from './SpellAttackEffects';
import {parseSpellDice,spellFormulaForSlot} from '../../../../packages/rules-engine/src/spell-dice';
import {useState} from 'react';
import {WeaponRollCards,weaponAttackCard,type WeaponRollCard} from './WeaponRollCards';
import {rollD20,type D20Mode,type D20Result,type D20Correction} from '../../../../packages/rules-engine/src/d20';
import {rollSpellDice,rollSpellDamage,maximizeSpellHealing} from '../../../../packages/rules-engine/src/spell-dice';
import {spellDiceForCharacter,spellRangeFeetForCharacter,type WizardSpellRule} from '../../../../packages/rules-engine/src/wizard-spell-details';

const SCHOOL_NAMES:Record<string,string>={abjuration:'Abjuración',conjuration:'Conjuración',divination:'Adivinación',enchantment:'Encantamiento',evocation:'Evocación',illusion:'Ilusión',necromancy:'Nigromancia',transmutation:'Transmutación'};
function presentCast(value:string){return value.replace(/Bonus Action/gi,'Acción adicional').replace(/Reaction/gi,'Reacción').replace(/Action/gi,'Acción').replace(/Ritual/gi,'Ritual').replace(/l minute|1 minute/gi,'1 minuto').replace(/l hour|1 hour/gi,'1 hora');}
function presentRange(value:string){return value.replace(/Self/gi,'Personal').replace(/Touch/gi,'Toque').replace(/(\d+) feet/gi,'$1 pies');}
function presentDuration(value:string){return value.replace(/Concentration/gi,'Concentración').replace(/Instantaneous/gi,'Instantánea').replace(/up to/gi,'hasta').replace(/minute/gi,'minuto').replace(/hour/gi,'hora').replace(/round/gi,'asalto').replace(/Until dispelled/gi,'Hasta disipación');}
/** Ajustes pasivos opcionales aportados por la clase o un módulo.
 * El componente compartido no necesita conocer qué clase concede el efecto.
 */
export type SpellRollAdjustments=Readonly<{rollCards?:boolean;maximizeHealingDice?:boolean;irresistibleOffenseBonus?:number;fixedHealing?:Readonly<{base:number;perSlotLevel:number}>;onConfirmHealingOther?:(slotLevel:number)=>boolean;damageBonus?:number;damageBonusLabel?:string;healingBonus?:number;healingBonusLabel?:string;rangeFeet?:number;rangeLabel?:string;notes?:readonly string[];slotCasting?:Readonly<{maxLevel:number;extraDicePerLevel:number;extraDicePerRoll?:readonly number[];allowFreeCast?:boolean;freeSpellAttackBonus?:number;freeHealingBonus?:number;freeHealingBonusLabel?:string;healingSlotBonusBase?:number;healingSlotBonusLabel?:string}>}>;
export type WizardSpellDetailsProps=Readonly<{spell:WizardSpellRule;characterLevel:number;spellAttackBonus:number;mode:D20Mode;showTitle?:boolean;readOnly?:boolean;adjustments?:SpellRollAdjustments;d20Correction?:D20Correction}>;
/** Un mismo desplegable con reglas y tiradas para el asistente y la pestaña Hechizos. */
export default function WizardSpellDetails({spell,characterLevel,spellAttackBonus,mode,showTitle=false,readOnly=false,adjustments,d20Correction}:WizardSpellDetailsProps){
 const [result,setResult]=useState('');
 const [cards,setCards]=useState<readonly WeaponRollCard[]>([]),[pendingHealingSlot,setPendingHealingSlot]=useState(0);
 const [chosenSlotLevel,setChosenSlotLevel]=useState(spell.level);
 const slotCasting=adjustments?.slotCasting,slotLevel=slotCasting?(chosenSlotLevel===0&&slotCasting.allowFreeCast?0:Math.max(spell.level,Math.min(slotCasting.maxLevel,chosenSlotLevel))):spell.level;
 const slotHealingBonus=slotCasting?.healingSlotBonusBase!==undefined&&slotLevel>0?slotCasting.healingSlotBonusBase+slotLevel:0;
 const baseHealingBonus=slotCasting&&slotLevel===0&&slotCasting.freeHealingBonus!==undefined?slotCasting.freeHealingBonus:adjustments?.healingBonus??0;
 const actualSpellAttackBonus=slotCasting&&slotLevel===0&&slotCasting.freeSpellAttackBonus!==undefined?slotCasting.freeSpellAttackBonus:spellAttackBonus;
 const healingBonus=baseHealingBonus+slotHealingBonus;
 const healingLabel=[baseHealingBonus?(slotCasting&&slotLevel===0&&slotCasting.freeHealingBonusLabel?slotCasting.freeHealingBonusLabel:adjustments?.healingBonusLabel??'Característica mágica'):'',slotHealingBonus?slotCasting?.healingSlotBonusLabel??'Rasgo de clase':''].filter(Boolean).join(' + ');
 const [lastAttack,setLastAttack]=useState<D20Result|null>(null);
 const [applyOffense,setApplyOffense]=useState(true);
 const controller=useSpellAttackEffects();const effects=controller?.effects??{};
 const isEffect=isSpellAttackEffect(spell.id);
 const [omitted,setOmitted]=useState<SpellAttackEffectId[]>([]);
 const [critical,setCritical]=useState(false);
 // Los conjuros mixtos requieren confirmar que la tirada concreta es el impacto, no la salvación o daño posterior.
 const mixed=['melfs_acid_arrow','giant_insect','bigbys_hand'].includes(spell.id);
 const [confirmHit,setConfirmHit]=useState(!mixed);
 const hitEligible=spell.attack&&confirmHit;
 const activeHitEffects=hitEffects(effects,omitted);
 const hasRiders=spellHitDamage(effects,'spell').length>0;
 const scaledRange=spellRangeFeetForCharacter(spell,characterLevel);
 function rollAttack(){setCards([]);setPendingHealingSlot(0);try{setLastAttack(null);const r=rollD20(actualSpellAttackBonus,mode);setLastAttack(r);setApplyOffense(true);if(adjustments?.rollCards){setCards([weaponAttackCard('Ataque mágico',r)]);setResult('');return;}setResult(`Ataque mágico: ${r.dice.join(' / ')} ${actualSpellAttackBonus>=0?'+':'−'} ${Math.abs(actualSpellAttackBonus)} = ${r.total}`);}catch(e){setResult(e instanceof Error?e.message:'Error de tirada');}}
 function rollDice(formula:string,label:string,damageRoll:boolean,healingRoll:boolean){setCards([]);setPendingHealingSlot(0);try{setLastAttack(null);
  const bonus=damageRoll?(adjustments?.damageBonus??0):healingRoll?healingBonus:0;
  const onHit=damageRoll&&hitEligible&&(spell.id!=='ice_knife'||/^impacto/i.test(label));
  const offense=onHit&&lastAttack?.chosen===20&&applyOffense?(adjustments?.irresistibleOffenseBonus??0):0;
  const parsed=onHit&&critical?parseSpellDice(formula):undefined;
  const actualFormula=parsed?String(parsed.count*2)+'d'+parsed.sides+(parsed.modifier===0?'':parsed.modifier>0?'+'+parsed.modifier:String(parsed.modifier)):formula;
  const maximized=healingRoll&&adjustments?.maximizeHealingDice;
  const r=maximized?maximizeSpellHealing(actualFormula):damageRoll?rollSpellDamage(actualFormula,bonus):rollSpellDice(actualFormula);
  const total=healingRoll?Math.max(0,r.total+bonus):r.total;
  const base=r.modifier===0?'':r.modifier>0?` + ${r.modifier}`:` − ${-r.modifier}`;
  const extra=bonus===0?'':bonus>0?` + ${bonus} (${(healingRoll?healingLabel:adjustments?.damageBonusLabel)??'Carisma'})`:` − ${-bonus} (${(healingRoll?healingLabel:adjustments?.damageBonusLabel)??'Carisma'})`;
  const riders=onHit?rollSpellHitDamage(activeHitEffects,'spell',critical):[];
  const detail=riders.map(part=>part.label+' · '+part.type+': ['+part.dice.join(', ')+'] = '+part.total);
  // Presa superior se activa al causar daño, no exclusivamente al impactar con ataque.
  const secondary=damageRoll&&controller?.rangerSuperiorPrey?rollSuperiorMarkedDamage(effects):undefined;
  if(adjustments?.rollCards){
   const note=[bonus!==0?(healingRoll?healingLabel:adjustments?.damageBonusLabel):'',healingRoll?'PG de curación.':'',maximized?'Curación suprema · dados máximos, sin tirada.':'',onHit&&critical?'Impacto crítico.':''].filter(Boolean).join(' · ');
   setCards([{label,kind:'damage',dice:r.dice,bonus:r.modifier+bonus,total,formula:actualFormula,note},...(offense?[{label:'Ofensiva irresistible · '+label,kind:'damage' as const,dice:[],bonus:0,fixedDamage:offense,total:offense,formula:'Daño fijo · 20 natural',note:'No se duplica en crítico.'}]:[]),...riders.map(part=>({label:part.label+' · '+part.type,kind:'damage' as const,dice:part.dice,bonus:0,total:part.total,formula:`${part.dice.length} dados`})),...(secondary?[{label:secondary.label,kind:'damage' as const,dice:secondary.dice,bonus:0,total:secondary.total,formula:'Daño secundario',secondaryTarget:true}]:[])]);
   setResult(riders.length||secondary||offense?'Total '+(secondary?'al objetivo principal ':'')+'antes de resistencias: '+(total+offense+riders.reduce((sum,part)=>sum+part.total,0)):'');
   if(healingRoll&&total>0&&slotLevel>0&&adjustments.onConfirmHealingOther)setPendingHealingSlot(slotLevel);
  }else{  setResult([`${label}: [${r.dice.join(', ')}]${base}${extra} = ${total}`,...detail,...(riders.length||secondary?['Total '+(secondary?'al objetivo principal ':'')+'antes de resistencias: '+(total+offense+riders.reduce((sum,part)=>sum+part.total,0))]:[]),...(secondary?[secondary.label+': ['+secondary.dice.join(', ')+'] = '+secondary.total]:[])].join(' · '));}if(onHit)setOmitted([]);if(secondary)controller?.configure('hunters_mark',{superiorPrey:false});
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
   {!readOnly&&slotCasting&&spell.level>0&&<label className="field"><span>Espacio usado para la tirada (no se gasta automáticamente)</span><select value={slotLevel} onChange={event=>{setChosenSlotLevel(Number(event.target.value));setResult('');setCards([]);setPendingHealingSlot(0);setLastAttack(null);}}>{slotCasting.allowFreeCast&&<option value={0}>Sin gastar espacio (uso gratuito)</option>}{Array.from({length:Math.max(0,slotCasting.maxLevel-spell.level+1)},(_,i)=>spell.level+i).map(level=><option key={level} value={level}>Nivel {level}</option>)}</select>{slotHealingBonus>0&&<small>{slotCasting.healingSlotBonusLabel??'Rasgo de clase'}: +{slotHealingBonus} PG por criatura.</small>}</label>}
   {!readOnly&&adjustments?.fixedHealing&&<div className="wizard-spell-rolls"><p>Curación fija: <strong>{adjustments.fixedHealing.base+Math.max(0,slotLevel-spell.level)*adjustments.fixedHealing.perSlotLevel+healingBonus} PG</strong>{healingLabel?' · '+healingLabel:''}. No requiere tirada.</p>{slotLevel>0&&adjustments.onConfirmHealingOther&&<button type="button" disabled={pendingHealingSlot>0} onClick={()=>{setResult('Curación fija registrada. Aplica los PG al objetivo en mesa.');setPendingHealingSlot(slotLevel);}}>Registrar curación con espacio</button>}</div>}
   {!readOnly&&isEffect&&<SpellAttackEffectControl spellId={spell.id}/>}
   {!readOnly&&!isEffect&&spell.attack&&spell.rolls.length>0&&<>{(mixed||hasRiders)&&<label className="overview-panel-note"><input type="checkbox" checked={confirmHit} onChange={event=>setConfirmHit(event.target.checked)}/> La siguiente tirada corresponde a un impacto propio (no salvación, daño posterior o ataque de otra criatura)</label>}{hitEligible&&<><label className="overview-panel-note"><input type="checkbox" checked={critical} onChange={event=>setCritical(event.target.checked)}/> Impacto crítico</label>{lastAttack?.chosen===20&&!!adjustments?.irresistibleOffenseBonus&&<label className="overview-panel-note"><input type="checkbox" checked={applyOffense} onChange={event=>setApplyOffense(event.target.checked)}/> Ofensiva irresistible · +{adjustments.irresistibleOffenseBonus} al daño de ese impacto</label>}{hasRiders&&<SpellHitOptions kind="spell" omitted={omitted} onOmit={setOmitted}/>}</>}</>}
   {!readOnly&&!isEffect&&(spell.attack||spell.rolls.length>0)&&<div className="wizard-spell-rolls" aria-label={`Tiradas de ${spell.name}`}>
    {spell.attack&&<button type="button" onClick={rollAttack}>Tirar ataque mágico · d20</button>}
    {spell.rolls.map((roll,index)=>{
      const baseFormula=spellDiceForCharacter(roll.formula,spell.cantripScales&&roll.scales!==false,characterLevel);
      const formula=slotCasting?spellFormulaForSlot(baseFormula,spell.level,slotLevel,slotCasting.extraDicePerRoll?.[index]??slotCasting.extraDicePerLevel):baseFormula;
      const isDamage=/^daño\b/i.test(roll.label)||spell.attack&&/^(puño|apretón)/i.test(roll.label)||spell.id==='ice_knife'&&/^(impacto|explosión)/i.test(roll.label);
      const isHealing=/^curación\b/i.test(roll.label);
      const bonus=isDamage?(adjustments?.damageBonus??0):isHealing?healingBonus:0;
      const formattedBonus=bonus===0?'':bonus>0?` +${bonus}`:` ${bonus}`;
      return <button type="button" key={`${spell.id}-${index}`} onClick={()=>rollDice(formula,roll.label,isDamage,isHealing)}>{roll.label} · {formula}{formattedBonus}{isHealing&&adjustments?.maximizeHealingDice?` · máximo ${Math.max(0,maximizeSpellHealing(formula).total+bonus)} PG`:null}</button>;
    })}
   </div>}
   {adjustments?.notes&&adjustments.notes.length>0&&<div className="muted-note" aria-label="Reglas de los modificadores aplicados"><strong>Modificadores aplicados:</strong><ul>{adjustments.notes.map((note,index)=><li key={`${spell.id}-inv-${index}`}>{note}</li>)}</ul></div>}
   {adjustments?.rollCards&&<WeaponRollCards rolls={cards}/>}
   {!readOnly&&pendingHealingSlot>0&&adjustments?.onConfirmHealingOther&&<button type="button" className="overview-roll-button" onClick={()=>{if(adjustments.onConfirmHealingOther?.(pendingHealingSlot)){setPendingHealingSlot(0);setResult('Sanador bendito: curación propia aplicada.');}}}>Sanador bendito · +{2+pendingHealingSlot} PG (he curado a otra criatura con espacio)</button>}
   {result&&<output className="wizard-spell-result" aria-live="polite">{result}</output>}
   {!readOnly&&lastAttack&&lastAttack.chosen<20&&d20Correction?.available&&<button type="button" className="overview-roll-button" onClick={()=>{try{const total=d20Correction.apply(lastAttack.chosen,lastAttack.modifier);setResult(`${d20Correction.label}: dado original ${lastAttack.chosen} (${lastAttack.dice.join(' / ')}) → 20; total ${total}. Impacto crítico.`);setCritical(true);setLastAttack(null);}catch(e){setResult(e instanceof Error?e.message:'No se pudo aplicar la corrección');}}}>{d20Correction.label} (si fallaste)</button>}
   <p className="muted-note">Resumen de consulta del SRD 5.2.1. Para condiciones, escalados y excepciones no resumidos, consulta la regla completa del SRD. {readOnly?'Las tiradas se realizan desde la hoja de cada personaje.':'Las tiradas no gastan ranuras ni aplican efectos automáticamente.'}</p>
  </div>
 </details>;
}
