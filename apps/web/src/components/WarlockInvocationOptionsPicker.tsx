'use client';

import {ORIGIN_FEATS,SKILLED_OPTIONS,TOOL_NAMES,type OriginFeatId} from '../../../../packages/rules-engine/src/origin-feats';
import {MAGIC_ABILITY_OPTIONS,SPELL_LISTS,spellName,type MagicInitiateSelection,type SpellListId} from '../../../../packages/rules-engine/src/origin-magic';
import {SKILL_NAMES} from '../../../../packages/rules-engine/src/proficiencies';
import {type WarlockInvocationId,type WarlockInvocationOption} from '../../../../packages/rules-engine/src/warlock';
import {warlockSpellRule} from '../../../../packages/rules-engine/src/warlock-spells';

const DEFAULT_MAGIC:MagicInitiateSelection={list:'druid',spellcastingAbility:'wisdom',cantrips:SPELL_LISTS.druid.cantrips.slice(0,2),level1Spell:SPELL_LISTS.druid.level1[0]};
export function initialWarlockInvocationOption(id:WarlockInvocationId,known:readonly string[],legacyFeat?:'alert'|'savage_attacker'):WarlockInvocationOption{
 if(id==='lessons_of_the_first_ones')return {featId:legacyFeat??'alert'};
 if(['agonizing_blast','eldritch_spear','repelling_blast'].includes(id)){
  const selected=known.find(cantripId=>{
   const spell=warlockSpellRule(cantripId);
   return Boolean(spell?.id==='true_strike'||spell?.rolls.some(roll=>roll.label.toLowerCase().includes('daño')))&&
    (id!=='repelling_blast'||spell?.attack||spell?.id==='true_strike')&&
    (id!=='eldritch_spear'||Number.parseInt(spell?.range??'',10)>=10);
  });
  return {cantripId:known.includes('eldritch_blast')?'eldritch_blast':selected};
 }
 return {};
}

export default function WarlockInvocationOptionsPicker({invocations,options,knownCantrips,backgroundFeat,humanFeat,onChange}:{
 invocations:readonly WarlockInvocationId[];options:readonly WarlockInvocationOption[];knownCantrips:readonly string[];
 backgroundFeat:string;humanFeat?:string;onChange:(index:number,choice:WarlockInvocationOption)=>void;
}){
 const set=(index:number,patch:Partial<WarlockInvocationOption>)=>onChange(index,{...options[index],...patch});
 return <div className="warlock-invocation-parameters">
  {invocations.map((id,index)=>{
   const option=options[index]??{};
   if(['agonizing_blast','eldritch_spear','repelling_blast'].includes(id)){
    const eligible=[...new Set(knownCantrips)].filter(cantripId=>{
     const spell=warlockSpellRule(cantripId);
     return spell?.level===0&&(spell.id==='true_strike'||spell.rolls.some(roll=>roll.label.toLowerCase().includes('daño')))&&
      (id!=='repelling_blast'||spell.attack||spell.id==='true_strike')&&
      (id!=='eldritch_spear'||Number.parseInt(spell.range??'',10)>=10);
    });
    return <label className="field" key={index}><span>Invocación {index+1}: truco afectado</span>
     <select value={option.cantripId??''} onChange={event=>set(index,{cantripId:event.target.value})}>
      <option value="">Selecciona un truco</option>
      {eligible.map(cantripId=><option key={cantripId} value={cantripId} disabled={invocations.some((other,i)=>i!==index&&other===id&&options[i]?.cantripId===cantripId)}>{warlockSpellRule(cantripId)?.name??spellName(cantripId)}</option>)}
     </select><small>Debe ser un truco de Brujo conocido que cumpla el requisito. Las repeticiones necesitan trucos distintos.</small>
    </label>;
   }
   if(id!=='lessons_of_the_first_ones')return null;
   const feat=option.featId??'alert';
   const magic=option.featDetails?.magicInitiate??DEFAULT_MAGIC;
   const skilled=option.featDetails?.skilledProficiencies??SKILLED_OPTIONS.slice(0,3);
   const updateMagic=(selection:MagicInitiateSelection)=>set(index,{featDetails:{magicInitiate:selection}});
   return <fieldset className="level-wizard-fieldset" key={index}><legend>Invocación {index+1}: Lecciones de los Primeros</legend>
    <label className="field"><span>Dote de origen</span><select value={feat} onChange={event=>{
     const chosen=event.target.value as OriginFeatId;
     onChange(index,{featId:chosen,...(chosen==='magic_initiate'?{featDetails:{magicInitiate:DEFAULT_MAGIC}}:chosen==='skilled'?{featDetails:{skilledProficiencies:SKILLED_OPTIONS.slice(0,3)}}:{})});
    }}>{(Object.keys(ORIGIN_FEATS) as OriginFeatId[]).map(other=><option key={other} value={other} disabled={other===backgroundFeat||other===humanFeat||invocations.some((invocation,i)=>i!==index&&invocation===id&&options[i]?.featId===other)}>{ORIGIN_FEATS[other]}</option>)}</select></label>
    {feat==='magic_initiate'&&<>
     <label className="field"><span>Lista de conjuros</span><select value={magic.list} onChange={event=>{const list=event.target.value as SpellListId;updateMagic({...magic,list,cantrips:SPELL_LISTS[list].cantrips.slice(0,2),level1Spell:SPELL_LISTS[list].level1[0]});}}>{(Object.keys(SPELL_LISTS) as SpellListId[]).map(list=><option key={list} value={list}>{SPELL_LISTS[list].label}</option>)}</select></label>
     <label className="field"><span>Característica mágica</span><select value={magic.spellcastingAbility} onChange={event=>updateMagic({...magic,spellcastingAbility:event.target.value as MagicInitiateSelection['spellcastingAbility']})}>{MAGIC_ABILITY_OPTIONS.map(ability=><option key={ability} value={ability}>{ability}</option>)}</select></label>
     {[0,1].map(i=><label className="field" key={i}><span>Truco {i+1}</span><select value={magic.cantrips[i]} onChange={event=>{const cantrips=[...magic.cantrips];cantrips[i]=event.target.value;updateMagic({...magic,cantrips});}}>{SPELL_LISTS[magic.list].cantrips.map(cantrip=><option key={cantrip} value={cantrip} disabled={magic.cantrips[1-i]===cantrip}>{spellName(cantrip)}</option>)}</select></label>)}
     <label className="field"><span>Conjuro de nivel 1</span><select value={magic.level1Spell} onChange={event=>updateMagic({...magic,level1Spell:event.target.value})}>{SPELL_LISTS[magic.list].level1.map(spell=><option key={spell} value={spell}>{spellName(spell)}</option>)}</select></label>
    </>}
    {feat==='skilled'&&[0,1,2].map(i=><label className="field" key={i}><span>Competencia {i+1}</span><select value={skilled[i]} onChange={event=>{const entries=[...skilled];entries[i]=event.target.value;set(index,{featDetails:{skilledProficiencies:entries}});}}>{SKILLED_OPTIONS.map(value=><option key={value} value={value} disabled={skilled.some((other,j)=>j!==i&&other===value)}>{value.startsWith('skill:')?`Habilidad: ${SKILL_NAMES[value.slice(6) as keyof typeof SKILL_NAMES]}`:`Herramienta: ${TOOL_NAMES[value.slice(5) as keyof typeof TOOL_NAMES]}`}</option>)}</select></label>)}
   </fieldset>;
  })}
 </div>;
}
