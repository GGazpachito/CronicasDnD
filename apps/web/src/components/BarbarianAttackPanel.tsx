'use client';
import {useState} from 'react';
import {barbarianAttackProfiles,barbarianRageDamageBonus,barbarianFrenzyDice,barbarianBrutalAttackMode,barbarianBrutalDice,BARBARIAN_BRUTAL_EFFECTS,type BarbarianBrutalEffect,type CalculatedBarbarian} from '../../../../packages/rules-engine/src/barbarian';
import {WEAPON_STATS} from '../../../../packages/rules-engine/src/attacks';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import BasicWeaponAttacks from './BasicWeaponAttacks';
import BarbarianToggle from './BarbarianToggle';
import type {WeaponRollCard} from './WeaponRollCards';
export default function BarbarianAttackPanel({sheet,mode,reckless,onRecklessChange,frenzy,onFrenzyChange}:{sheet:CalculatedBarbarian;mode:D20Mode;reckless:boolean;onRecklessChange:(value:boolean)=>void;frenzy:boolean;onFrenzyChange:(value:boolean)=>void}){
 const [dexterity,setDexterity]=useState<Record<string,boolean>>({});
 const [brutal,setBrutal]=useState<BarbarianBrutalEffect|''>('');
 const [pending,setPending]=useState<{selectionId:string;effect:BarbarianBrutalEffect}|null>(null);
 const recklessActive=sheet.recklessAttack&&reckless;
 const frenzyAvailable=sheet.frenzy&&sheet.rageActive&&recklessActive;
 const brutalAvailable=sheet.brutalStrike&&recklessActive;
 const profiles=barbarianAttackProfiles(sheet,dexterity);
 const finesse=profiles.filter(p=>p.weaponId!=='unarmed'&&WEAPON_STATS[p.weaponId].finesse);
 return <BasicWeaponAttacks inventory={sheet.inventory} scores={sheet.abilityScores} proficiency={sheet.proficiencyBonus} mode={mode} characterLevel={sheet.level} attackProfiles={profiles} strengthDamageBonus={barbarianRageDamageBonus(sheet,'strength')} masteryWeaponIds={sheet.weaponMasteries} strengthAttackAdvantage={recklessActive}
 reactionAttackLabel={sheet.retaliation?'Represalia':undefined}
 attackModeOverride={(_profile,context)=>brutalAvailable&&brutal?barbarianBrutalAttackMode(sheet,recklessActive,context.ability,context.intrinsicMode,context.circumstanceMode):undefined}
 onAttackRolled={(profile,context)=>{setPending(!context.reaction&&brutalAvailable&&brutal?{selectionId:profile.selectionId,effect:brutal}:null);setBrutal('');if(context.reaction)onFrenzyChange(false);}}
 onHitExtras={(profile,critical,context)=>{
  const cards:WeaponRollCard[]=[];
  if(frenzyAvailable&&frenzy&&context.ability==='strength'&&!context.cleave){cards.push({label:`Frenesí · ${context.damageType}`,kind:'damage',...barbarianFrenzyDice(sheet,recklessActive,context.ability,critical)});onFrenzyChange(false);}
  if(brutalAvailable&&pending?.selectionId===profile.selectionId&&context.ability==='strength'&&!context.cleave){const effect=pending.effect;cards.push({label:`Golpe brutal · ${context.damageType}`,kind:'damage',...barbarianBrutalDice(sheet,recklessActive,context.ability,effect,critical),note:effect==='forceful'?`Empuja 15 pies y puedes acercarte hasta ${Math.floor(sheet.speedFeet/2)} pies sin ataques de oportunidad.`:'Reduce la velocidad del objetivo 15 pies hasta el inicio de tu siguiente turno; no acumulable.'});setPending(null);}
  return cards;
 }} weaponStyle={{greatWeaponFighting:false,twoWeaponFighting:false}} controls={<>
 {sheet.recklessAttack&&<div className="barbarian-attack-controls"><BarbarianToggle checked={recklessActive} onChange={checked=>{onRecklessChange(checked);onFrenzyChange(false);setBrutal('');setPending(null);}}>Ataque temerario</BarbarianToggle>{recklessActive&&<small className="muted-note">Ventaja con Fuerza; los ataques contra ti tienen ventaja. Desactiva al empezar tu siguiente turno y declara de nuevo si procede.</small>}{sheet.frenzy&&<><BarbarianToggle checked={frenzyAvailable&&frenzy} disabled={!frenzyAvailable} onChange={onFrenzyChange}>Frenesí · +{sheet.rageDamage}d6 al primer impacto con Fuerza de tu turno</BarbarianToggle><small className="muted-note">Marca solo tras confirmar el primer impacto del turno. Se desmarca al tirar ese daño. Requiere Furia y Ataque temerario.</small></>}</div>}
 {sheet.brutalStrike&&<div className="barbarian-attack-controls"><label className="barbarian-inline-select"><span>Golpe brutal · 1d10</span><select disabled={!brutalAvailable||!!pending} value={brutalAvailable?brutal:''} onChange={e=>setBrutal(e.target.value as BarbarianBrutalEffect|'')}><option value="">Ataque habitual</option>{Object.entries(BARBARIAN_BRUTAL_EFFECTS).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label><small className="muted-note">Una vez en tu turno: elige un efecto antes de Atacar con Fuerza, sin desventaja. Renuncias a toda ventaja en esa tirada. No requiere Furia.</small>{brutalAvailable&&pending&&<div className="barbarian-resource-row"><small>{BARBARIAN_BRUTAL_EFFECTS[pending.effect]} pendiente: pulsa Daño del mismo ataque solo si impactó.</small><button type="button" className="overview-roll-button" onClick={()=>setPending(null)}>Descartar</button></div>}</div>}
 {sheet.retaliation&&<p className="overview-panel-note"><strong>Represalia:</strong> si una criatura situada a 5 pies o menos te causa daño, puedes gastar tu reacción para atacarla cuerpo a cuerpo. Usa el botón Represalia; no requiere Furia. Resuelve alcance y reacción en mesa.</p>}
 {finesse.length>0&&<details className="overview-panel-note"><summary>Armas de sutileza: Fuerza o Destreza</summary>{finesse.map(p=><label className="field" key={p.selectionId}><span>{p.name}</span><select value={dexterity[p.selectionId]?'dexterity':'strength'} onChange={e=>{setPending(null);setDexterity(old=>({...old,[p.selectionId]:e.target.value==='dexterity'}));}}><option value="strength">Fuerza</option><option value="dexterity">Destreza</option></select></label>)}</details>}</>} footerNote={`${sheet.attacksPerAction===2?'Ataque adicional: 2 ataques independientes por acción de Atacar. · ':''}Las maestrías de las armas elegidas se muestran en sus perfiles. Los efectos sobre objetivos, el límite de Tajo y los impactos confirmados se resuelven en mesa. Los críticos duplican dados, no el daño fijo de Furia.`}/>;
}
