/** Perfil puro y compartido para personajes que no usan maestrías de Guerrero.
 * Resuelve solo datos pasivos de la ficha: entrenamiento, característica elegida
 * por Sutileza y mejora permanente del arma mágica que esté equipada.
 */
import {abilityModifiers,type AbilityScores} from './abilities';
import {WEAPON_STATS} from './attacks';
import {equippedWeaponChoices} from './attacks';
import type {InventoryState} from './inventory';
import {WEAPONS,type WeaponId} from './martial';

export const SIMPLE_WEAPON_IDS:ReadonlySet<WeaponId>=new Set<WeaponId>(['club','dagger','greatclub','handaxe','javelin','light_hammer','mace','quarterstaff','sickle','spear','dart','light_crossbow','shortbow','sling']);
export type BasicWeaponProfile=Readonly<{
 selectionId:string;weaponId:WeaponId;name:string;
 ability:'strength'|'dexterity';trained:boolean;attackBonus:number;damageBonus:number;
 damageDice:Readonly<{count:number;sides:number}>|null;fixedDamage:number;
 magicEnhancement:number;notes:readonly string[];
}>;

export function basicEquippedWeaponProfiles(inventory:InventoryState,scores:AbilityScores,proficiency:number,martialTrained=false):readonly BasicWeaponProfile[]{
 const mods=abilityModifiers(scores);
 return equippedWeaponChoices(inventory).map(choice=>{
  const stats=WEAPON_STATS[choice.weaponId];
  const ability=stats.kind==='ranged'||stats.finesse&&mods.dexterity>mods.strength?'dexterity':'strength';
  const trained=martialTrained||SIMPLE_WEAPON_IDS.has(choice.weaponId);
  const enchantment=choice.enhancement??0;
  const value=mods[ability];
  return {selectionId:choice.selectionId,weaponId:choice.weaponId,
   name:choice.magicWeaponInstanceId?`${WEAPONS[choice.weaponId].name} +${enchantment}`:WEAPONS[choice.weaponId].name,
   ability,trained,attackBonus:value+(trained?proficiency:0)+enchantment,damageBonus:value+enchantment,
   damageDice:stats.dice,fixedDamage:stats.fixedDamage??0,magicEnhancement:enchantment,
   notes:[...(trained?[]:['Sin competencia: el ataque no incluye el bonificador de competencia.']),...(enchantment?[`Bonificador mágico +${enchantment} incluido en ataque y daño.`]:[])]};
 });
}

/** Perfil de ataque de hoja: admite golpes sin armas sin inventar objetos. */
export type SheetAttackProfile=Readonly<Omit<BasicWeaponProfile,'weaponId'>&{weaponId:WeaponId|'unarmed';attackMode?:import('./d20').D20Mode}>;
