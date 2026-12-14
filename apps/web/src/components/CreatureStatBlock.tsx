'use client';
import {type SpellAttackEffectId} from '../../../../packages/rules-engine/src/spell-attack-effects';
import {useSpellAttackEffects,SpellHitOptions,hitEffects,spellHitCards} from './SpellAttackEffects';
import {useState} from 'react';
import {ABILITIES,type Ability} from '../../../../packages/rules-engine/src/abilities';
import {type CompanionSheet} from '../../../../packages/rules-engine/src/companions';
import {rollD20} from '../../../../packages/rules-engine/src/d20';
import {parseCreatureAttackDamage,rollAttackDamagePart,rollAdditionalAttackDamage,type AdditionalAttackDamage} from '../../../../packages/rules-engine/src/attack-damage';
import AttackDamageOptions from './AttackDamageOptions';
import {WeaponRollCards,type WeaponRollCard} from './WeaponRollCards';

const LABELS:Record<Ability,string>={strength:'Fuerza',dexterity:'Destreza',constitution:'Constitución',intelligence:'Inteligencia',wisdom:'Sabiduría',charisma:'Carisma'};
const signed=(n:number)=>`${n>=0?'+':''}${n}`;

/** Misma ficha de criatura para compañeros manuales, familiares y Bestiario. */
export default function CreatureStatBlock({sheet,readOnly=false,referenceNote,checks,onInitiativeRolled,enableDamageRolls=false,additionalDamage,sharedInitiative=false,ownerSpellEffects=true}:Readonly<{sheet:CompanionSheet;readOnly?:boolean;referenceNote?:string;checks?:Readonly<{initiative:number;savingThrows:readonly Readonly<{label:string;modifier:number}>[];skills:readonly Readonly<{label:string;modifier:number}>[]}>;onInitiativeRolled?:()=>void;enableDamageRolls?:boolean;additionalDamage?:AdditionalAttackDamage;sharedInitiative?:boolean;ownerSpellEffects?:boolean}>){
 const [lastRoll,setLastRoll]=useState('');
 const [damageCards,setDamageCards]=useState<WeaponRollCard[]>([]);
 const [critical,setCritical]=useState(false);
 const [extraType,setExtraType]=useState('');
 const controller=useSpellAttackEffects();const [omitted,setOmitted]=useState<SpellAttackEffectId[]>([]);
 function rollDamage(attack:CompanionSheet['attacks'][number]){try{
  const cards:WeaponRollCard[]=parseCreatureAttackDamage(attack.damage).map(part=>({label:attack.name+' · '+part.type,kind:'damage',...rollAttackDamagePart(part,critical)}));
  const extra=rollAdditionalAttackDamage(additionalDamage,extraType,critical);
  if(extra&&additionalDamage)cards.push({label:additionalDamage.label+' · '+extraType,kind:'damage',...extra});
  if(enableDamageRolls&&checks&&ownerSpellEffects){cards.push(...spellHitCards(hitEffects(controller?.effects??{},omitted),'beast',critical));setOmitted([]);}
  setDamageCards(cards);setExtraType('');setLastRoll('');
 }catch(reason){setDamageCards([]);setLastRoll(reason instanceof Error?reason.message:'No se pudo tirar el daño');}}
 function roll(label:string,modifier:number,after?:()=>void){
  try{setDamageCards([]);const result=rollD20(modifier,'normal','normal');setLastRoll(`${label}: d20 ${result.chosen} ${signed(modifier)} = ${result.total}`);after?.();}
  catch(reason){setLastRoll(reason instanceof Error?reason.message:'No se pudo tirar el d20');}
 }
 const dexterity=checks?.initiative??Math.floor((sheet.abilities.dexterity-10)/2);
 return <article className="shared-companion-sheet" aria-label={`Ficha de ${sheet.name}`}>
  <header><h3>{sheet.name}</h3><p>{sheet.creatureType||'Criatura'} · {sheet.size} · Velocidad {sheet.speed}{sheet.challengeRating&&` · Desafío ${sheet.challengeRating}`}</p></header>
  <div className="shared-companion-vitals"><div><span>CA</span><strong>{sheet.armorClass}</strong></div><div><span>PG</span><strong>{sheet.hitPoints}/{sheet.hitPointsMaximum}</strong></div><div><span>Competencia</span><strong>{signed(sheet.proficiencyBonus)}</strong></div></div>
  <h4>Características</h4><div className="shared-companion-ability-cards">{ABILITIES.map(ability=><div key={ability}><span>{LABELS[ability]}</span><strong>{sheet.abilities[ability]}</strong><small>{signed(Math.floor((sheet.abilities[ability]-10)/2))}</small><button type="button" className="overview-roll-button" onClick={()=>roll(LABELS[ability],Math.floor((sheet.abilities[ability]-10)/2))}>Tirar</button></div>)}</div>
  <div className="shared-companion-fields"><p><strong>Iniciativa:</strong> {sharedInitiative?'Comparte la iniciativa del Paladín':<>{signed(dexterity)} <button type="button" className="overview-roll-button" onClick={()=>roll('Iniciativa',dexterity,onInitiativeRolled)}>Tirar</button></>}</p><p><strong>Salvaciones:</strong> {sheet.savingThrows||'—'}</p><p><strong>Habilidades:</strong> {sheet.skills||'—'}</p><p><strong>Sentidos:</strong> {sheet.senses||'—'}</p><p><strong>Idiomas:</strong> {sheet.languages||'—'}</p><p><strong>Defensas:</strong> {sheet.defenses||'—'}</p></div>
  {checks&&<section aria-label="Tiradas de la criatura"><h4>Salvaciones</h4><div className="overview-records">{checks.savingThrows.map(check=><div key={check.label} className="overview-record"><span>{LABELS[check.label as Ability]??check.label}</span><strong>{signed(check.modifier)}</strong><button type="button" className="overview-roll-button" onClick={()=>roll(LABELS[check.label as Ability]??check.label,check.modifier)}>Tirar</button></div>)}</div>{checks.skills.length>0&&<><h4>Habilidades</h4><div className="overview-records">{checks.skills.map(check=><div key={check.label} className="overview-record"><span>{check.label}</span><strong>{signed(check.modifier)}</strong><button type="button" className="overview-roll-button" onClick={()=>roll(check.label,check.modifier)}>Tirar</button></div>)}</div></>}</section>}
  <h4>Ataques</h4>{enableDamageRolls&&sheet.attacks.length>0&&<><label className="overview-panel-note"><input type="checkbox" checked={critical} onChange={event=>setCritical(event.target.checked)}/> Daño crítico (duplicar dados)</label>{additionalDamage&&<AttackDamageOptions spec={additionalDamage} choice={extraType} onChange={setExtraType}/>}{checks&&ownerSpellEffects&&<SpellHitOptions kind="beast" omitted={omitted} onOmit={setOmitted}/>}</>}{sheet.attacks.length===0?<p className="muted-note">Sin ataques registrados.</p>:<div className="overview-records">{sheet.attacks.map(attack=><div key={attack.id} className="overview-record"><span><strong>{attack.name}</strong><small>{attack.damage} {attack.notes&&`· ${attack.notes}`}</small></span><strong>{signed(attack.attackBonus)}</strong><button type="button" className="overview-roll-button" onClick={()=>roll(attack.name,attack.attackBonus)}>Tirar ataque</button>{enableDamageRolls&&<button type="button" className="overview-roll-button" onClick={()=>rollDamage(attack)}>Tirar daño</button>}</div>)}</div>}
  <WeaponRollCards rolls={damageCards}/>{damageCards.length>1&&<p role="status">Daño total antes de resistencias: <strong>{damageCards.reduce((sum,card)=>sum+card.total,0)}</strong></p>}{lastRoll&&<p className="overview-roll-result" role="status" aria-live="polite">{lastRoll}</p>}
  <h4>Rasgos</h4><p className="shared-companion-prose">{sheet.traits||'Sin rasgos registrados.'}</p><h4>Acciones / reacciones</h4><p className="shared-companion-prose">{sheet.actions||'Sin acciones registradas.'}</p><h4>Equipo</h4><p className="shared-companion-prose">{sheet.equipment||'Sin equipo registrado.'}</p><h4>Notas</h4><p className="shared-companion-prose">{sheet.notes||'Sin notas.'}</p>
  {readOnly&&<p className="bestiary-read-only"><strong>Ficha de referencia.</strong> {referenceNote??"Los PG y rasgos mostrados son los valores originales del bloque; no se guardan cambios de combate aquí."}</p>}
 </article>;
}
