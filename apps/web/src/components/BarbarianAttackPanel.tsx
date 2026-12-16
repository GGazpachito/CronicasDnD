'use client';
import {useState} from 'react';
import {barbarianAttackProfiles,barbarianRageDamageBonus,type CalculatedBarbarian} from '../../../../packages/rules-engine/src/barbarian';
import {WEAPON_STATS} from '../../../../packages/rules-engine/src/attacks';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import BasicWeaponAttacks from './BasicWeaponAttacks';
export default function BarbarianAttackPanel({sheet,mode}:{sheet:CalculatedBarbarian;mode:D20Mode}){
 const [dexterity,setDexterity]=useState<Record<string,boolean>>({});
 const profiles=barbarianAttackProfiles(sheet,dexterity);
 const finesse=profiles.filter(p=>p.weaponId!=='unarmed'&&WEAPON_STATS[p.weaponId].finesse);
 return <BasicWeaponAttacks inventory={sheet.inventory} scores={sheet.abilityScores} proficiency={sheet.proficiencyBonus} mode={mode} characterLevel={sheet.level} attackProfiles={profiles} strengthDamageBonus={barbarianRageDamageBonus(sheet,'strength')} masteryWeaponIds={sheet.weaponMasteries} weaponStyle={{greatWeaponFighting:false,twoWeaponFighting:false}} controls={<>{finesse.length>0&&<details className="overview-panel-note"><summary>Armas de sutileza: Fuerza o Destreza</summary>{finesse.map(p=><label className="field" key={p.selectionId}><span>{p.name}</span><select value={dexterity[p.selectionId]?'dexterity':'strength'} onChange={e=>setDexterity(old=>({...old,[p.selectionId]:e.target.value==='dexterity'}))}><option value="strength">Fuerza</option><option value="dexterity">Destreza</option></select></label>)}</details>}</>} footerNote="Las maestrías de las armas elegidas se muestran en sus perfiles. Los efectos sobre objetivos, el límite de Tajo y los impactos confirmados se resuelven en mesa. Los críticos duplican dados, no el daño fijo de Furia."/>;
}
