"use client";

import {ABILITIES,type Ability,type AbilityScores} from '../../../../packages/rules-engine/src/abilities';
import {ALTERNATIVE_FEATS,ALTERNATIVE_FEAT_DESCRIPTIONS,type AlternativeFeatId,type FeatClass} from '../../../../packages/rules-engine/src/feats';
import {SKILLED_OPTIONS,TOOL_NAMES} from '../../../../packages/rules-engine/src/origin-feats';
import {SKILL_NAMES} from '../../../../packages/rules-engine/src/proficiencies';
import {SPELL_LISTS,MAGIC_ABILITY_OPTIONS,spellName,type MagicInitiateSelection,type SpellListId} from '../../../../packages/rules-engine/src/origin-magic';
import type {FighterAbilityImprovement} from '../../../../packages/rules-engine/src/progression';

const LABELS:Record<Ability,string>={strength:'Fuerza',dexterity:'Destreza',constitution:'Constitución',intelligence:'Inteligencia',wisdom:'Sabiduría',charisma:'Carisma'};
const DEFAULT_MAGIC:MagicInitiateSelection={list:'druid',spellcastingAbility:'wisdom',cantrips:[...SPELL_LISTS.druid.cantrips.slice(0,2)],level1Spell:SPELL_LISTS.druid.level1[0]};
function featChoice(feat:AlternativeFeatId,first:Ability,scores:AbilityScores):FighterAbilityImprovement{
 return {mode:'feat',feat,first:feat==='grappler'?(scores.strength>=13&&scores.strength<20?'strength':'dexterity'):first,
  ...(feat==='magic_initiate'?{details:{magicInitiate:DEFAULT_MAGIC}}:feat==='skilled'?{details:{skilledProficiencies:SKILLED_OPTIONS.slice(0,3)}}:{})};
}
export default function FeatChoicePicker({value,onChange,scores,classId}:{value:FighterAbilityImprovement;onChange:(value:FighterAbilityImprovement)=>void;scores:AbilityScores;classId:FeatClass|'druid'|'paladin'}){
 const isFeat=value.mode==='feat';
 const feat=value.feat??'grappler';
 const magic=value.details?.magicInitiate??DEFAULT_MAGIC;
 const skilled=value.details?.skilledProficiencies??SKILLED_OPTIONS.slice(0,3);
 const updateMagic=(selection:MagicInitiateSelection)=>onChange({...value,mode:'feat',feat:'magic_initiate',details:{magicInitiate:selection}});
 const available=(Object.keys(ALTERNATIVE_FEATS) as AlternativeFeatId[]).filter(id=>{
  if(id.startsWith('style_')&&classId!=='fighter'&&classId!=='paladin'&&classId!=='ranger')return false;
  if(id==='grappler'&&scores.strength<13&&scores.dexterity<13)return false;
  return true;
 });
 return <>
  <label className="field"><span>Tipo de dote</span><select value={isFeat?'feat':'asi'} onChange={e=>onChange(e.target.value==='asi'?{mode:'plus_two',first:value.first}:featChoice(available.includes('grappler')?'grappler':available.includes('savage_attacker')?'savage_attacker':available[0],value.first,scores))}>
   <option value="asi">Mejora de característica (general)</option><option value="feat">Otra dote del SRD 5.2.1</option>
  </select></label>
  {!isFeat?<>
   <label className="field"><span>Distribución</span><select value={value.mode} onChange={e=>onChange(e.target.value==='plus_two'?{mode:'plus_two',first:value.first}:{mode:'two_ones',first:value.first,second:ABILITIES.find(a=>a!==value.first)!})}>
    <option value="plus_two">+2 en una característica</option><option value="two_ones">+1 en dos características distintas</option>
   </select></label>
   <label className="field"><span>Primera característica</span><select value={value.first} onChange={e=>{const first=e.target.value as Ability;onChange({...value,first,...(value.mode==='two_ones'&&value.second===first?{second:ABILITIES.find(a=>a!==first)}:{})});}}>{ABILITIES.map(a=><option key={a} value={a}>{LABELS[a]} ({scores[a]})</option>)}</select></label>
   {value.mode==='two_ones'&&<label className="field"><span>Segunda característica</span><select value={value.second??''} onChange={e=>onChange({...value,second:e.target.value as Ability})}>{ABILITIES.filter(a=>a!==value.first).map(a=><option key={a} value={a}>{LABELS[a]} ({scores[a]})</option>)}</select></label>}
   <p className="level-wizard-explanation">La dote Mejora de característica no puede elevar una puntuación por encima de 20.</p>
  </>:<>
   <label className="field"><span>Dote alternativa</span><select value={feat} onChange={e=>onChange(featChoice(e.target.value as AlternativeFeatId,value.first,scores))}>{available.map(id=><option value={id} key={id}>{ALTERNATIVE_FEATS[id]}</option>)}</select></label>
   <p className="level-wizard-explanation">{ALTERNATIVE_FEAT_DESCRIPTIONS[feat]}</p>
   {feat==='grappler'&&<label className="field"><span>Característica que aumenta +1</span><select value={['strength','dexterity'].includes(value.first)?value.first:'strength'} onChange={e=>onChange({...value,first:e.target.value as Ability})}>{(['strength','dexterity'] as Ability[]).map(a=><option value={a} key={a} disabled={scores[a]>=20}>{LABELS[a]} ({scores[a]})</option>)}</select></label>}
   {feat==='magic_initiate'&&<>
    <label className="field"><span>Lista de conjuros</span><select value={magic.list} onChange={e=>{const list=e.target.value as SpellListId;updateMagic({...magic,list,cantrips:SPELL_LISTS[list].cantrips.slice(0,2),level1Spell:SPELL_LISTS[list].level1[0]});}}>{(Object.keys(SPELL_LISTS) as SpellListId[]).map(list=><option key={list} value={list}>{SPELL_LISTS[list].label}</option>)}</select></label>
    <label className="field"><span>Característica para los conjuros</span><select value={magic.spellcastingAbility} onChange={e=>updateMagic({...magic,spellcastingAbility:e.target.value as MagicInitiateSelection['spellcastingAbility']})}>{MAGIC_ABILITY_OPTIONS.map(a=><option value={a} key={a}>{LABELS[a]}</option>)}</select></label>
    {[0,1].map(index=><label className="field" key={index}><span>Truco {index+1}</span><select value={magic.cantrips[index]} onChange={e=>{const cantrips=[...magic.cantrips];cantrips[index]=e.target.value;updateMagic({...magic,cantrips});}}>{SPELL_LISTS[magic.list].cantrips.map(id=><option key={id} value={id} disabled={magic.cantrips[1-index]===id}>{spellName(id)}</option>)}</select></label>)}
    <label className="field"><span>Conjuro de nivel 1</span><select value={magic.level1Spell} onChange={e=>updateMagic({...magic,level1Spell:e.target.value})}>{SPELL_LISTS[magic.list].level1.map(id=><option key={id} value={id}>{spellName(id)}</option>)}</select></label>
   </>}
   {feat==='skilled'&&[0,1,2].map(index=><label className="field" key={index}><span>Competencia {index+1}</span><select value={skilled[index]} onChange={e=>{const items=[...skilled];items[index]=e.target.value;onChange({...value,details:{skilledProficiencies:items}});}}>{SKILLED_OPTIONS.map(id=><option value={id} key={id} disabled={skilled.some((other,i)=>i!==index&&other===id)}>{id.startsWith('skill:')?`Habilidad: ${SKILL_NAMES[id.slice(6) as keyof typeof SKILL_NAMES]}`:`Herramienta: ${TOOL_NAMES[id.slice(5) as keyof typeof TOOL_NAMES]}`}</option>)}</select></label>)}
  </>}
 </>;
}
