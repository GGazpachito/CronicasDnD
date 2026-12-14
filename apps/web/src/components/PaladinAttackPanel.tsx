'use client';
import {useState} from 'react';
import {type CalculatedPaladin,type GuidedPaladinInput,type PaladinState} from '../../../../packages/rules-engine/src/paladin';
import {paladinCanUseSmite,paladinHitSpellSpec,spendPaladinSmite,type PaladinHitSpell} from '../../../../packages/rules-engine/src/paladin-level-two';
import {sacredWeaponOptions,sacredWeaponAttackProfiles} from '../../../../packages/rules-engine/src/paladin-level-three';
import type {SheetAttackProfile} from '../../../../packages/rules-engine/src/basic-weapon-profile';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import {rollDie} from '../../../../packages/rules-engine/src/dice';
import BasicWeaponAttacks from './BasicWeaponAttacks';
import type {WeaponRollCard} from './WeaponRollCards';
type SmiteChoice='none'|'divine_free'|'divine_slot'|'searing_slot';
export default function PaladinAttackPanel({input,sheet,state,mode,onChange,sacredWeapon,onSacredWeaponActivate,onSacredWeaponEnd}:{input:GuidedPaladinInput;sheet:CalculatedPaladin;state:PaladinState;mode:D20Mode;onChange:(state:PaladinState)=>void;sacredWeapon:string|null;onSacredWeaponActivate:(id:string)=>void;onSacredWeaponEnd:()=>void}){
 const [choice,setChoice]=useState<SmiteChoice>('none'),[fiend,setFiend]=useState(false),[favor,setFavor]=useState(false);
 const [weaponChoice,setWeaponChoice]=useState(''),[radiant,setRadiant]=useState(false),[sacredError,setSacredError]=useState('');
 const eligible=sacredWeaponOptions(sheet),selected=eligible.find(p=>p.selectionId===weaponChoice)??eligible[0];
 const activeWeapon=eligible.find(p=>p.selectionId===sacredWeapon);
 function activateSacred(){if(!selected)return;try{onSacredWeaponActivate(selected.selectionId);setRadiant(false);setSacredError('');}catch(e){setSacredError(e instanceof Error?e.message:'No se pudo activar Arma sagrada');}}
 const hasDivine=input.level>=2||input.preparedIds.includes('divine_smite'),hasSearing=input.preparedIds.includes('searing_smite'),hasFavor=input.preparedIds.includes('divine_favor');
 const active=choice==='divine_free'&&hasDivine&&input.level>=2&&!state.freeSmiteUsed||choice==='divine_slot'&&hasDivine&&state.spellSlotsRemaining>0||choice==='searing_slot'&&hasSearing&&state.spellSlotsRemaining>0?choice:'none';
 function card(spell:PaladinHitSpell,label:string,critical:boolean,againstFiend=false):WeaponRollCard{
  const spec=paladinHitSpellSpec(spell,1,critical,againstFiend);const dice=Array.from({length:spec.count},()=>rollDie(spec.sides));
  return {label:label+' · '+spec.damageType,kind:'damage',dice,bonus:0,total:dice.reduce((a,b)=>a+b,0),formula:`${spec.count}d${spec.sides}`,critical,...(spell==='searing_smite'?{note:'Daño inicial. El daño posterior es 1d6 sin crítico; consulta Hechizos.'}:{})};
 }
 function onHitExtras(profile:SheetAttackProfile,critical:boolean):WeaponRollCard[]{
  const cards:WeaponRollCard[]=[];
  if(active!=='none'&&!paladinCanUseSmite(profile))throw new RangeError('Este castigo requiere impactar con un arma cuerpo a cuerpo o golpe sin armas; elige Sin castigo para este ataque.');
  if(hasFavor&&favor&&profile.weaponId!=='unarmed')cards.push(card('divine_favor','Favor divino',critical));
  if(active!=='none'){
   const spell=active==='searing_slot'?'searing_smite':'divine_smite';const next=spendPaladinSmite(input,state,spell,active==='divine_free'?'free':'slot');
   cards.push(card(spell,spell==='divine_smite'?'Castigo divino':'Castigo abrasador',critical,spell==='divine_smite'&&fiend));onChange(next);setChoice('none');setFiend(false);
  }
  return cards;
 }
 const controls=(hasDivine||hasSearing||hasFavor)?<div className="overview-panel-note"><strong>Conjuros de impacto</strong>{(hasDivine||hasSearing)&&<><label className="field"><span>Castigo en el siguiente impacto</span><select value={active} onChange={e=>setChoice(e.target.value as SmiteChoice)}><option value="none">Sin castigo</option>{hasDivine&&input.level>=2&&<option value="divine_free" disabled={!!state.freeSmiteUsed}>Castigo divino · gratuito</option>}{hasDivine&&<option value="divine_slot" disabled={!state.spellSlotsRemaining}>Castigo divino · espacio de nivel 1</option>}{hasSearing&&<option value="searing_slot" disabled={!state.spellSlotsRemaining}>Castigo abrasador · espacio de nivel 1</option>}</select></label>{(active==='divine_free'||active==='divine_slot')&&<label><input type="checkbox" checked={fiend} onChange={e=>setFiend(e.target.checked)}/> Infernal o muerto viviente (+1d8)</label>}<small>Selecciona solo tras confirmar un impacto. Pulsar Daño realiza la tirada y gasta el recurso elegido. No gasta al tirar Ataque.</small></>}{hasFavor&&<p><label><input type="checkbox" checked={favor} onChange={e=>setFavor(e.target.checked)}/> Favor divino activo (+1d4 en impactos con armas)</label><small>Marca su espacio al lanzar el conjuro; desactívalo al terminar.</small></p>}</div>:undefined;
 const sacredControls=input.level>=3?<div className="overview-panel-note"><strong>Arma sagrada · Juramento de Devoción</strong><p>Canalizar divinidad: {state.channelDivinityRemaining}/{sheet.channelDivinityMaximum} usos compartidos.</p>
 {eligible.length>0?<><label className="field"><span>Arma cuerpo a cuerpo sostenida</span><select value={selected?.selectionId??''} onChange={e=>setWeaponChoice(e.target.value)}>{eligible.map(p=><option key={p.selectionId} value={p.selectionId}>{p.name}</option>)}</select></label><button type="button" disabled={!selected||!state.channelDivinityRemaining} onClick={activateSacred}>{sacredWeapon?'Renovar o cambiar arma · 1 uso':'Activar al tomar la acción Atacar · 1 uso'}</button></>:<p>Equipa un arma cuerpo a cuerpo para activar el rasgo.</p>}
 {sacredWeapon&&<div><p role="status">{activeWeapon?`Activa en ${activeWeapon.name} · +${Math.max(1,sheet.abilityModifiers.charisma)} al ataque`:'Activa en un arma que portas pero no está equipada.'}</p>{activeWeapon&&<label><input type="checkbox" checked={radiant} onChange={e=>setRadiant(e.target.checked)}/> Daño radiante en lugar del tipo normal de esta arma</label>}<button type="button" onClick={()=>{onSacredWeaponEnd();setRadiant(false);setSacredError('');}}>Terminar Arma sagrada</button></div>}
 <small>Hasta 10 minutos. Luz brillante 20 pies y tenue otros 20. El jugador declara la acción y controla la duración y el tipo de daño en cada impacto. No añade daño ni gasta con cada tirada.</small>{sacredError&&<p role="alert" className="overview-dice-error">{sacredError}</p>}</div>:undefined;
 return <BasicWeaponAttacks inventory={sheet.inventory} scores={sheet.abilityScores} proficiency={sheet.proficiencyBonus} mode={mode} characterLevel={sheet.level} attackProfiles={sacredWeaponAttackProfiles(sheet,sacredWeapon)} controls={<>{sacredControls}{controls}</>} weaponDamageTypeOverride={profile=>radiant&&activeWeapon?.selectionId===profile.selectionId?'Radiante':undefined} onHitExtras={onHitExtras} weaponStyle={{greatWeaponFighting:sheet.fightingStyles.includes('great_weapon_fighting'),twoWeaponFighting:sheet.fightingStyles.includes('two_weapon_fighting')}} footerNote="Maestrías indicadas en las armas elegidas. Críticos: duplican los dados, no el modificador. El ataque adicional Ligera requiere otra arma ligera distinta."/>;
}
