'use client';
import {SHARED_SPELL_RULES,SHARED_CLASS_SPELL_LISTS,sharedSpellRule} from '../../../../packages/rules-engine/src/shared-spell-catalog';
import {PALADIN_LEVEL_ONE_IDS} from '../../../../packages/rules-engine/src/paladin-spells';
import type {CalculatedPaladin,GuidedPaladinInput} from '../../../../packages/rules-engine/src/paladin';
import type {WizardSpellRule} from '../../../../packages/rules-engine/src/wizard-spell-details';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import SpellLibraryPanel from './SpellLibraryPanel';
import type {SpellRollAdjustments} from './WizardSpellDetails';
export default function PaladinSpellLibrary({input,sheet,mode,onPrepared}:{input:GuidedPaladinInput;sheet:CalculatedPaladin;mode:D20Mode;onPrepared:(id:string,checked:boolean)=>void}){
 const grants=sheet.spells,originIds=[...new Set(grants.map(g=>g.id))],classIds=[...input.preparedIds,...sheet.alwaysPreparedIds,...sheet.blessedCantripIds],ids=[...new Set([...classIds,...originIds])];
 const extra:WizardSpellRule[]=grants.filter(g=>!sharedSpellRule(g.id)).map(g=>({id:g.id,name:g.name,level:g.level,school:'Origen',description:'Conjuro de origen; ficha detallada pendiente en el catálogo maestro.',attack:false,rolls:[],cantripScales:false}));
 const rules=[...new Map([...SHARED_SPELL_RULES,...extra].map(rule=>[rule.id,rule])).values()];
 const bonuses:Record<string,number>={},adjustments:Record<string,SpellRollAdjustments>={};
 for(const grant of grants)if(!classIds.includes(grant.id)&&!Object.hasOwn(bonuses,grant.id))bonuses[grant.id]=sheet.proficiencyBonus+sheet.abilityModifiers[grant.spellcastingAbility];
 for(const id of ['cure_wounds','healing_word'])adjustments[id]={healingBonus:(bonuses[id]??sheet.spellAttackBonus)-sheet.proficiencyBonus,healingBonusLabel:bonuses[id]===undefined?'Carisma':'Característica de origen'};
 const cantrips=[...new Set([...sheet.blessedCantripIds,...originIds.filter(id=>grants.find(g=>g.id===id)?.level===0)])];
 const originLeveled=originIds.filter(id=>!cantrips.includes(id)&&!classIds.includes(id));
 return <><SpellLibraryPanel rules={rules} classLists={[...SHARED_CLASS_SPELL_LISTS,{id:'paladin_origin',label:'Magia de origen',spellIds:originIds},{id:'blessed_warrior',label:'Guerrero bendecido',spellIds:sheet.blessedCantripIds}]} selection={{learnedIds:ids,preparedIds:ids}} limits={{cantrips:cantrips.length,learnedMinimum:0,prepared:sheet.preparedMaximum+originLeveled.length+sheet.alwaysPreparedIds.length}} characterLevel={sheet.level} spellAttackBonus={sheet.spellAttackBonus} spellSaveDC={sheet.spellSaveDC} spellAttackBonuses={bonuses} spellAdjustments={adjustments} mode={mode} maxSlotLevel={1} flexibleRepertoire grantedSpellIds={[...originIds,...sheet.alwaysPreparedIds,...sheet.blessedCantripIds]} editableForSpell={id=>(PALADIN_LEVEL_ONE_IDS as readonly string[]).includes(id)&&!originIds.includes(id)&&!sheet.alwaysPreparedIds.includes(id)} onLearned={onPrepared} onPrepared={onPrepared} learnedLabel="Disponibles" knownLabel="Disponibles" note={`Referencia SRD: ${sheet.preparedMaximum} preparados ordinarios. Castigo divino (desde nivel 2) y los conjuros concedidos no cuentan. Los castigos lanzados desde Ataques descuentan su coste; las tiradas de Hechizos son consultas, gestiona sus espacios manualmente.`}/>{grants.length>0&&<details className="shared-spells-origin"><summary>Magia de origen</summary><ul>{grants.map((g,i)=><li key={`${g.source}:${g.id}:${i}`}>{g.name} · {g.spellcastingAbility} · ataque {sheet.proficiencyBonus+sheet.abilityModifiers[g.spellcastingAbility]} · CD {8+sheet.proficiencyBonus+sheet.abilityModifiers[g.spellcastingAbility]}{g.freeCastPerLongRest?' · uso gratuito por descanso largo':''}</li>)}</ul></details>}</>;
}
