'use client';
import {useState} from 'react';
import {bardAttackProfiles,bardWeaponAttackMode,bardTrueStrikeAbility,type CalculatedBard,type GuidedBardInput} from '../../../../packages/rules-engine/src/bard';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import BasicWeaponAttacks from './BasicWeaponAttacks';
import BarbarianToggle from './BarbarianToggle';
export default function BardWeaponAttacks({input,sheet,mode}:{input:GuidedBardInput;sheet:CalculatedBard;mode:D20Mode}){
 const [strike,setStrike]=useState(false),[radial,setRadial]=useState(true),profiles=bardAttackProfiles(sheet),ability=bardTrueStrikeAbility(input,sheet),eligible=profiles.some(p=>p.weaponId!=='unarmed'&&p.trained);
 return <BasicWeaponAttacks inventory={sheet.inventory} scores={sheet.abilityScores} proficiency={sheet.proficiencyBonus} mode={mode} characterLevel={sheet.level} attackProfiles={profiles} weaponStyle={{greatWeaponFighting:false,twoWeaponFighting:false}}
 attackModeOverride={(p,c)=>bardWeaponAttackMode(sheet,p.weaponId,c.ability,c.circumstanceMode)}
 weaponAbilityOverride={p=>strike&&p.weaponId!=='unarmed'&&p.trained?ability:undefined}
 weaponDamageTypeOverride={p=>strike&&ability&&p.weaponId!=='unarmed'&&p.trained&&radial?'Radiante':undefined}
 controls={ability&&<><div className="barbarian-resource-row"><BarbarianToggle checked={strike} disabled={!eligible} onChange={setStrike}>Golpe verdadero · {ability==='charisma'?'CAR':ability==='wisdom'?'SAB':'INT'}</BarbarianToggle></div>{strike&&eligible&&<><label className="overview-panel-note"><input type="checkbox" checked={radial} onChange={e=>setRadial(e.target.checked)}/> Daño radiante en lugar del tipo del arma</label><p className="overview-panel-note">Aplica a un ataque con arma competente como acción de magia. Si fallas, desactívalo manualmente.</p></>}</>}
 onHitExtras={p=>{if(strike&&ability&&p.weaponId!=='unarmed'&&p.trained)setStrike(false);return [];}}/>;
}
