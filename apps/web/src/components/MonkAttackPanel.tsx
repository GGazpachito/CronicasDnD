'use client';
import {useState} from 'react';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import {monkAttackProfiles,monkUnarmedDamageType,type CalculatedMonk} from '../../../../packages/rules-engine/src/monk';
import BasicWeaponAttacks from './BasicWeaponAttacks';
/** Perfil automático. Golpes potenciados añade solamente la elección del tipo de daño. */
export default function MonkAttackPanel({sheet,mode}:{sheet:CalculatedMonk;mode:D20Mode}){
 const [force,setForce]=useState(false);
 const note=sheet.martialArts?`Artes marciales · d${sheet.martialArtsDie}`:'Artes marciales inactivas con el equipo actual.';
 return <BasicWeaponAttacks inventory={sheet.inventory} scores={sheet.abilityScores} proficiency={sheet.proficiencyBonus} mode={mode} characterLevel={sheet.level} attackProfiles={monkAttackProfiles(sheet)} unarmedDamageType={monkUnarmedDamageType(sheet,force)} onUnarmedDamageTypeChange={sheet.empoweredStrikes?setForce:undefined} footerNote={note+(sheet.attacksPerAction>1?' · 2 ataques por acción de Ataque.':'')+(sheet.epicBoon?.id==='irresistible_offense'?` · Ofensiva irresistible: ignora resistencia al daño contundente, perforante y cortante. Con 20 natural, puedes añadir ${sheet.abilityScores[sheet.epicBoon.ability]} de daño del mismo tipo.`:'')}/>;
}
