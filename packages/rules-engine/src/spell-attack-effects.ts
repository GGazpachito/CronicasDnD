/** Declaraciones manuales de magia que altera ataques. No lanza conjuros, consume
 * ranuras, cambia inventario, resuelve objetivos ni adjudica concentración. */
import {rollDie} from './dice';
import {rollAttackDamagePart} from './attack-damage';
import type {AbilityScores} from './abilities';

export const SPELL_ATTACK_EFFECTS={
 shillelagh:{label:'Garrote mágico',target:'weapon',note:'Garrote o bastón sostenido. Termina al soltarlo o repetir el conjuro; duración 1 minuto.'},
 hunters_mark:{label:'Marca del cazador',target:'hit',note:'1d6 de fuerza por impacto mediante tirada de ataque contra la criatura marcada. Objetivo y concentración manuales.'},
 hex:{label:'Maleficio',target:'hit',note:'1d6 necrótico por impacto contra la criatura maldita. Concentración y objetivo a cargo de la mesa.'},
 magic_weapon:{label:'Arma mágica',target:'weapon',note:'El SRD exige un arma no mágica al lanzar. Duración 1 hora; termina si se repite el conjuro.'},
 conjure_minor_elementals:{label:'Conjurar elementales menores',target:'hit',note:'Solo impactos contra criaturas dentro de la emanación de 15 pies. Elige elemento por ataque; concentración manual.'},
 enlarge_reduce:{label:'Agrandar/reducir',target:'weapon_damage',note:'Daño de armas o golpes sin armas agrandados/reducidos; tamaño, pruebas y salvaciones se resuelven en mesa.'},
} as const;
export type SpellAttackEffectId=keyof typeof SPELL_ATTACK_EFFECTS;
export type SpellEffectAbility='strength'|'intelligence'|'wisdom'|'charisma';
export type ElementalDamageType='Ácido'|'Frío'|'Fuego'|'Relámpago';
export type SpellAttackEffect=Readonly<{weaponKey?:string;ability?:SpellEffectAbility;force?:boolean;slotLevel?:number;element?:ElementalDamageType;sizeMode?:'enlarge'|'reduce';hunterMarkDie?:6|10;superiorPrey?:boolean}>;
export type ActiveSpellAttackEffects=Readonly<Partial<Record<SpellAttackEffectId,SpellAttackEffect>>>;
export const EFFECT_IDS=Object.keys(SPELL_ATTACK_EFFECTS) as SpellAttackEffectId[];
export function isSpellAttackEffect(id:string):id is SpellAttackEffectId{return Object.hasOwn(SPELL_ATTACK_EFFECTS,id);}
export function setSpellAttackEffect(effects:ActiveSpellAttackEffects,id:SpellAttackEffectId,active:boolean,initial:SpellAttackEffect={}):ActiveSpellAttackEffects{
 if(!isSpellAttackEffect(id))throw new RangeError('Efecto de conjuro desconocido');
 const next={...effects};if(active)next[id]=next[id]??initial;else delete next[id];return next;
}
export function shillelaghDice(level:number){
 if(!Number.isInteger(level)||level<1||level>20)throw new RangeError('Nivel de personaje inválido');
 return level>=17?{count:2,sides:6}:level>=11?{count:1,sides:12}:level>=5?{count:1,sides:10}:{count:1,sides:8};
}
export function magicWeaponBonus(slotLevel:number){
 if(!Number.isInteger(slotLevel)||slotLevel<2||slotLevel>9)throw new RangeError('Nivel de ranura inválido para Arma mágica');
 return slotLevel>=6?3:slotLevel>=3?2:1;
}
export type SpellEffectWeapon=Readonly<{selectionId:string;weaponId:string;label:string;magicEnhancement?:number}>;
export function eligibleEffectWeapons(id:'shillelagh'|'magic_weapon',weapons:readonly SpellEffectWeapon[]){return weapons.filter(w=>id==='magic_weapon'||w.weaponId==='club'||w.weaponId==='quarterstaff');}
/** Si no hay elección explícita y solo existe un candidato, se puede previsualizar.
 * Con varios candidatos no se aplica a todos. Una clave explícita nunca se redirige. */
export function effectWeaponKey(id:'shillelagh'|'magic_weapon',effects:ActiveSpellAttackEffects,weapons:readonly SpellEffectWeapon[]):string|undefined{
 const effect=effects[id];if(!effect)return undefined;const eligible=eligibleEffectWeapons(id,weapons);
 return effect.weaponKey!==undefined?eligible.find(w=>w.selectionId===effect.weaponKey)?.selectionId:eligible.length===1?eligible[0].selectionId:undefined;
}
export type WeaponEffectBase=Readonly<{selectionId:string;weaponId:string;abilityModifier:number;attackBonus:number;damageBonus:number;damageDice:Readonly<{count:number;sides:number}>|null;fixedDamage:number;damageType:string;melee:boolean}>;
export function projectSpellWeapon<T extends WeaponEffectBase>(base:T,scores:AbilityScores,level:number,effects:ActiveSpellAttackEffects,weapons:readonly SpellEffectWeapon[]){
 let {abilityModifier,attackBonus,damageBonus,damageDice,fixedDamage,damageType}=base;const notes:string[]=[];
 const sh=effects.shillelagh;
 if(sh&&base.melee&&effectWeaponKey('shillelagh',effects,weapons)===base.selectionId){
  const ability=sh.ability??'wisdom';const modifier=Math.floor((scores[ability]-10)/2);const delta=modifier-abilityModifier;
  attackBonus+=delta;damageBonus+=delta;abilityModifier=modifier;damageDice=shillelaghDice(level);fixedDamage=0;
  if(sh.force)damageType='Fuerza';notes.push(`Garrote mágico · ${ability==='wisdom'?'SAB':ability==='charisma'?'CAR':ability==='intelligence'?'INT':'FUE'}`);
 }
 const mw=effects.magic_weapon;
 if(mw&&effectWeaponKey('magic_weapon',effects,weapons)===base.selectionId){
  const bonus=magicWeaponBonus(mw.slotLevel??2);attackBonus+=bonus;damageBonus+=bonus;notes.push(`Arma mágica +${bonus}`);
 }
 return {...base,abilityModifier,attackBonus,damageBonus,damageDice,fixedDamage,damageType,notes};
}
/** Sustituye la característica ya proyectada sin perder otras bonificaciones del arma. */
export function projectWeaponAbility<T extends Pick<WeaponEffectBase,'abilityModifier'|'attackBonus'|'damageBonus'>>(base:T,modifier:number):T{
 const delta=modifier-base.abilityModifier;
 return {...base,abilityModifier:modifier,attackBonus:base.attackBonus+delta,damageBonus:base.damageBonus+delta};
}
export type HitKind='weapon'|'beast'|'spell';
export type SpellHitDamage=Readonly<{id:SpellAttackEffectId;label:string;type:string;count:number;sides:number}>;
/** La llamada representa UN impacto pertinente, confirmado por el jugador.
 * Nunca se añade a una salvación ni se presupone que impactan todos los rayos. */
export function spellHitDamage(effects:ActiveSpellAttackEffects,kind:HitKind,weaponDamageType='Contundente'):readonly SpellHitDamage[]{
 const parts:SpellHitDamage[]=[];
 if(effects.hunters_mark){const sides=effects.hunters_mark.hunterMarkDie??6;if(sides!==6&&sides!==10)throw new RangeError('Dado de Marca del cazador inválido');parts.push({id:'hunters_mark',label:'Marca del cazador',type:'Fuerza',count:1,sides});}
 if(effects.hex)parts.push({id:'hex',label:'Maleficio',type:'Necrótico',count:1,sides:6});
 const minor=effects.conjure_minor_elementals;
 if(minor){const slot=minor.slotLevel??4;if(!Number.isInteger(slot)||slot<4||slot>9)throw new RangeError('Nivel de ranura inválido para elementales menores');parts.push({id:'conjure_minor_elementals',label:'Conjurar elementales menores',type:minor.element??'Fuego',count:2+slot-4,sides:8});}
 if(kind==='weapon'&&effects.enlarge_reduce&&(effects.enlarge_reduce.sizeMode??'enlarge')==='enlarge')parts.push({id:'enlarge_reduce',label:'Agrandar',type:weaponDamageType,count:1,sides:4});
 return parts;
}
/** Declaración de Presa superior: solo daño de otra criatura, nunca un crítico.
 * El llamante confirma que el personaje posee el rasgo y ha dañado al objetivo marcado. */
export function rollSuperiorMarkedDamage(effects:ActiveSpellAttackEffects,draw:(sides:number)=>number=rollDie){
 const mark=effects.hunters_mark;
 if(!mark?.superiorPrey)return undefined;
 const sides=mark.hunterMarkDie??6;
 if(sides!==6&&sides!==10)throw new RangeError('Dado de Marca del cazador inválido');
 return {label:'Presa superior · segundo objetivo · Fuerza',secondaryTarget:true as const,...rollAttackDamagePart({type:'Fuerza',count:1,sides,bonus:0,fixed:0},false,draw)};
}
export function rollSpellHitDamage(effects:ActiveSpellAttackEffects,kind:HitKind,critical=false,weaponDamageType='Contundente',draw:(sides:number)=>number=rollDie){
 return spellHitDamage(effects,kind,weaponDamageType).map(part=>({...part,...rollAttackDamagePart({...part,bonus:0,fixed:0},critical,draw)}));
}
/** Reducir resta un d4, no es un dado de daño crítico; no aumenta daño cero. */
export function reduceWeaponHit(effects:ActiveSpellAttackEffects,base:number,draw:(sides:number)=>number=rollDie){
 if(effects.enlarge_reduce?.sizeMode!=='reduce')return {total:base,reduction:0,rolled:0};
 const rolled=draw(4);if(!Number.isInteger(rolled)||rolled<1||rolled>4)throw new RangeError('Dado de reducción inválido');
 const total=Math.min(base,Math.max(1,base-rolled));return {total,reduction:base-total,rolled};
}
export function weaponDamageLabel(type:string):string{return ({bludgeoning:'Contundente',piercing:'Perforante',slashing:'Cortante'} as Record<string,string>)[type]??type;}
