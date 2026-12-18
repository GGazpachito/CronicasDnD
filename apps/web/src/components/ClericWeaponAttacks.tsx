'use client';
import {useState} from 'react';
import {clericAttackProfiles,rollClericDivineStrike,type CalculatedCleric} from '../../../../packages/rules-engine/src/cleric';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import BasicWeaponAttacks from './BasicWeaponAttacks';
import BarbarianToggle from './BarbarianToggle';
/** Declaración para el próximo impacto de arma; no cuenta turnos ni añade un recurso. */
export default function ClericWeaponAttacks({sheet,mode}:{sheet:CalculatedCleric;mode:D20Mode}){
 const [strike,setStrike]=useState(false),profiles=clericAttackProfiles(sheet),canUse=sheet.divineStrikeDice>0;
 return <BasicWeaponAttacks inventory={sheet.inventory} scores={sheet.abilityScores} proficiency={sheet.proficiencyBonus} mode={mode} characterLevel={sheet.level} attackProfiles={profiles} weaponStyle={{greatWeaponFighting:false,twoWeaponFighting:false}}
 controls={canUse&&<><div className="barbarian-resource-row"><BarbarianToggle checked={strike} disabled={!profiles.some(p=>p.weaponId!=='unarmed')} onChange={setStrike}>Golpe divino · +{sheet.divineStrikeDice}d8</BarbarianToggle></div><p className="overview-panel-note">Radiante o necrótico, a elección en mesa. Una vez en tu turno al impactar con un arma.</p></>}
 onHitExtras={canUse?(profile,critical)=>{if(!strike||profile.weaponId==='unarmed')return [];const roll=rollClericDivineStrike(sheet,profile.weaponId,critical);setStrike(false);return [{label:'Golpe divino · radiante o necrótico',kind:'damage',...roll,note:'Una vez en tu turno; elige el tipo de daño en mesa.'}];}:undefined}/>;
}
