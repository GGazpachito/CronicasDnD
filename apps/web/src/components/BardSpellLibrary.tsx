'use client';
import {SHARED_SPELL_RULES,SHARED_CLASS_SPELL_LISTS,sharedSpellRule} from '../../../../packages/rules-engine/src/shared-spell-catalog';
import {BARD_LEVEL_ONE_IDS} from '../../../../packages/rules-engine/src/bard-spells';
import type {CalculatedBard,GuidedBardInput} from '../../../../packages/rules-engine/src/bard';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import SpellLibraryPanel from './SpellLibraryPanel';
import type {SpellRollAdjustments} from './WizardSpellDetails';
export default function BardSpellLibrary({input,sheet,mode,onPrepared}:{input:GuidedBardInput;sheet:CalculatedBard;mode:D20Mode;onPrepared:(id:string,checked:boolean)=>void}){
 const grants=sheet.spells,originIds=[...new Set(grants.map(g=>g.id))],classIds=[...input.preparedIds,...input.cantripIds],ids=[...new Set([...classIds,...originIds])];
 const bonuses:Record<string,number>={},adjustments:Record<string,SpellRollAdjustments>={};
 for(const rule of SHARED_SPELL_RULES)adjustments[rule.id]={rollCards:true};
 for(const grant of grants)if(!classIds.includes(grant.id)&&!Object.hasOwn(bonuses,grant.id))bonuses[grant.id]=sheet.proficiencyBonus+sheet.abilityModifiers[grant.spellcastingAbility];
 for(const id of ids){
  const rule=sharedSpellRule(id);if(!rule)continue;
  const bonus=bonuses[id]??sheet.spellAttackBonus,modifier=bonus-sheet.proficiencyBonus,free=grants.find(g=>g.id===id&&g.freeCastPerLongRest);
  const heal=id==='cure_wounds'||id==='healing_word';
  const notes:string[]=[];
  if(originIds.includes(id))notes.push(`${classIds.includes(id)?'Con la clase':'Con el origen'}: ataque ${bonus>=0?'+':''}${bonus}, CD ${8+bonus}.`);
  if(free){const freeBonus=sheet.proficiencyBonus+sheet.abilityModifiers[free.spellcastingAbility];notes.push(`Uso gratuito: ataque ${freeBonus>=0?'+':''}${freeBonus}, CD ${8+freeBonus}.`);}
  if(id==='true_strike')notes.push('Resuelve el ataque en el módulo Ataques: activa Golpe verdadero y utiliza un arma competente.');
  if(id==='heroism')notes.push(`PG temporales al inicio del turno: ${Math.max(0,modifier)} (no acumulables; aplica en mesa).`);
  adjustments[id]={...adjustments[id],...(heal?{healingBonus:modifier,healingBonusLabel:bonuses[id]===undefined?'Carisma':'Característica de origen'}:{}),...(free&&rule.level===1&&(rule.attack||rule.rolls.length>0)?{slotCasting:{maxLevel:1,extraDicePerLevel:0,allowFreeCast:true,freeSpellAttackBonus:sheet.proficiencyBonus+sheet.abilityModifiers[free.spellcastingAbility],freeHealingBonus:sheet.abilityModifiers[free.spellcastingAbility],freeHealingBonusLabel:'Característica de origen'}}:{}),...(notes.length?{notes}:{})};
 }
 return <><SpellLibraryPanel rules={SHARED_SPELL_RULES} classLists={[...SHARED_CLASS_SPELL_LISTS,{id:'bard_origin',label:'Magia de origen',spellIds:originIds}]} selection={{learnedIds:ids,preparedIds:ids}} limits={{cantrips:sheet.cantripMaximum,learnedMinimum:0,prepared:sheet.preparedMaximum}} ordinaryCantripIds={input.cantripIds} ordinaryPreparedIds={input.preparedIds} grantedSpellIds={[...input.cantripIds,...originIds]} characterLevel={sheet.level} spellAttackBonus={sheet.spellAttackBonus} spellSaveDC={sheet.spellSaveDC} spellAttackBonuses={bonuses} spellAdjustments={adjustments} readOnlyDetails={sheet.spellcastingBlocked} mode={mode} maxSlotLevel={1} flexibleRepertoire editableForSpell={id=>BARD_LEVEL_ONE_IDS.includes(id)} onLearned={onPrepared} onPrepared={onPrepared} learnedLabel="Disponibles" note="Los trucos y preparados ordinarios se cuentan aparte de la magia de origen. Los preparados cambian al subir de nivel; las casillas permiten correcciones de mesa. Las tiradas no consumen espacios ni usos gratuitos."/>{grants.length>0&&<details className="shared-spells-origin"><summary>Magia de origen y dotes</summary><ul>{grants.map((g,i)=><li key={i}>{sharedSpellRule(g.id)?.name??g.name} · {g.spellcastingAbility} · ataque {sheet.proficiencyBonus+sheet.abilityModifiers[g.spellcastingAbility]} · CD {8+sheet.proficiencyBonus+sheet.abilityModifiers[g.spellcastingAbility]}{g.freeCastPerLongRest?' · uso gratuito por descanso largo':''}</li>)}</ul><p className="muted-note">Si coincide con un conjuro de clase, se usa Carisma al gastar espacio. Las tiradas gratuitas usan la primera fuente de origen aplicable; otras fuentes se resuelven en mesa.</p></details>}</>;
}
