'use client';
import {createContext,useContext,useState,type ReactNode} from 'react';
import {EFFECT_IDS,SPELL_ATTACK_EFFECTS,isSpellAttackEffect,setSpellAttackEffect,eligibleEffectWeapons,effectWeaponKey,spellHitDamage,rollSpellHitDamage,type SpellAttackEffectId,type ActiveSpellAttackEffects,type SpellAttackEffect,type SpellEffectAbility,type SpellEffectWeapon,type HitKind,type ElementalDamageType} from '../../../../packages/rules-engine/src/spell-attack-effects';
import type {WeaponRollCard} from './WeaponRollCards';

type Controller={hunterMarkDie?:6|10;rangerSuperiorPrey?:boolean;effects:ActiveSpellAttackEffects;toggle:(id:SpellAttackEffectId,enabled:boolean)=>void;configure:(id:SpellAttackEffectId,change:Partial<SpellAttackEffect>)=>void;clear:()=>void};
const Context=createContext<Controller|null>(null);
export function SpellAttackEffectsProvider({ability,children,hunterMarkDie,rangerSuperiorPrey}:{ability:SpellEffectAbility;children:ReactNode;hunterMarkDie?:6|10;rangerSuperiorPrey?:boolean}){
 const [effects,setEffects]=useState<ActiveSpellAttackEffects>({});
 const toggle=(id:SpellAttackEffectId,enabled:boolean)=>setEffects(previous=>setSpellAttackEffect(previous,id,enabled,{ability,...(id==='hunters_mark'&&hunterMarkDie?{hunterMarkDie}:{})}));
 const configure=(id:SpellAttackEffectId,change:Partial<SpellAttackEffect>)=>setEffects(previous=>previous[id]?{...previous,[id]:{...previous[id],...change}}:previous);
 return <Context.Provider value={{hunterMarkDie,rangerSuperiorPrey,effects,toggle,configure,clear:()=>setEffects({})}}>{children}</Context.Provider>;
}
export function useSpellAttackEffects(){return useContext(Context);}
export function SpellAttackEffectControl({spellId}:{spellId:string}){
 const c=useSpellAttackEffects();if(!c||!isSpellAttackEffect(spellId))return null;
 if(spellId==='hunters_mark'&&c.hunterMarkDie!==undefined)return <p className="muted-note">Activa Marca del cazador en Ataques o en el control superior de Hechizos. El daño se añade al impacto, no se tira por separado.</p>;
 const effect=c.effects[spellId],definition=SPELL_ATTACK_EFFECTS[spellId];
 return <div className="wizard-spell-rolls" aria-label={`Efecto de ${definition.label}`}>
  <label><input type="checkbox" checked={!!effect} onChange={event=>c.toggle(spellId,event.target.checked)}/> Efecto activo · {definition.label}</label>
  <p className="muted-note">{definition.note} Marcar no lanza el conjuro ni gasta ranuras. Puedes combinar efectos según tu mesa.</p>
  {effect&&spellId==='shillelagh'&&<><label className="field"><span>Característica del origen del truco</span><select value={effect.ability??'wisdom'} onChange={event=>c.configure(spellId,{ability:event.target.value as SpellEffectAbility})}><option value="wisdom">Sabiduría</option><option value="intelligence">Inteligencia</option><option value="charisma">Carisma</option><option value="strength">Fuerza (sin sustituir)</option></select></label><label><input type="checkbox" checked={effect.force??false} onChange={event=>c.configure(spellId,{force:event.target.checked})}/> Convertir daño del arma en fuerza</label></>}
  {effect&&(spellId==='magic_weapon'||spellId==='conjure_minor_elementals')&&<label className="field"><span>Nivel de ranura declarado (no consume recursos)</span><select value={effect.slotLevel??(spellId==='magic_weapon'?2:4)} onChange={event=>c.configure(spellId,{slotLevel:Number(event.target.value)})}>{Array.from({length:spellId==='magic_weapon'?8:6},(_,i)=>i+(spellId==='magic_weapon'?2:4)).map(n=><option key={n} value={n}>{n}</option>)}</select></label>}
  {effect&&spellId==='enlarge_reduce'&&<label className="field"><span>Efecto sobre mis armas</span><select value={effect.sizeMode??'enlarge'} onChange={event=>c.configure(spellId,{sizeMode:event.target.value as 'enlarge'|'reduce'})}><option value="enlarge">Agrandar (+1d4)</option><option value="reduce">Reducir (−1d4)</option></select></label>}
 </div>;
}
export function WeaponSpellEffectTargets({weapons}:{weapons:readonly SpellEffectWeapon[]}){
 const c=useSpellAttackEffects();if(!c)return null;
 return <>{(['shillelagh','magic_weapon'] as const).map(id=>{
  if(!c.effects[id])return null;const eligible=eligibleEffectWeapons(id,weapons),key=effectWeaponKey(id,c.effects,weapons);
  return <div key={id} className="overview-panel-note"><label className="field"><span>{SPELL_ATTACK_EFFECTS[id].label} · arma afectada</span><select value={key??''} onChange={event=>c.configure(id,{weaponKey:event.target.value})}><option value="">{eligible.length?'Selecciona un arma':'Sin arma compatible equipada'}</option>{eligible.map(w=><option value={w.selectionId} key={w.selectionId}>{w.label}</option>)}</select></label>{id==='magic_weapon'&&eligible.some(w=>w.selectionId===key&&w.magicEnhancement)&&<p role="note">Arma ya mágica: el SRD no permite este lanzamiento, pero puedes declarar la excepción de mesa.</p>}</div>;
 })}</>;
}
/** Opciones de impacto, no módulos propios ni otra tirada independiente. */
export function SpellHitOptions({kind,omitted,onOmit}:{kind:HitKind;omitted:readonly SpellAttackEffectId[];onOmit:(ids:SpellAttackEffectId[])=>void}){
 const c=useSpellAttackEffects();if(!c)return null;
 const parts=spellHitDamage(c.effects,kind).filter(part=>c.hunterMarkDie===undefined||part.id!=='hunters_mark');const reducing=kind==='weapon'&&c.effects.enlarge_reduce?.sizeMode==='reduce';
 if(!parts.length&&!reducing)return null;
 return <div className="overview-panel-note" aria-label="Efectos mágicos de este impacto"><strong>Efectos activos para el impacto</strong>{parts.map(part=><div key={part.id}><label><input type="checkbox" checked={!omitted.includes(part.id)} onChange={event=>onOmit(event.target.checked?omitted.filter(id=>id!==part.id):[...omitted,part.id])}/> {part.label} · +{part.count}d{part.sides} {part.id==='enlarge_reduce'?'del arma':part.type}</label>{part.id==='conjure_minor_elementals'&&<label className="field"><span>Elemento</span><select value={c.effects[part.id]?.element??'Fuego'} onChange={event=>c.configure(part.id,{element:event.target.value as ElementalDamageType})}>{['Ácido','Frío','Fuego','Relámpago'].map(type=><option key={type}>{type}</option>)}</select></label>}</div>)}{reducing&&<label><input type="checkbox" checked={!omitted.includes('enlarge_reduce')} onChange={event=>onOmit(event.target.checked?omitted.filter(id=>id!=='enlarge_reduce'):[...omitted,'enlarge_reduce'])}/> Reducir · −1d4</label>}<p>Confirma que el objetivo y el ataque cumplen cada efecto; puedes excluirlo de esta tirada sin desactivar el conjuro.</p></div>;
}
export function hitEffects(effects:ActiveSpellAttackEffects,omitted:readonly SpellAttackEffectId[]):ActiveSpellAttackEffects{return Object.fromEntries(EFFECT_IDS.filter(id=>effects[id]&&!omitted.includes(id)).map(id=>[id,effects[id]]));}
export function spellHitCards(effects:ActiveSpellAttackEffects,kind:HitKind,critical:boolean,type?:string):WeaponRollCard[]{return rollSpellHitDamage(effects,kind,critical,type).map(part=>({label:part.label+' · '+part.type,kind:'damage',dice:part.dice,bonus:part.bonus,fixedDamage:part.fixedDamage,total:part.total,formula:part.formula,critical}));}
/** Lista compacta y accesible para retirar efectos incluso si se olvidó el conjuro. */
export function ActiveSpellAttackSummary(){const c=useSpellAttackEffects();if(!c)return null;const visible=EFFECT_IDS.filter(id=>c.effects[id]&&(c.hunterMarkDie===undefined||id!=='hunters_mark'));if(!visible.length)return null;return <div className="overview-panel-note"><strong>Efectos de conjuros activos</strong><ul>{visible.map(id=><li key={id}>{SPELL_ATTACK_EFFECTS[id].label} <button type="button" className="overview-link" onClick={()=>c.toggle(id,false)}>Desactivar</button></li>)}</ul><p>Duración y concentración manuales. Los efectos de esta sesión no se guardan en la ficha.</p></div>;}
