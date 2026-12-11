'use client';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import {monkAttackProfiles,type CalculatedMonk} from '../../../../packages/rules-engine/src/monk';
import BasicWeaponAttacks from './BasicWeaponAttacks';
/** Perfil automático: sin selectores de característica, dado o aplicación de Artes marciales. */
export default function MonkAttackPanel({sheet,mode}:{sheet:CalculatedMonk;mode:D20Mode}){
 return <BasicWeaponAttacks inventory={sheet.inventory} scores={sheet.abilityScores} proficiency={sheet.proficiencyBonus} mode={mode} characterLevel={sheet.level} attackProfiles={monkAttackProfiles(sheet)} footerNote={sheet.martialArts?`Artes marciales · d${sheet.martialArtsDie}`:'Artes marciales inactivas con el equipo actual.'}/>;
}
