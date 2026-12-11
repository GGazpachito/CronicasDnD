/** Adaptador de origen independiente de clase. Reutiliza el catálogo existente;
 * no crea un Guerrero ficticio para obtener sus características. Paso 126. */
import {ABILITIES,proficiencyBonus,type Ability,type AbilityScores} from './abilities';
import {validateGeneratedAbilities,type AbilityGenerationMethod} from './ability-generation';
import {BACKGROUNDS,SPECIES_NAMES,type BackgroundId,type SpeciesId,type ElfLineage,type GuidedFighterInput} from './guided';
import {SKILLS,type Skill} from './proficiencies';
import {ORIGIN_FEATS,TOOL_NAMES,validateHumanOriginFeat,type OriginFeatId,type HumanFeatDetails,type ToolId} from './origin-feats';
import {validateMagicInitiate,grantsFromMagicInitiate,elfLineageSpells,type MagicInitiateSelection,type SpellAbility,type SpellGrant} from './origin-magic';
import {validateBackgroundEquipment,type BackgroundEquipmentChoice} from './background-equipment';
export type CharacterOriginSelection=Readonly<{
 background:BackgroundId;species:SpeciesId;assignedAbilities:AbilityScores;abilityGenerationMethod?:AbilityGenerationMethod;
 increaseMode:'two_plus_one'|'three_ones';plusTwoAbility:Ability;plusOneAbility:Ability;
 backgroundEquipment:BackgroundEquipmentChoice;backgroundMagicInitiate?:MagicInitiateSelection;
 humanSkill?:Skill;humanFeat?:OriginFeatId;humanFeatDetails?:HumanFeatDetails;humanSize?:'small'|'medium';
 elfLineage?:ElfLineage;elfSenseSkill?:'insight'|'perception'|'survival';elfSpellAbility?:SpellAbility;
}>;
export function calculateCharacterOrigin(input:CharacterOriginSelection,level:GuidedFighterInput['level'],classSkills:readonly Skill[],classTools:readonly ToolId[]){
 const bg=BACKGROUNDS[input.background];
 if(!Object.hasOwn(BACKGROUNDS,input.background)||!Object.hasOwn(SPECIES_NAMES,input.species))throw new RangeError('Origen desconocido');
 const base=validateGeneratedAbilities(input.assignedAbilities,input.abilityGenerationMethod??'standard_array');
 const scores={...base};const allowed=bg.abilities as readonly Ability[];
 if(input.increaseMode==='three_ones')for(const a of allowed)scores[a]+=1;
 else if(input.increaseMode==='two_plus_one'&&allowed.includes(input.plusTwoAbility)&&allowed.includes(input.plusOneAbility)&&input.plusTwoAbility!==input.plusOneAbility){scores[input.plusTwoAbility]+=2;scores[input.plusOneAbility]+=1;}
 else throw new RangeError('Elige dos características distintas del trasfondo o +1 a las tres');
 if(ABILITIES.some(a=>scores[a]>20))throw new RangeError('Las características de origen no pueden superar 20');
 const equipment=validateBackgroundEquipment(input.background,input.backgroundEquipment);
 const skills=new Set<Skill>(bg.skills);const tools=new Set<ToolId>();const warnings:string[]=[];const spells:SpellGrant[]=[];
 const addSkill=(s:Skill)=>{if(!SKILLS.includes(s))throw new RangeError('Habilidad desconocida');if(skills.has(s))warnings.push('Competencia repetida: '+s+'. No se suma dos veces. Elige otra si tu mesa sigue la recomendación SRD.');skills.add(s);};
 const addTool=(t:ToolId)=>{if(!Object.hasOwn(TOOL_NAMES,t))throw new RangeError('Herramienta desconocida');if(tools.has(t))warnings.push('Competencia de herramienta repetida: '+TOOL_NAMES[t]+'. No se suma dos veces.');tools.add(t);};
 addTool(input.background==='soldier'?equipment.gamingSet!:input.background==='criminal'?'thieves_tools':'calligraphers_supplies');
 for(const skill of classSkills)addSkill(skill);for(const tool of classTools)addTool(tool);
 let size:'small'|'medium'='medium',speedFeet=30,bonusHitPointsPerLevel=0,alert=bg.feat==='alert';
 let backgroundList:'cleric'|'wizard'|undefined;
 if(bg.feat==='magic_initiate_cleric'||bg.feat==='magic_initiate_wizard'){
  backgroundList=bg.feat==='magic_initiate_cleric'?'cleric':'wizard';
  spells.push(...grantsFromMagicInitiate(validateMagicInitiate(input.backgroundMagicInitiate,backgroundList),'background'));
 }
 if(input.species==='human'){
  if(input.humanSize!=='small'&&input.humanSize!=='medium')throw new RangeError('El Humano debe elegir tamaño');size=input.humanSize;
  if(!input.humanSkill)throw new RangeError('Elige una habilidad humana');addSkill(input.humanSkill);
  const feat=validateHumanOriginFeat(input.humanFeat,input.humanFeatDetails,level);
  if(feat.feat===bg.feat)warnings.push('Dote de origen repetida: el SRD recomienda una dote distinta. No se duplica su bonificador.');
  alert=alert||feat.feat==='alert';
  if(feat.magicInitiate){if(feat.magicInitiate.list===backgroundList)warnings.push('Iniciado en la Magia repetido con la misma lista: excepción de mesa.');spells.push(...grantsFromMagicInitiate(feat.magicInitiate,'human_feat'));}
  for(const s of feat.skillProficiencies)addSkill(s);for(const t of feat.toolProficiencies)addTool(t);
 }else if(input.species==='dwarf')bonusHitPointsPerLevel=1;
 else if(input.species==='halfling')size='small';
 else if(input.species==='elf'){
  if(!input.elfLineage||!['drow','high_elf','wood_elf'].includes(input.elfLineage))throw new RangeError('Elige linaje élfico');
  if(!input.elfSenseSkill||!['insight','perception','survival'].includes(input.elfSenseSkill))throw new RangeError('Elige Sentidos agudos');addSkill(input.elfSenseSkill);
  if(!input.elfSpellAbility||!['intelligence','wisdom','charisma'].includes(input.elfSpellAbility))throw new RangeError('Elige característica mágica élfica');
  if(input.elfLineage==='wood_elf')speedFeet=35;
  spells.push(...elfLineageSpells(input.elfLineage,level,input.elfSpellAbility));
 }
 return {scores,skills,tools,size,speedFeet,bonusHitPointsPerLevel,initiativeBonus:alert?proficiencyBonus(level):0,
  spells,warnings,backgroundFeat:bg.feat,humanFeat:input.species==='human'&&input.humanFeat?ORIGIN_FEATS[input.humanFeat]:undefined};
}
