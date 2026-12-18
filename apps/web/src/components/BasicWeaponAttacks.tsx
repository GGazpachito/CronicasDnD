"use client";
import {projectSpellWeapon,projectWeaponAbility,effectWeaponKey,weaponDamageLabel,reduceWeaponHit,type SpellAttackEffectId} from '../../../../packages/rules-engine/src/spell-attack-effects';
import {WEAPONS,type WeaponId} from '../../../../packages/rules-engine/src/martial';
import {WEAPON_STATS} from '../../../../packages/rules-engine/src/attacks';
import {useSpellAttackEffects,WeaponSpellEffectTargets,SpellHitOptions,hitEffects,spellHitCards,ActiveSpellAttackSummary} from './SpellAttackEffects';
import {useState,type ReactNode} from 'react';
import {rollD20,combineD20Sources,type D20Mode,type D20Correction} from '../../../../packages/rules-engine/src/d20';
import {rollDie} from '../../../../packages/rules-engine/src/dice';
import {basicEquippedWeaponProfiles,type SheetAttackProfile} from '../../../../packages/rules-engine/src/basic-weapon-profile';
import {hasEquippedShield,type InventoryState} from '../../../../packages/rules-engine/src/inventory';
import type {AbilityScores,Ability} from '../../../../packages/rules-engine/src/abilities';
import {WeaponRollCards,weaponAttackCard,type WeaponRollCard} from './WeaponRollCards';
import {rollAdditionalAttackDamage,primaryAttackDamageTotal,type AdditionalAttackDamage} from '../../../../packages/rules-engine/src/attack-damage';
import AttackDamageOptions from './AttackDamageOptions';
import {lightAttackDamageModifier,effectiveGreatWeaponDice} from '../../../../packages/rules-engine/src/weapon-style-damage';
const sign=(n:number)=>n>=0?`+${n}`:String(n);
/** Tiradas de armas realmente equipadas, con bonificaciones pasivas automáticas. */
export default function BasicWeaponAttacks({inventory,scores,proficiency,mode,martialTrained=false,additionalDamage,characterLevel=1,attackProfiles,controls,footerNote,unarmedDamageType='Contundente',onUnarmedDamageTypeChange,weaponStyle,onHitExtras,weaponDamageTypeOverride,strengthDamageBonus=0,masteryWeaponIds,strengthAttackAdvantage=false,weaponAbilityOverride,attackModeOverride,onAttackRolled,reactionAttackLabel,independentDamage,independentDamageControls,d20Correction}:{inventory:InventoryState;scores:AbilityScores;proficiency:number;mode:D20Mode;martialTrained?:boolean;additionalDamage?:AdditionalAttackDamage;characterLevel?:number;attackProfiles?:readonly SheetAttackProfile[];controls?:ReactNode;footerNote?:string;unarmedDamageType?:'Contundente'|'Fuerza';onUnarmedDamageTypeChange?:(force:boolean)=>void;weaponStyle?:Readonly<{greatWeaponFighting:boolean;twoWeaponFighting:boolean}>;onHitExtras?:(profile:SheetAttackProfile,critical:boolean,context:Readonly<{ability:Ability;damageType:string;cleave:boolean;lightExtra:boolean}>)=>WeaponRollCard[];weaponDamageTypeOverride?:(profile:SheetAttackProfile)=>string|undefined;strengthDamageBonus?:number;masteryWeaponIds?:readonly WeaponId[];strengthAttackAdvantage?:boolean;weaponAbilityOverride?:(profile:SheetAttackProfile)=>Ability|undefined;attackModeOverride?:(profile:SheetAttackProfile,context:Readonly<{ability:Ability;intrinsicMode:D20Mode;circumstanceMode:D20Mode}>)=>D20Mode|undefined;onAttackRolled?:(profile:SheetAttackProfile,context:Readonly<{ability:Ability;reaction:boolean;chosen:number;mode:D20Mode;damageType:string;cleave:boolean;lightExtra:boolean}>)=>void;reactionAttackLabel?:string;independentDamage?:Readonly<{label:string;roll:(critical:boolean)=>WeaponRollCard}>;independentDamageControls?:ReactNode;d20Correction?:D20Correction}){
 const [results,setResults]=useState<WeaponRollCard[]>([]);
 const [error,setError]=useState('');
 const [lastCorrection,setLastCorrection]=useState<((correction:D20Correction)=>void)|null>(null);
 const [critical,setCritical]=useState(false);
 const [extraType,setExtraType]=useState('');
 const [twoHanded,setTwoHanded]=useState<Record<string,boolean>>({});
 const [extraLight,setExtraLight]=useState<Record<string,boolean>>({});
 const [cleaveExtra,setCleaveExtra]=useState<Record<string,boolean>>({});
 const controller=useSpellAttackEffects();const effects=controller?.effects??{};
 const [omitted,setOmitted]=useState<SpellAttackEffectId[]>([]);
 const profiles:readonly SheetAttackProfile[]=attackProfiles??basicEquippedWeaponProfiles(inventory,scores,proficiency,martialTrained);
 const targets=profiles.filter(profile=>profile.weaponId!=='unarmed').map(profile=>({...profile,label:profile.name}));
 const applicable=hitEffects(effects,omitted);
 return <section className="overview-panel panel" aria-label="Ataques con armas equipadas">
  <div className="overview-panel-heading"><h3>Ataques y armas</h3><span>Equipo marcado</span></div><label className="overview-panel-note"><input type="checkbox" checked={critical} onChange={e=>setCritical(e.target.checked)}/> Daño crítico (duplicar dados)</label>{additionalDamage&&<AttackDamageOptions spec={additionalDamage} choice={extraType} onChange={setExtraType}/>}
  {independentDamageControls}
  {independentDamage&&<div className="overview-quick-actions"><button type="button" className="overview-roll-button" onClick={()=>{try{setLastCorrection(null);setResults([independentDamage.roll(critical)]);setError('');}catch(e){setResults([]);setError(e instanceof Error?e.message:'Error de daño');}}}>{independentDamage.label}</button></div>}
  {controls}<ActiveSpellAttackSummary/><WeaponSpellEffectTargets weapons={targets}/><SpellHitOptions kind="weapon" omitted={omitted} onOmit={setOmitted}/>{profiles.length===0&&<p className="overview-panel-note">Equipa un arma desde Equipo para realizar aquí sus tiradas, incluidas las armas mágicas que lleves puestas.</p>}
  {profiles.map(profile=>{
   const stats=profile.weaponId==='unarmed'?undefined:WEAPON_STATS[profile.weaponId];
   const shield=weaponStyle?hasEquippedShield(inventory):false;
   const versatile=!!(weaponStyle&&stats?.kind==='melee'&&stats.versatileSides&&!shield);
   const useTwoHands=!!(weaponStyle&&!shield&&stats?.kind==='melee'&&(stats.twoHanded||versatile&&twoHanded[profile.selectionId]));
   const greatWeapon=!!(weaponStyle?.greatWeaponFighting&&useTwoHands);
   const abilityOverride=weaponAbilityOverride?.(profile);
   const lightExtra=!!(!abilityOverride&&weaponStyle&&stats?.light&&extraLight[profile.selectionId]);
   const baseProfile=versatile&&useTwoHands?{...profile,damageDice:{count:1,sides:stats!.versatileSides!}}:profile;
   const spellProjected=projectSpellWeapon({...baseProfile,abilityModifier:Math.floor((scores[profile.ability]-10)/2),damageType:stats?weaponDamageLabel(stats.damageType):unarmedDamageType,melee:stats?stats.kind==='melee':true},scores,characterLevel,effects,targets);
   const actualAbility=abilityOverride??(effects.shillelagh&&effectWeaponKey('shillelagh',effects,targets)===profile.selectionId?(effects.shillelagh.ability??'wisdom'):profile.ability);
   const actualModifier=Math.floor((scores[actualAbility]-10)/2);
   const projected=abilityOverride?projectWeaponAbility(spellProjected,actualModifier):spellProjected;
   const damageType=weaponDamageTypeOverride?.(profile)??projected.damageType;
   const {selectionId,name,attackBonus,damageDice,fixedDamage}=projected;
   const strengthExtra=actualAbility==='strength'?strengthDamageBonus:0;
   const recklessAdvantage=strengthAttackAdvantage&&actualAbility==='strength';
   const mastery=profile.weaponId!=='unarmed'&&masteryWeaponIds?.includes(profile.weaponId)?WEAPONS[profile.weaponId].mastery:undefined;
   const isCleave=mastery==='Cleave'&&!!cleaveExtra[profile.selectionId];
   const damageBonus=lightAttackDamageModifier(projected.damageBonus,projected.abilityModifier,lightExtra||isCleave,!isCleave&&!!weaponStyle?.twoWeaponFighting)+strengthExtra;
   const damage=damageDice?`${damageDice.count}d${damageDice.sides}`:String(fixedDamage);
   function attack(reaction=false){try{setLastCorrection(null);
    const override=reaction?undefined:attackModeOverride?.(profile,{ability:actualAbility,intrinsicMode:profile.attackMode??'normal',circumstanceMode:mode});
    const result=override!==undefined?rollD20(attackBonus,override,'normal'):recklessAdvantage?rollD20(attackBonus,combineD20Sources(profile.attackMode??'normal','advantage',mode),'normal'):rollD20(attackBonus,profile.attackMode??'normal',mode);
    onAttackRolled?.(profile,{ability:actualAbility,reaction,chosen:result.chosen,mode:result.mode,damageType,cleave:isCleave,lightExtra});
    const card=weaponAttackCard(`${name} · ${reaction?reactionAttackLabel:'Ataque'}`,result);
    setResults([card]);setError('');
    if(d20Correction&&result.chosen<20)setLastCorrection(()=>(current:D20Correction)=>{
      // Este cierre conserva la modalidad original; se invalida con otra tirada o daño.
      const total=current.apply(result.chosen,result.modifier);
      onAttackRolled?.(profile,{ability:actualAbility,reaction,chosen:20,mode:result.mode,damageType,cleave:isCleave,lightExtra});
      setResults([{...card,label:card.label+' · '+current.label,total,formula:'d20 sustituido por 20',note:`Dados originales: ${result.dice.join(' / ')}; elegido ${result.chosen}. 20 ${sign(result.modifier)} = ${total}. Impacto crítico.`,chosen:result.chosen,effectiveDie:20}]);setCritical(true);setLastCorrection(null);setError('');
    });
   }catch(e){setResults([]);setError(e instanceof Error?e.message:'Error de tirada');}}
   return <div className="overview-record" key={selectionId}><span><strong>{name}</strong><small>Ataque {sign(attackBonus)} · daño {damage} {sign(damageBonus)} · {damageType}</small>{recklessAdvantage&&<small>Ataque temerario: ventaja con Fuerza (se anula con desventaja).</small>}{strengthExtra!==0&&<small>Furia: +{strengthExtra} incluido en el daño con Fuerza.</small>}{mastery==='Cleave'&&<small><label><input type="checkbox" checked={!!cleaveExtra[selectionId]} onChange={e=>setCleaveExtra(prev=>({...prev,[selectionId]:e.target.checked}))}/> Tajo: ataque y daño del segundo objetivo (sin modificador positivo)</label></small>}{mastery==='Graze'&&<small>Rasguño si fallas: {Math.max(0,projected.abilityModifier)} {damageType}. Sin otros modificadores.</small>}{[...profile.notes,...projected.notes].map(note=><small key={note}>{note}</small>)}{versatile&&<small><label><input type="checkbox" checked={!!twoHanded[selectionId]} onChange={e=>setTwoHanded(prev=>({...prev,[selectionId]:e.target.checked}))}/> Empuñar a dos manos</label></small>}{!abilityOverride&&weaponStyle&&stats?.light&&<small><label><input type="checkbox" checked={lightExtra} onChange={e=>setExtraLight(prev=>({...prev,[selectionId]:e.target.checked}))}/> Ataque adicional (Ligera)</label></small>}{greatWeapon&&<small>Combate a dos manos: 1 y 2 de daño del arma se tratan como 3.</small>}{profile.weaponId==='unarmed'&&onUnarmedDamageTypeChange&&<small><label><input type="checkbox" checked={unarmedDamageType==='Fuerza'} onChange={e=>onUnarmedDamageTypeChange(e.target.checked)}/> Daño de fuerza</label></small>}</span>
    <span className="overview-roll-actions"><button type="button" className="overview-roll-button" onClick={()=>attack()}>Atacar</button>{reactionAttackLabel&&(profile.weaponId==='unarmed'||stats?.kind==='melee')&&<button type="button" className="overview-roll-button" onClick={()=>attack(true)}>{reactionAttackLabel}</button>}
     <button type="button" className="overview-roll-button" onClick={()=>{try{setLastCorrection(null);const rawDice=damageDice?Array.from({length:damageDice.count*(critical?2:1)},()=>rollDie(damageDice.sides)):[];const dice=effectiveGreatWeaponDice(rawDice,greatWeapon);const extra=rollAdditionalAttackDamage(additionalDamage,extraType,critical);
 const baseTotal=Math.max(0,dice.reduce((a,b)=>a+b,fixedDamage)+damageBonus);const reduced=reduceWeaponHit(applicable,baseTotal);
 const result:WeaponRollCard[]=[{label:name+' · '+damageType,kind:'damage',dice,bonus:damageBonus-reduced.reduction,fixedDamage,total:reduced.total,formula:(dice.length?dice.length+'d'+damageDice!.sides:'Fijo')+(critical?' · crítico':''),critical,...((greatWeapon&&rawDice.some(d=>d<3)||reduced.rolled)?{note:[greatWeapon&&rawDice.some(d=>d<3)?'Dados originales: '+rawDice.join(', ')+'; 1 y 2 cuentan como 3.':'',reduced.rolled?'Reducir: d4 = '+reduced.rolled+'; reducción efectiva '+reduced.reduction:''].filter(Boolean).join(' · ')}:{})}];
 result.push(...spellHitCards(applicable,'weapon',critical,damageType));setOmitted([]);
 if(extra&&additionalDamage)result.push({label:additionalDamage.label+' · '+extraType,kind:'damage',...extra});if(onHitExtras)result.push(...onHitExtras(profile,critical,{ability:actualAbility,damageType,cleave:isCleave,lightExtra}));setResults(result);setExtraType('');if(isCleave)setCleaveExtra(prev=>({...prev,[selectionId]:false}));setError('');}catch(e){setResults([]);setError(e instanceof Error?e.message:'Error de daño');}}}>Daño</button></span></div>;
  })}
  <WeaponRollCards rolls={results}/>{lastCorrection&&d20Correction?.available&&<div className="overview-quick-actions"><button type="button" className="overview-roll-button" onClick={()=>{try{lastCorrection(d20Correction);}catch(e){setError(e instanceof Error?e.message:"No se pudo aplicar la corrección");}}}>{d20Correction.label} (si fallaste)</button></div>}{results.length>1&&results.every(result=>result.kind==='damage')&&<p role="status">{results.some(result=>result.secondaryTarget)?'Daño total al objetivo principal antes de resistencias:':'Daño total antes de resistencias:'} <strong>{primaryAttackDamageTotal(results)}</strong></p>}{error&&<p className="overview-dice-error" role="alert">{error}</p>}
  <p className="overview-panel-note">{footerNote??'Se aplica la competencia con armas sencillas, la de armas marciales si tu clase o rasgo la concede y las mejoras +1/+2/+3 de cada arma mágica equipada. Los críticos duplican los dados, nunca el modificador. Las decisiones tácticas se resuelven con el director.'}</p>
 </section>;
}
