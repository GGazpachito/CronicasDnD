/** Paso 121. Proyección de Forma salvaje, SRD 5.2.1, p. 43.
 * El catálogo sigue siendo inmutable. El estado de vida es el del personaje.
 */
import {ABILITIES,abilityModifiers,type Ability} from './abilities';
import {SKILLS,SKILL_ABILITIES,SKILL_NAMES,type Skill} from './proficiencies';
import {findBestiaryCreature} from './bestiary';
import type {CompanionSheet} from './companions';
import {calculateDruid,druidSanctuaryCoverBonus,type DruidState,type GuidedDruidInput} from './druid';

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
export type DruidEffectiveForm=Readonly<{sheet:CompanionSheet;initiative:number;skillBonuses:Readonly<Record<Skill,number>>;savingThrows:Readonly<Record<Ability,number>>;passivePerception:number}>;
export function projectDruidActiveForm(input:GuidedDruidInput,state:DruidState):DruidEffectiveForm|undefined{
 const id=state.wildShape.activeShapeId;
 if(input.level<2||!id||!input.knownForms?.includes(id))return undefined;
 const beast=findBestiaryCreature(id)?.sheet;
 if(!beast||beast.creatureType!=='Bestia')return undefined;
 const character=calculateDruid(input);
 const scores={...beast.abilities,intelligence:character.abilityScores.intelligence,wisdom:character.abilityScores.wisdom,charisma:character.abilityScores.charisma};
 const mods=abilityModifiers(scores),animalMods=abilityModifiers(beast.abilities);
 const skills=printedBonuses(beast.skills),saves=printedBonuses(beast.savingThrows);
 const skillBonuses={} as Record<Skill,number>;
 const savingThrows={} as Record<Ability,number>;
 for(const skill of SKILLS){
  const ability=SKILL_ABILITIES[skill];
  const own=character.skillBonuses[skill]-character.abilityModifiers[ability]+mods[ability];
  const animal=skills.get(SKILL_NAMES[skill]);
  // El bloque textual aporta una competencia o pericia propia de la bestia.
  // Conservar el mayor valor, no sumar dos competencias del mismo tipo.
  skillBonuses[skill]=animal===undefined?own:Math.max(own,animal,mods[ability]+Math.max(0,animal-animalMods[ability]));
 }
 const cover=druidSanctuaryCoverBonus(input,state);
 for(const ability of ABILITIES){
  const own=character.savingThrowBonuses[ability]-character.abilityModifiers[ability]+mods[ability];
  const animal=saves.get(SHORT[ability]);
  const trainedAnimal=animal!==undefined&&animal>animalMods[ability];
  savingThrows[ability]=(trainedAnimal?Math.max(own,animal,mods[ability]+animal-animalMods[ability]):own)+(ability==='dexterity'?cover:0);
 }
 const passivePerception=10+skillBonuses.perception;
 const senses=/percepci[oó]n pasiva\s*\d+/i.test(beast.senses)?beast.senses.replace(/percepci[oó]n pasiva\s*\d+/i,`Percepción pasiva ${passivePerception}`):`${beast.senses}${beast.senses?'; ':''}Percepción pasiva ${passivePerception}`;
 return {initiative:character.initiative-character.abilityModifiers.dexterity+mods.dexterity,skillBonuses,savingThrows,passivePerception,
  sheet:{...beast,id:`active:${id}`,name:`${beast.name} · forma activa`,creatureType:'Humanoide (forma de bestia)',
   abilities:scores,proficiencyBonus:character.proficiencyBonus,hitPoints:state.hitPointsCurrent,hitPointsMaximum:character.maximumHitPoints,
   armorClass:beast.armorClass+cover,savingThrows:ABILITIES.map(a=>`${SHORT[a]} ${signed(savingThrows[a])}`).join(', '),
   skills:SKILLS.map(skill=>`${SKILL_NAMES[skill]} ${signed(skillBonuses[skill])}`).join(', '),senses,
   languages:'Conservas tus idiomas y la capacidad de hablar.',
   equipment:'El equipo llevado, caído o fusionado se adjudica en mesa. La CA mostrada es la del animal más cobertura confirmada.',
   notes:'Los ataques conservan los modificadores de la bestia. Rasgos, dotes y protecciones del personaje siguen aplicándose cuando proceda; consulta Principal y Rasgos. No se modifican las plantillas.'}};
}
