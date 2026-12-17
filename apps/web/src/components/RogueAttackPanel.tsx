'use client';
import {useState} from 'react';
import {rogueAttackProfiles,rollRogueSneakDamage,rogueCunningStrikePlan,ROGUE_CUNNING_STRIKES,type RogueCunningStrikeId,type CalculatedRogue} from '../../../../packages/rules-engine/src/rogue';
import {WEAPON_STATS} from '../../../../packages/rules-engine/src/attacks';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import BasicWeaponAttacks from './BasicWeaponAttacks';
export default function RogueAttackPanel({sheet,mode}:{sheet:CalculatedRogue;mode:D20Mode}){
 const [finesse,setFinesse]=useState<Record<string,'strength'|'dexterity'>>({});
 const [effect,setEffect]=useState<RogueCunningStrikeId|''>('');
 const selected=sheet.cunningStrike&&effect&&(effect!=='poison'||sheet.hasPoisonersKit)?effect:undefined;
 const plan=rogueCunningStrikePlan(sheet,selected);
 const profiles=rogueAttackProfiles(sheet,finesse);
 return <BasicWeaponAttacks inventory={sheet.inventory} scores={sheet.abilityScores} proficiency={sheet.proficiencyBonus} mode={mode} characterLevel={sheet.level} attackProfiles={profiles} masteryWeaponIds={sheet.weaponMasteries} weaponStyle={{greatWeaponFighting:false,twoWeaponFighting:false}}
 independentDamage={{label:`Ataque furtivo · ${plan.dice}d6`,roll:critical=>{const result={label:'Ataque furtivo',kind:'damage' as const,...rollRogueSneakDamage(sheet,critical,undefined,selected),note:['Mismo tipo de daño del arma que impactó; confirma los requisitos y el límite de una vez por turno.',plan.note].filter(Boolean).join(' ')};setEffect('');return result;}}}
 independentDamageControls={sheet.cunningStrike&&<div className="rogue-cunning-strike"><label className="barbarian-inline-select"><span>Golpe astuto</span><select value={selected??''} onChange={e=>setEffect(e.target.value as RogueCunningStrikeId|'')}><option value="">Sin efecto · {sheet.sneakAttackDice}d6</option>{(Object.keys(ROGUE_CUNNING_STRIKES) as RogueCunningStrikeId[]).map(id=><option key={id} value={id} disabled={id==='poison'&&!sheet.hasPoisonersKit}>{ROGUE_CUNNING_STRIKES[id].name} · −1d6{id==='poison'&&!sheet.hasPoisonersKit?' (sin kit)':''}</option>)}</select></label><p className="muted-note">{selected?plan.note:`CD ${sheet.cunningStrikeDC} · Opcional: sacrifica un dado antes de tirar el daño furtivo.`}</p></div>}
 controls={<>{sheet.steadyAim&&<p className="overview-panel-note"><strong>Puntería firme:</strong> selecciona Ventaja para el siguiente ataque del turno si no te has movido; después de usar el rasgo tu velocidad es 0 hasta el final de ese turno. Restablece el modo después del ataque.</p>}{profiles.some(p=>p.weaponId!=='unarmed'&&WEAPON_STATS[p.weaponId].finesse)&&<details className="overview-panel-note"><summary>Armas de Sutileza: Fuerza o Destreza</summary>{profiles.filter(p=>p.weaponId!=='unarmed'&&WEAPON_STATS[p.weaponId].finesse).map(p=><label className="field" key={p.selectionId}><span>{p.name}</span><select value={p.ability} onChange={e=>setFinesse(prev=>({...prev,[p.selectionId]:e.target.value as 'strength'|'dexterity'}))}><option value="strength">Fuerza</option><option value="dexterity">Destreza</option></select></label>)}</details>}</>}
 footerNote="Ataque furtivo: daño adicional separado, una vez por turno, al impactar con arma a distancia o de Sutileza y ventaja, o aliado no incapacitado a 5 pies del objetivo sin desventaja. El jugador confirma la condición y el tipo de daño. Daño crítico duplica también los dados del furtivo."/>;
}
