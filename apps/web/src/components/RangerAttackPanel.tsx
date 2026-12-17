'use client';
import {useState} from 'react';
import {rangerAttackProfiles,type CalculatedRanger} from '../../../../packages/rules-engine/src/ranger';
import {HUNTER_PREY,rollHunterColossusDamage} from '../../../../packages/rules-engine/src/ranger-hunter';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import BasicWeaponAttacks from './BasicWeaponAttacks';
import BarbarianToggle from './BarbarianToggle';
export default function RangerAttackPanel({sheet,mode}:{sheet:CalculatedRanger;mode:D20Mode}){
 const [colossus,setColossus]=useState(false);
 const canColossus=sheet.hunterPrey==='colossus_slayer';
 const profiles=rangerAttackProfiles(sheet);
 return <BasicWeaponAttacks inventory={sheet.inventory} scores={sheet.abilityScores} proficiency={sheet.proficiencyBonus} mode={mode} characterLevel={sheet.level} attackProfiles={profiles} masteryWeaponIds={sheet.weaponMasteries} weaponStyle={{greatWeaponFighting:sheet.fightingStyles.includes('great_weapon_fighting'),twoWeaponFighting:sheet.fightingStyles.includes('two_weapon_fighting')}}
 controls={<>{sheet.attacksPerAction===2&&<p className="overview-panel-note"><strong>Ataque adicional:</strong> dos ataques al tomar la acción Atacar. Realiza cada tirada por separado.</p>}{canColossus?<div className="barbarian-resource-row"><BarbarianToggle checked={colossus} disabled={!profiles.some(p=>p.weaponId!=='unarmed')} onChange={setColossus}>Matador de colosos · +1d8 al próximo daño con arma</BarbarianToggle><small>Confirma impacto, objetivo con PG perdidos y límite de una vez por turno. Se desmarca tras tirar daño.</small></div>:sheet.hunterPrey==='horde_breaker'?<p className="overview-panel-note"><strong>Rompehordas:</strong> {HUNTER_PREY.horde_breaker.description} Usa el botón Atacar de la misma arma para resolver el ataque adicional; no es un ataque de la propiedad Ligera ni de Tajo.</p>:undefined}</>}
 onHitExtras={(profile,critical,context)=>{const apply=canColossus&&colossus;setColossus(false);if(!apply||profile.weaponId==='unarmed')return [];return [{label:`Matador de colosos · ${context.damageType}`,kind:'damage',...rollHunterColossusDamage(sheet,profile.weaponId,context.damageType,critical),note:'Una vez por turno; objetivo con PG perdidos. Confirmación manual.'}];}}/>;
}
