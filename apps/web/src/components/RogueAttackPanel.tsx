'use client';
import {useState} from 'react';
import {rogueAttackProfiles,rogueAttackContextMatches,rogueSneakAttackEligible,rollRogueSneakAttack,type CalculatedRogue} from '../../../../packages/rules-engine/src/rogue';
import {WEAPON_STATS} from '../../../../packages/rules-engine/src/attacks';
import type {Ability} from '../../../../packages/rules-engine/src/abilities';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import BasicWeaponAttacks from './BasicWeaponAttacks';
import BarbarianToggle from './BarbarianToggle';
import type {WeaponRollCard} from './WeaponRollCards';
type Pending=Readonly<{selectionId:string;ability:Ability;damageType:string;mode:D20Mode;cleave:boolean;lightExtra:boolean;chosen:number}>;
export default function RogueAttackPanel({sheet,mode}:{sheet:CalculatedRogue;mode:D20Mode}){
 const [finesse,setFinesse]=useState<Record<string,'strength'|'dexterity'>>({}),[ally,setAlly]=useState(false),[apply,setApply]=useState(false),[pending,setPending]=useState<Pending|null>(null);
 const profiles=rogueAttackProfiles(sheet,finesse),last=pending?profiles.find(p=>p.selectionId===pending.selectionId):undefined;
 const eligible=!!(pending&&last&&rogueSneakAttackEligible(last.weaponId,pending.mode,ally)&&pending.chosen!==1);
 function clear(){setPending(null);setApply(false);}
 return <BasicWeaponAttacks inventory={sheet.inventory} scores={sheet.abilityScores} proficiency={sheet.proficiencyBonus} mode={mode} characterLevel={sheet.level} attackProfiles={profiles} masteryWeaponIds={sheet.weaponMasteries} weaponStyle={{greatWeaponFighting:false,twoWeaponFighting:false}}
 onAttackRolled={(p,c)=>{setPending({selectionId:p.selectionId,...c});setApply(false);}}
 onHitExtras={(p,critical,c)=>{const same=pending&&rogueAttackContextMatches(pending,{selectionId:p.selectionId,...c});const cards:WeaponRollCard[]=[];if(pending&&apply&&same&&eligible&&rogueSneakAttackEligible(p.weaponId,pending.mode,ally)){const rolled=rollRogueSneakAttack(sheet,p.weaponId,pending.mode,ally,c.damageType,critical);cards.push({label:'Ataque furtivo · '+c.damageType,kind:'damage',...rolled});}clear();return cards;}}
 controls={<><p className="overview-panel-note"><strong>Ataque furtivo:</strong> {sheet.sneakAttackDice}d6 adicional una vez por turno al impactar con arma a distancia o de Sutileza. Tira el ataque, confirma el impacto y marca el rasgo antes de tirar daño.</p><div className="barbarian-resource-row"><BarbarianToggle checked={ally} onChange={v=>{setAlly(v);setApply(false);}}>Aliado no incapacitado a 5 pies del objetivo</BarbarianToggle><BarbarianToggle checked={apply&&eligible} disabled={!eligible} onChange={setApply}>Aplicar Ataque furtivo al último ataque</BarbarianToggle>{pending&&<button type="button" className="overview-roll-button" onClick={clear}>Descartar ataque pendiente</button>}</div>{pending&&<small className="muted-note">Último ataque: {last?.name??'arma no equipada'} · {pending.mode==='advantage'?'ventaja':pending.mode==='disadvantage'?'desventaja':'normal'}. {eligible?'Confirma si impactó y no has aplicado Ataque furtivo en este turno.':'No cumple los requisitos actuales de Ataque furtivo.'}</small>}{profiles.some(p=>p.weaponId!=='unarmed'&&WEAPON_STATS[p.weaponId].finesse)&&<details className="overview-panel-note"><summary>Armas de Sutileza: Fuerza o Destreza</summary>{profiles.filter(p=>p.weaponId!=='unarmed'&&WEAPON_STATS[p.weaponId].finesse).map(p=><label className="field" key={p.selectionId}><span>{p.name}</span><select value={p.ability} onChange={e=>{clear();setFinesse(prev=>({...prev,[p.selectionId]:e.target.value as 'strength'|'dexterity'}));}}><option value="strength">Fuerza</option><option value="dexterity">Destreza</option></select></label>)}</details>}</>}
 footerNote="Las maestrías de las armas elegidas se muestran en sus perfiles. Los efectos sobre objetivos y límites por turno son manuales. En un crítico, marca Daño crítico: se duplican los dados del arma y del Ataque furtivo."/>;
}
