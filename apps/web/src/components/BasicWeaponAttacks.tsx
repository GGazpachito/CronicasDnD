"use client";
import {useState} from 'react';
import {rollD20,type D20Mode} from '../../../../packages/rules-engine/src/d20';
import {rollDie} from '../../../../packages/rules-engine/src/dice';
import {basicEquippedWeaponProfiles} from '../../../../packages/rules-engine/src/basic-weapon-profile';
import type {InventoryState} from '../../../../packages/rules-engine/src/inventory';
import type {AbilityScores} from '../../../../packages/rules-engine/src/abilities';
import {WeaponRollCards,weaponAttackCard,type WeaponRollCard} from './WeaponRollCards';
import {rollAdditionalAttackDamage,type AdditionalAttackDamage} from '../../../../packages/rules-engine/src/attack-damage';
import AttackDamageOptions from './AttackDamageOptions';
const sign=(n:number)=>n>=0?`+${n}`:String(n);
/** Tiradas de armas realmente equipadas, con bonificaciones pasivas automáticas. */
export default function BasicWeaponAttacks({inventory,scores,proficiency,mode,martialTrained=false,additionalDamage}:{inventory:InventoryState;scores:AbilityScores;proficiency:number;mode:D20Mode;martialTrained?:boolean;additionalDamage?:AdditionalAttackDamage}){
 const [results,setResults]=useState<WeaponRollCard[]>([]);
 const [error,setError]=useState('');
 const [critical,setCritical]=useState(false);
 const [extraType,setExtraType]=useState('');
 const weapons=basicEquippedWeaponProfiles(inventory,scores,proficiency,martialTrained);
 return <section className="overview-panel panel" aria-label="Ataques con armas equipadas">
  <div className="overview-panel-heading"><h3>Ataques y armas</h3><span>Equipo marcado</span></div><label className="overview-panel-note"><input type="checkbox" checked={critical} onChange={e=>setCritical(e.target.checked)}/> Daño crítico (duplicar dados)</label>{additionalDamage&&<AttackDamageOptions spec={additionalDamage} choice={extraType} onChange={setExtraType}/>}
  {weapons.length===0&&<p className="overview-panel-note">Equipa un arma desde Equipo para realizar aquí sus tiradas, incluidas las armas mágicas que lleves puestas.</p>}
  {weapons.map(profile=>{
   const {selectionId,name,attackBonus,damageBonus,damageDice,fixedDamage}=profile;
   const damage=damageDice?`${damageDice.count}d${damageDice.sides}`:String(fixedDamage);
   return <div className="overview-record" key={selectionId}><span><strong>{name}</strong><small>Ataque {sign(attackBonus)} · daño {damage} {sign(damageBonus)} · {profile.ability==='dexterity'?'DES':'FUE'}</small>{profile.notes.map(note=><small key={note}>{note}</small>)}</span>
    <span className="overview-roll-actions"><button type="button" className="overview-roll-button" onClick={()=>{try{setResults([weaponAttackCard(`${name} · Ataque`,rollD20(attackBonus,'normal',mode))]);setError('');}catch(e){setResults([]);setError(e instanceof Error?e.message:'Error de tirada');}}}>Atacar</button>
     <button type="button" className="overview-roll-button" onClick={()=>{try{const dice=damageDice?Array.from({length:damageDice.count*(critical?2:1)},()=>rollDie(damageDice.sides)):[];const extra=rollAdditionalAttackDamage(additionalDamage,extraType,critical);
 const result:WeaponRollCard[]=[{label:name+' · Daño',kind:'damage',dice,bonus:damageBonus,fixedDamage,total:Math.max(0,dice.reduce((a,b)=>a+b,fixedDamage)+damageBonus),formula:(dice.length?dice.length+'d'+damageDice!.sides:'Fijo')+(critical?' · crítico':''),critical}];
 if(extra&&additionalDamage)result.push({label:additionalDamage.label+' · '+extraType,kind:'damage',...extra});setResults(result);setExtraType('');setError('');}catch(e){setResults([]);setError(e instanceof Error?e.message:'Error de daño');}}}>Daño</button></span></div>;
  })}
  <WeaponRollCards rolls={results}/>{results.length>1&&results.every(result=>result.kind==='damage')&&<p role="status">Daño total antes de resistencias: <strong>{results.reduce((sum,result)=>sum+result.total,0)}</strong></p>}{error&&<p className="overview-dice-error" role="alert">{error}</p>}
  <p className="overview-panel-note">Se aplica la competencia con armas sencillas, la de armas marciales si tu clase o rasgo la concede y las mejoras +1/+2/+3 de cada arma mágica equipada. Los críticos duplican los dados, nunca el modificador. Las decisiones tácticas se resuelven con el director.</p>
 </section>;
}
