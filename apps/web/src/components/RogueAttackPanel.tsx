'use client';
import {useState} from 'react';
import {rogueAttackProfiles,rollRogueSneakDamage,rogueCunningStrikePlan,rogueCunningStrikeOptions,rogueCunningStrikeSecondOptions,ROGUE_CUNNING_STRIKES,type RogueCunningStrikeId,type CalculatedRogue} from '../../../../packages/rules-engine/src/rogue';
import {WEAPON_STATS} from '../../../../packages/rules-engine/src/attacks';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import BasicWeaponAttacks from './BasicWeaponAttacks';
export default function RogueAttackPanel({sheet,mode}:{sheet:CalculatedRogue;mode:D20Mode}){
 const [finesse,setFinesse]=useState<Record<string,'strength'|'dexterity'>>({});
 const [effect,setEffect]=useState<RogueCunningStrikeId|''>('');
 const [second,setSecond]=useState<RogueCunningStrikeId|''>('');
 const available=rogueCunningStrikeOptions(sheet);
 const selected=effect&&available.includes(effect)?effect:undefined;
 const secondOptions=selected?rogueCunningStrikeSecondOptions(sheet,selected):[];
 const secondSelected=second&&secondOptions.includes(second)?second:undefined;
 const effects=selected?(secondSelected?[selected,secondSelected]:[selected]):[];
 const plan=rogueCunningStrikePlan(sheet,effects);
 const profiles=rogueAttackProfiles(sheet,finesse);
 return <BasicWeaponAttacks inventory={sheet.inventory} scores={sheet.abilityScores} proficiency={sheet.proficiencyBonus} mode={mode} characterLevel={sheet.level} attackProfiles={profiles} masteryWeaponIds={sheet.weaponMasteries} weaponStyle={{greatWeaponFighting:false,twoWeaponFighting:false}}
 independentDamage={{label:`Ataque furtivo · ${plan.dice}d6`,roll:critical=>{const result={label:'Ataque furtivo',kind:'damage' as const,...rollRogueSneakDamage(sheet,critical,undefined,effects),note:['Mismo tipo de daño del arma que impactó; confirma los requisitos y el límite de una vez por turno.',plan.note].filter(Boolean).join(' ')};setEffect('');setSecond('');return result;}}}
 independentDamageControls={sheet.cunningStrike&&<div className="rogue-cunning-strike"><label className="barbarian-inline-select"><span>Golpe astuto</span><select value={selected??''} onChange={e=>{setEffect(e.target.value as RogueCunningStrikeId|'');setSecond('');}}><option value="">Sin efecto · {sheet.sneakAttackDice}d6</option>{available.map(id=><option key={id} value={id}>{ROGUE_CUNNING_STRIKES[id].name} · −{ROGUE_CUNNING_STRIKES[id].cost}d6</option>)}</select></label>{sheet.improvedCunningStrike&&selected&&<label className="barbarian-inline-select"><span>Segundo efecto</span><select value={secondSelected??''} onChange={e=>setSecond(e.target.value as RogueCunningStrikeId|'')}><option value="">Sin segundo efecto</option>{secondOptions.map(id=><option key={id} value={id}>{ROGUE_CUNNING_STRIKES[id].name} · −{ROGUE_CUNNING_STRIKES[id].cost}d6</option>)}</select></label>}<p className="muted-note">{selected?`${plan.note} Dados restantes: ${plan.dice}d6.`:`CD ${sheet.cunningStrikeDC} · Opcional: sacrifica dados antes de tirar el daño furtivo.`}</p></div>}
 controls={<>{sheet.steadyAim&&<p className="overview-panel-note"><strong>Puntería firme:</strong> selecciona Ventaja para el siguiente ataque del turno si no te has movido; después de usar el rasgo tu velocidad es 0 hasta el final de ese turno. Restablece el modo después del ataque.</p>}{profiles.some(p=>p.weaponId!=='unarmed'&&WEAPON_STATS[p.weaponId].finesse)&&<details className="overview-panel-note"><summary>Armas de Sutileza: Fuerza o Destreza</summary>{profiles.filter(p=>p.weaponId!=='unarmed'&&WEAPON_STATS[p.weaponId].finesse).map(p=><label className="field" key={p.selectionId}><span>{p.name}</span><select value={p.ability} onChange={e=>setFinesse(prev=>({...prev,[p.selectionId]:e.target.value as 'strength'|'dexterity'}))}><option value="strength">Fuerza</option><option value="dexterity">Destreza</option></select></label>)}</details>}</>}
 footerNote="Ataque furtivo: daño adicional separado, una vez por turno, al impactar con arma a distancia o de Sutileza y ventaja, o aliado no incapacitado a 5 pies del objetivo sin desventaja. El jugador confirma la condición y el tipo de daño. Daño crítico duplica también los dados del furtivo."/>;
}
