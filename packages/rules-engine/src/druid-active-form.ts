/** Paso 121. Proyección de Forma salvaje, SRD 5.2.1, p. 43.
 * El catálogo sigue siendo inmutable. El estado de vida es el del personaje.
 */
import {ABILITIES,abilityModifiers,type Ability} from './abilities';
import {SKILLS,SKILL_ABILITIES,SKILL_NAMES,type Skill} from './proficiencies';
import {findBestiaryCreature} from './bestiary';
import type {CompanionSheet} from './companions';
import {calculateDruid,druidSanctuaryCoverBonus,type DruidState,type GuidedDruidInput,type DruidEquipmentDisposition} from './druid';
import {ARMORS,calculateArmorClass,type ArmorId} from './defense';
import {equippedArmor,hasEquippedShield,INVENTORY_NAMES} from './inventory';
import {collectMagicWardBonuses} from './magic-wards';

const SHORT:Record<Ability,string>={strength:'FUE',dexterity:'DES',constitution:'CON',intelligence:'INT',wisdom:'SAB',charisma:'CAR'};
const signed=(n:number)=>`${n>=0?'+':''}${n}`;
function printedBonuses(text:string):Map<string,number>{
 const result=new Map<string,number>();
 for(const field of text.split(',')){
  const match=/^\s*(.*?)\s+([+−-]\s*\d+)\s*$/.exec(field);
  if(match?.[1]&&match[2])result.set(match[1].trim(),Number(match[2].replace('−','-').replace(/\s/g,'')));
 }
 return result;
}
export type DruidFormEquipment=Readonly<{armorId:ArmorId|null;armorName:string;shieldAvailable:boolean;armor:DruidEquipmentDisposition;shield:DruidEquipmentDisposition;armorClass:number;warnings:readonly string[]}>;
export type DruidEffectiveForm=Readonly<{equipment:DruidFormEquipment;sheet:CompanionSheet;initiative:number;skillBonuses:Readonly<Record<Skill,number>>;savingThrows:Readonly<Record<Ability,number>>;passivePerception:number}>;
export function projectDruidActiveForm(input:GuidedDruidInput,state:DruidState):DruidEffectiveForm|undefined{
 const id=state.wildShape.activeShapeId;
 if(input.level<2||!id||!input.knownForms?.includes(id))return undefined;
 const beast=findBestiaryCreature(id)?.sheet;
 if(!beast||beast.creatureType!=='Bestia')return undefined;
 const character=calculateDruid(input);
 const scores={...beast.abilities,intelligence:character.abilityScores.intelligence,wisdom:character.abilityScores.wisdom,charisma:character.abilityScores.charisma};
 const mods=abilityModifiers(scores),animalMods=abilityModifiers(beast.abilities);
 // La ficha natural puede contener bonificaciones de objetos que no se han declarado llevados en la forma.
 const naturalMagicSave=collectMagicWardBonuses(character.inventory.magicItems).reduce((sum,item)=>sum+item.savingThrows,0);
 const skills=printedBonuses(beast.skills),saves=printedBonuses(beast.savingThrows);
 const skillBonuses={} as Record<Skill,number>;
 const savingThrows={} as Record<Ability,number>;
 for(const skill of SKILLS){
  const ability=SKILL_ABILITIES[skill];
  const own=character.skillBonuses[skill]-character.abilityModifiers[ability]+mods[ability];
  const animal=skills.get(SKILL_NAMES[skill]);
  // El bloque textual aporta una competencia o pericia propia de la bestia.
  // Conservar el mayor valor, no sumar dos competencias del mismo tipo.
  skillBonuses[skill]=animal===undefined?own:Math.max(own,animal);
 }
 const cover=druidSanctuaryCoverBonus(input,state);
 for(const ability of ABILITIES){
  const own=character.savingThrowBonuses[ability]-naturalMagicSave-character.abilityModifiers[ability]+mods[ability];
  const animal=saves.get(SHORT[ability]);
  const trainedAnimal=animal!==undefined&&animal>animalMods[ability];
  savingThrows[ability]=(trainedAnimal?Math.max(own,animal):own)+(ability==='dexterity'?cover:0);
 }
 const armorId=equippedArmor(character.inventory),shieldAvailable=hasEquippedShield(character.inventory);
 const magicArmor=character.inventory.magicItems.find(item=>item.itemId==='armor_enhancement'&&item.worn);
 const magicShield=character.inventory.magicItems.find(item=>item.itemId==='shield_enhancement'&&item.worn);
 const declaration=state.wildShape.equipment;
 const armor:DruidEquipmentDisposition=armorId&&declaration?.armorId===armorId&&declaration.armorInstanceId===magicArmor?.instanceId?declaration.armor:'merged';
 const shield:DruidEquipmentDisposition=shieldAvailable&&declaration&&declaration.shieldInstanceId===magicShield?.instanceId?declaration.shield:'merged';
 const wornArmor=armor==='worn'?armorId:null;
 const armorResult=wornArmor?calculateArmorClass({armor:wornArmor,strengthScore:scores.strength,dexterityScore:scores.dexterity}):undefined;
 const warnings:string[]=[];
 if(character.inventory.magicItems.some(item=>item.worn&&item.itemId!=='armor_enhancement'&&item.itemId!=='shield_enhancement'))warnings.push('Otros objetos mágicos naturales no se aplican automáticamente a la forma: el DJ debe confirmar si pueden llevarse y sus efectos se resuelven en mesa.');
 if(declaration&&(declaration.armorInstanceId!==magicArmor?.instanceId||declaration.shieldInstanceId!==magicShield?.instanceId))warnings.push('El equipo mágico ha cambiado o el guardado es anterior: confirma de nuevo qué armadura y escudo llevas.');
 if(armorResult?.stealthDisadvantageFromArmor)warnings.push('La armadura llevada impone desventaja en Sigilo. Declárala al resolver la tirada.');
 if(armorResult?.heavyArmorStrengthRequirementUnmet)warnings.push('La Fuerza de esta forma no cumple el requisito de la armadura pesada: velocidad reducida en 10 pies.');
 if(wornArmor&&(ARMORS[wornArmor].type==='heavy'||ARMORS[wornArmor].type==='medium'&&input.primalOrder!=='warden'))warnings.push('No tienes entrenamiento con esta armadura: desventaja en pruebas, salvaciones y ataques de Fuerza o Destreza y no puedes lanzar conjuros. Resuelve estas restricciones en mesa.');
 const armorBase=armorResult?armorResult.base+(magicArmor?.enhancement??0):beast.armorClass;
 const armorClass=Math.max(beast.armorClass,armorBase)+(shield==='worn'?2+(magicShield?.enhancement??0):0)+cover;
 const equipment:DruidFormEquipment={armorId,armorName:armorId?INVENTORY_NAMES[armorId]+(magicArmor?' +'+magicArmor.enhancement:''):'Sin armadura equipada',shieldAvailable,armor,shield,armorClass,warnings};
 const passivePerception=10+skillBonuses.perception;
 const senses=/percepci[oó]n pasiva\s*\d+/i.test(beast.senses)?beast.senses.replace(/percepci[oó]n pasiva\s*\d+/i,`Percepción pasiva ${passivePerception}`):`${beast.senses}${beast.senses?'; ':''}Percepción pasiva ${passivePerception}`;
 return {equipment,initiative:character.initiative-character.abilityModifiers.dexterity+mods.dexterity,skillBonuses,savingThrows,passivePerception,
  sheet:{...beast,id:`active:${id}`,name:`${beast.name} · forma activa`,creatureType:'Humanoide (forma de bestia)',
   abilities:scores,proficiencyBonus:character.proficiencyBonus,hitPoints:state.hitPointsCurrent,hitPointsMaximum:character.maximumHitPoints,
   armorClass,savingThrows:ABILITIES.map(a=>`${SHORT[a]} ${signed(savingThrows[a])}`).join(', '),
   skills:SKILLS.map(skill=>`${SKILL_NAMES[skill]} ${signed(skillBonuses[skill])}`).join(', '),senses,
   languages:'Conservas tus idiomas y la capacidad de hablar.',
   equipment:`Armadura: ${equipment.armorName} · ${armor==='worn'?'llevada':armor==='dropped'?'en el suelo':'fusionada/no aplicada'}. Escudo: ${!shieldAvailable?'no equipado':shield==='worn'?'llevado':shield==='dropped'?'en el suelo':'fusionado/no aplicado'}. Otros objetos, armas, magia y recuperación del equipo caído se resuelven en mesa.`,
   notes:'Los ataques conservan los modificadores de la bestia. Rasgos, dotes y protecciones del personaje siguen aplicándose cuando proceda; consulta Principal y Rasgos. No se modifican las plantillas.'}};
}
