'use client';
import {useState} from 'react';
import {clericAttackProfiles,clericWeaponAttackMode,rollClericDivineStrike,clericIrresistibleDamage,clericAttackContextMatches,type ClericAttackContext,type CalculatedCleric} from '../../../../packages/rules-engine/src/cleric';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import BasicWeaponAttacks from './BasicWeaponAttacks';
import BarbarianToggle from './BarbarianToggle';
import type {WeaponRollCard} from './WeaponRollCards';
/** Declaración para el próximo impacto de arma; no cuenta turnos ni añade un recurso. */
export default function ClericWeaponAttacks({sheet,mode}:{sheet:CalculatedCleric;mode:D20Mode}){
 const [strike,setStrike]=useState(false),[offense,setOffense]=useState<(ClericAttackContext&{chosen:number;apply:boolean})|null>(null),profiles=clericAttackProfiles(sheet),canUse=sheet.divineStrikeDice>0;
 const epicDamage=clericIrresistibleDamage(sheet,20);
 return <BasicWeaponAttacks inventory={sheet.inventory} scores={sheet.abilityScores} proficiency={sheet.proficiencyBonus} mode={mode} attackModeOverride={(profile,context)=>clericWeaponAttackMode(sheet,profile.weaponId,context.ability,context.circumstanceMode)} characterLevel={sheet.level} attackProfiles={profiles} weaponStyle={{greatWeaponFighting:false,twoWeaponFighting:false}}
 controls={<>{canUse&&<><div className="barbarian-resource-row"><BarbarianToggle checked={strike} disabled={!profiles.some(p=>p.weaponId!=='unarmed')} onChange={setStrike}>Golpe divino · +{sheet.divineStrikeDice}d8</BarbarianToggle></div><p className="overview-panel-note">Radiante o necrótico, a elección en mesa. Una vez en tu turno al impactar con un arma.</p></>}{epicDamage>0&&offense&&<div className="barbarian-resource-row"><BarbarianToggle checked={offense.apply} onChange={apply=>setOffense({...offense,apply})}>Ofensiva irresistible · +{epicDamage} al daño del mismo ataque</BarbarianToggle></div>}</>}
 onAttackRolled={(profile,context)=>setOffense(clericIrresistibleDamage(sheet,context.chosen)>0?{selectionId:profile.selectionId,ability:context.ability,damageType:context.damageType,cleave:context.cleave,lightExtra:context.lightExtra,chosen:context.chosen,apply:true}:null)}
 onHitExtras={(profile,critical,context)=>{const cards:WeaponRollCard[]=[];
 if(canUse&&strike&&profile.weaponId!=='unarmed'){const roll=rollClericDivineStrike(sheet,profile.weaponId,critical);setStrike(false);cards.push({label:'Golpe divino · radiante o necrótico',kind:'damage',...roll,note:'Una vez en tu turno; elige el tipo de daño en mesa.'});}
 if(offense){setOffense(null);if(offense.apply&&clericAttackContextMatches(offense,{selectionId:profile.selectionId,...context})){const amount=clericIrresistibleDamage(sheet,offense.chosen);if(amount)cards.push({label:'Ofensiva irresistible · '+context.damageType,kind:'damage',dice:[],bonus:0,fixedDamage:amount,total:amount,formula:'Daño fijo · 20 natural',note:'No se duplica en crítico.'});}}return cards;}}/>;
}
