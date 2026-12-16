/** Paso 150. Paladín de niveles 1–18. Selección, proyección y estado de partida separados. */
import {ABILITIES,abilityModifiers,type Ability} from './abilities';
import {SKILLS,calculateSkillBonuses,calculateSavingThrows,type Skill} from './proficiencies';
import {calculateCharacterOrigin,type CharacterOriginSelection} from './character-origin';
import {paladinInventory,type PaladinInventoryInput} from './paladin-inventory';
import {PALADIN_IMPLEMENTED_MAX_LEVEL,PALADIN_SUBCLASS,paladinAlwaysPreparedIds,paladinProgression} from './paladin-progression';
import {validateCharacterProfile,type CharacterProfile} from './character-profile';
import {validateCompanionSheets,type CompanionSheet} from './companions';
import {equippedArmor,hasEquippedShield} from './inventory';
import {ARMORS,calculateArmorClass} from './defense';
import {MASTERY_EXPLANATIONS} from './rules-explanations';
import {collectMagicWardBonuses} from './magic-wards';
import {collectDamageDefenses} from './damage-defenses';
import {basicEquippedWeaponProfiles,type SheetAttackProfile} from './basic-weapon-profile';
import {WEAPONS,type WeaponId} from './martial';
import {WEAPON_STATS} from './attacks';
import {validateLevelHitPointRolls} from './level-hit-points';
import {PALADIN_FIGHTING_STYLES,validatePaladinStyle,type PaladinFightingStyle} from './paladin-styles';
import {PALADIN_LEVEL_ONE_IDS} from './paladin-spells';
import {paladinAvailableSpellIds} from './paladin-second-level-spells';
import {validatePaladinSteed,type PaladinSteed} from './paladin-steed';
import type {D20Mode} from './d20';
import type {IncomingDamageType} from './incoming';
import type {RuleAdvisory} from './rule-advisories';
import type {TraitCollection,CharacterTrait} from './traits';
import {BACKGROUNDS,SPECIES_NAMES} from './guided';
import {TOOL_NAMES,validateHumanOriginFeat} from './origin-feats';
import {grantsFromMagicInitiate} from './origin-magic';
import {applyFighterAbilityImprovement,type FighterAbilityImprovement} from './progression';
import {ALTERNATIVE_FEATS,ALTERNATIVE_FEAT_DESCRIPTIONS,featFightingStyles} from './feats';
export const PALADIN_SKILL_OPTIONS=['athletics','insight','intimidation','medicine','persuasion','religion'] as const satisfies readonly Skill[];
export type GuidedPaladinInput=CharacterOriginSelection & PaladinInventoryInput & Readonly<{
 classId:'paladin';level:1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18;level16PreparedIds?:readonly string[];level16BlessedCantripIds?:readonly string[];level17PreparedIds?:readonly string[];level17BlessedCantripIds?:readonly string[];level14PreparedIds?:readonly string[];level14BlessedCantripIds?:readonly string[];level15PreparedIds?:readonly string[];level15BlessedCantripIds?:readonly string[];level16Improvement?:FighterAbilityImprovement;level12PreparedIds?:readonly string[];level12BlessedCantripIds?:readonly string[];level13PreparedIds?:readonly string[];level13BlessedCantripIds?:readonly string[];level10PreparedIds?:readonly string[];level10BlessedCantripIds?:readonly string[];level11PreparedIds?:readonly string[];level11BlessedCantripIds?:readonly string[];level12Improvement?:FighterAbilityImprovement;level8PreparedIds?:readonly string[];level8BlessedCantripIds?:readonly string[];level9PreparedIds?:readonly string[];level9BlessedCantripIds?:readonly string[];level6PreparedIds?:readonly string[];level6BlessedCantripIds?:readonly string[];level7PreparedIds?:readonly string[];level7BlessedCantripIds?:readonly string[];level8Improvement?:FighterAbilityImprovement;level5PreparedIds?:readonly string[];level5BlessedCantripIds?:readonly string[];level4PreparedIds?:readonly string[];level4BlessedCantripIds?:readonly string[];level4Improvement?:FighterAbilityImprovement;level3PreparedIds?:readonly string[];level3BlessedCantripIds?:readonly string[];subclass?:typeof PALADIN_SUBCLASS.id;level2PreparedIds?:readonly string[];level2BlessedCantripIds?:readonly string[];fightingStyle?:PaladinFightingStyle;blessedCantripIds?:readonly string[];levelHitPointRolls?:readonly number[];level1PreparedIds?:readonly string[];name:string;paladinSkills:readonly Skill[];weaponMasteries:readonly WeaponId[];preparedIds:readonly string[];profile?:CharacterProfile;companions?:readonly CompanionSheet[];
}>;
export type PaladinDeathMarks=Readonly<{successes:readonly [boolean,boolean,boolean];failures:readonly [boolean,boolean,boolean]}>;
export type PaladinState=Readonly<{hitPointsCurrent:number;temporaryHitPoints:number;layOnHandsRemaining:number;spellSlotsRemaining:number;spellSlotsLevelTwoRemaining?:number;spellSlotsLevelThreeRemaining?:number;spellSlotsLevelFourRemaining?:number;spellSlotsLevelFiveRemaining?:number;freeSteedUsed?:boolean;steed?:PaladinSteed;auraIncapacitated?:boolean;smiteProtectionActive?:boolean;freeSmiteUsed?:boolean;channelDivinityRemaining?:number;heroicInspiration:boolean;manualDeathMarks?:PaladinDeathMarks}>;
export type PaladinSnapshot=Readonly<{schemaVersion:7;ruleset:'dnd-2024';input:GuidedPaladinInput;paladinState:PaladinState}>;
const DAMAGE_NAMES:Record<IncomingDamageType,string>={acid:'Ácido',bludgeoning:'Contundente',cold:'Frío',fire:'Fuego',force:'Fuerza',lightning:'Relámpago',necrotic:'Necrótico',piercing:'Perforante',poison:'Veneno',psychic:'Psíquico',radiant:'Radiante',slashing:'Cortante',thunder:'Trueno'};
const advisory=(id:string,summary:string,explanation:string):RuleAdvisory=>({id:'paladin:'+id,summary,explanation,source:'SRD 5.2.1'});
export function defaultPaladinInput():GuidedPaladinInput{return {classId:'paladin',level:1,name:'',background:'soldier',species:'human',assignedAbilities:{strength:15,dexterity:10,constitution:13,intelligence:8,wisdom:12,charisma:14},abilityGenerationMethod:'standard_array',increaseMode:'two_plus_one',plusTwoAbility:'strength',plusOneAbility:'constitution',paladinSkills:['insight','persuasion'],weaponMasteries:['longsword','javelin'],preparedIds:['heroism','searing_smite'],equipmentChoice:'equipment',backgroundEquipment:{startingPackage:'a',gamingSet:'dice_set'},humanSize:'medium',humanSkill:'perception',humanFeat:'alert'};}
/** Sin contexto de sesión, la proyección muestra el potencial del aura; en la hoja se pasa el estado real. */
export type PaladinAuraContext=Pick<PaladinState,'hitPointsCurrent'|'auraIncapacitated'|'smiteProtectionActive'>;
export function calculatePaladin(input:GuidedPaladinInput,session?:PaladinAuraContext){
 if(!input||typeof input!=='object'||input.classId!=='paladin'||!Number.isInteger(input.level)||input.level<1||input.level>PALADIN_IMPLEMENTED_MAX_LEVEL)throw new RangeError('Paladín: nivel no implementado');
 if(typeof input.name!=='string'||!input.name.trim()||input.name.length>120)throw new RangeError('Introduce un nombre válido');
 if(!Array.isArray(input.paladinSkills)||input.paladinSkills.length!==2||new Set(input.paladinSkills).size!==2||input.paladinSkills.some(s=>!SKILLS.includes(s)))throw new RangeError('Elige dos habilidades distintas');
 if(!Array.isArray(input.weaponMasteries)||input.weaponMasteries.length!==2||new Set(input.weaponMasteries).size!==2||input.weaponMasteries.some(w=>!Object.hasOwn(WEAPONS,w)))throw new RangeError('Elige dos maestrías de armas distintas');
 if(!Array.isArray(input.preparedIds)||new Set(input.preparedIds).size!==input.preparedIds.length||input.preparedIds.some(id=>!paladinAvailableSpellIds(input.level).includes(id)))throw new RangeError('Conjuros preparados inválidos');
 if(input.level>=2){validatePaladinStyle(input.fightingStyle,input.blessedCantripIds);if(!Array.isArray(input.levelHitPointRolls))throw new RangeError('Falta el historial de dados de golpe');validateLevelHitPointRolls(input.level,input.levelHitPointRolls,10);if(!Array.isArray(input.level1PreparedIds)||new Set(input.level1PreparedIds).size!==input.level1PreparedIds.length||input.level1PreparedIds.some(id=>!(PALADIN_LEVEL_ONE_IDS as readonly string[]).includes(id)))throw new RangeError('Historial de conjuros de nivel 1 inválido');if(input.preparedIds.some(id=>paladinAlwaysPreparedIds(input.level).includes(id)))throw new RangeError('Un conjuro siempre preparado no ocupa elección ordinaria');}
 else if(input.fightingStyle!==undefined||input.blessedCantripIds!==undefined||input.levelHitPointRolls!==undefined||input.level1PreparedIds!==undefined)throw new RangeError('Elecciones de nivel 2 no disponibles');
 if(input.level>=3){
  if(input.subclass!==PALADIN_SUBCLASS.id)throw new RangeError('El nivel 3 requiere Juramento de Devoción');
  if(!Array.isArray(input.level2PreparedIds)||new Set(input.level2PreparedIds).size!==input.level2PreparedIds.length||input.level2PreparedIds.some(id=>!(PALADIN_LEVEL_ONE_IDS as readonly string[]).includes(id)||paladinAlwaysPreparedIds(2).includes(id)))throw new RangeError('Historial de conjuros de nivel 2 inválido');
  validatePaladinStyle(input.fightingStyle,input.level2BlessedCantripIds);
  if(input.fightingStyle==='blessed_warrior'&&!(input.level>=4?input.level3BlessedCantripIds:input.blessedCantripIds)?.some(id=>input.level2BlessedCantripIds!.includes(id)))throw new RangeError('Solo puedes sustituir un truco de Guerrero bendecido al subir de nivel');
 }else if(input.subclass!==undefined||input.level2PreparedIds!==undefined||input.level2BlessedCantripIds!==undefined)throw new RangeError('Elecciones de nivel 3 no disponibles');
 if(input.level>=4){
  if(!input.level4Improvement)throw new RangeError('Elige una mejora de característica o dote de nivel 4');
  if(!Array.isArray(input.level3PreparedIds)||new Set(input.level3PreparedIds).size!==input.level3PreparedIds.length||input.level3PreparedIds.some(id=>!(PALADIN_LEVEL_ONE_IDS as readonly string[]).includes(id)||paladinAlwaysPreparedIds(3).includes(id)))throw new RangeError('Historial de conjuros de nivel 3 inválido');
  validatePaladinStyle(input.fightingStyle,input.level3BlessedCantripIds);
  if(input.fightingStyle==='blessed_warrior'&&!(input.level>=5?input.level4BlessedCantripIds:input.blessedCantripIds)?.some(id=>input.level3BlessedCantripIds!.includes(id)))throw new RangeError('Solo puedes sustituir un truco de Guerrero bendecido al subir de nivel');
 }else if(input.level4Improvement!==undefined||input.level3PreparedIds!==undefined||input.level3BlessedCantripIds!==undefined)throw new RangeError('Elecciones de nivel 4 no disponibles');
 if(input.level>=5){
  if(!Array.isArray(input.level4PreparedIds)||new Set(input.level4PreparedIds).size!==input.level4PreparedIds.length||input.level4PreparedIds.some(id=>!paladinAvailableSpellIds(4).includes(id)||paladinAlwaysPreparedIds(4).includes(id)))throw new RangeError('Historial de conjuros de nivel 4 inválido');
  validatePaladinStyle(input.fightingStyle,input.level4BlessedCantripIds);
  if(input.fightingStyle==='blessed_warrior'&&!(input.level>=6?input.level5BlessedCantripIds:input.blessedCantripIds)?.some(id=>input.level4BlessedCantripIds!.includes(id)))throw new RangeError('Solo puedes sustituir un truco de Guerrero bendecido al subir de nivel');
 }else if(input.level4PreparedIds!==undefined||input.level4BlessedCantripIds!==undefined)throw new RangeError('Elecciones de nivel 5 no disponibles');
 if(input.level>=6){
  if(!Array.isArray(input.level5PreparedIds)||new Set(input.level5PreparedIds).size!==input.level5PreparedIds.length||input.level5PreparedIds.some(id=>!paladinAvailableSpellIds(5).includes(id)||paladinAlwaysPreparedIds(5).includes(id)))throw new RangeError('Historial de conjuros de nivel 5 inválido');
  validatePaladinStyle(input.fightingStyle,input.level5BlessedCantripIds);
  if(input.fightingStyle==='blessed_warrior'&&!(input.level>=7?input.level6BlessedCantripIds:input.blessedCantripIds)?.some(id=>input.level5BlessedCantripIds!.includes(id)))throw new RangeError('Solo puedes sustituir un truco de Guerrero bendecido al subir de nivel');
 }else if(input.level5PreparedIds!==undefined||input.level5BlessedCantripIds!==undefined)throw new RangeError('Elecciones de nivel 6 no disponibles');
 if(input.level>=7){
  if(!Array.isArray(input.level6PreparedIds)||new Set(input.level6PreparedIds).size!==input.level6PreparedIds.length||input.level6PreparedIds.some(id=>!paladinAvailableSpellIds(6).includes(id)||paladinAlwaysPreparedIds(6).includes(id)))throw new RangeError('Historial de conjuros de nivel 6 inválido');
  validatePaladinStyle(input.fightingStyle,input.level6BlessedCantripIds);
  if(input.fightingStyle==='blessed_warrior'&&!(input.level>=8?input.level7BlessedCantripIds:input.blessedCantripIds)?.some(id=>input.level6BlessedCantripIds!.includes(id)))throw new RangeError('Solo puedes sustituir un truco de Guerrero bendecido al subir de nivel');
 }else if(input.level6PreparedIds!==undefined||input.level6BlessedCantripIds!==undefined)throw new RangeError('Elecciones de nivel 7 no disponibles');
 if(input.level>=8){
  if(!Array.isArray(input.level7PreparedIds)||new Set(input.level7PreparedIds).size!==input.level7PreparedIds.length||input.level7PreparedIds.some(id=>!paladinAvailableSpellIds(7).includes(id)||paladinAlwaysPreparedIds(7).includes(id)))throw new RangeError('Historial de conjuros de nivel 7 inválido');
  validatePaladinStyle(input.fightingStyle,input.level7BlessedCantripIds);
  if(input.fightingStyle==='blessed_warrior'&&!(input.level>=9?input.level8BlessedCantripIds:input.blessedCantripIds)?.some(id=>input.level7BlessedCantripIds!.includes(id)))throw new RangeError('Solo puedes sustituir un truco de Guerrero bendecido al subir de nivel');
 }else if(input.level7PreparedIds!==undefined||input.level7BlessedCantripIds!==undefined)throw new RangeError('Elecciones de nivel 8 no disponibles');
 const history=[{level:8,ids:input.level8PreparedIds,cantrips:input.level8BlessedCantripIds},{level:9,ids:input.level9PreparedIds,cantrips:input.level9BlessedCantripIds},{level:10,ids:input.level10PreparedIds,cantrips:input.level10BlessedCantripIds},{level:11,ids:input.level11PreparedIds,cantrips:input.level11BlessedCantripIds},{level:12,ids:input.level12PreparedIds,cantrips:input.level12BlessedCantripIds},{level:13,ids:input.level13PreparedIds,cantrips:input.level13BlessedCantripIds},{level:14,ids:input.level14PreparedIds,cantrips:input.level14BlessedCantripIds},{level:15,ids:input.level15PreparedIds,cantrips:input.level15BlessedCantripIds},{level:16,ids:input.level16PreparedIds,cantrips:input.level16BlessedCantripIds},{level:17,ids:input.level17PreparedIds,cantrips:input.level17BlessedCantripIds}];
 for(const [index,{level:previous,ids,cantrips}] of history.entries()){
  if(input.level>previous){
   if(!Array.isArray(ids)||new Set(ids).size!==ids.length||ids.some(id=>!paladinAvailableSpellIds(previous).includes(id)||paladinAlwaysPreparedIds(previous).includes(id)))throw new RangeError(`Historial de conjuros de nivel ${previous} inválido`);
   validatePaladinStyle(input.fightingStyle,cantrips);
   const nextCantrips=input.level>previous+1?history[index+1]?.cantrips:input.blessedCantripIds;
   if(input.fightingStyle==='blessed_warrior'&&!nextCantrips?.some(id=>cantrips!.includes(id)))throw new RangeError('Solo puedes sustituir un truco de Guerrero bendecido al subir de nivel');
  }else if(ids!==undefined||cantrips!==undefined)throw new RangeError('Historial de nivel no disponible');
 }
 if(input.level>=8?!input.level8Improvement:input.level8Improvement!==undefined)throw new RangeError('Elección de dote de nivel 8 inválida o no disponible');
 if(input.level>=12?!input.level12Improvement:input.level12Improvement!==undefined)throw new RangeError('Elección de dote de nivel 12 inválida o no disponible');
 if(input.level>=16?!input.level16Improvement:input.level16Improvement!==undefined)throw new RangeError('Elección de dote de nivel 16 inválida o no disponible');
 if(input.profile!==undefined)validateCharacterProfile(input.profile);
 if(input.companions!==undefined)validateCompanionSheets(input.companions);
 const origin=calculateCharacterOrigin(input,input.level,input.paladinSkills,[]);
 const progression=paladinProgression(input.level);
 const choices=[input.level4Improvement,input.level8Improvement,input.level12Improvement,input.level16Improvement];
 const baseStyles=input.fightingStyle&&input.fightingStyle!=='blessed_warrior'?[input.fightingStyle]:[];
 for(const [index,choice] of choices.entries()){
  if(!choice)continue;
  const level=([4,8,12,16] as const)[index]!;
  const humanFeat=input.species==='human'?input.humanFeat:undefined;
  origin.scores={...applyFighterAbilityImprovement(origin.scores,choice,level,{classId:'paladin',backgroundFeat:origin.backgroundFeat,humanFeat,humanMagicList:humanFeat==='magic_initiate'?input.humanFeatDetails?.magicInitiate?.list:undefined,fightingStyles:baseStyles,otherFeats:choices.slice(0,index)})};
  if(choice.mode==='feat'){
   if(choice.feat==='alert')origin.initiativeBonus=progression.proficiencyBonus;
   if(choice.feat==='skilled'||choice.feat==='magic_initiate'){
    const selected=validateHumanOriginFeat(choice.feat,choice.details,input.level);
    for(const skill of selected.skillProficiencies){if(origin.skills.has(skill))origin.warnings.push('Competencia repetida: '+skill+'. No se suma dos veces.');origin.skills.add(skill);}
    for(const tool of selected.toolProficiencies){if(origin.tools.has(tool))origin.warnings.push('Competencia repetida: '+TOOL_NAMES[tool]+'. No se suma dos veces.');origin.tools.add(tool);}
    if(selected.magicInitiate)origin.spells.push(...grantsFromMagicInitiate(selected.magicInitiate,'level_feat').map(grant=>({...grant,sourceInstance:`nivel ${level}`})));
   }
  }
 }
 const fightingStyles=[...new Set([...baseStyles,...featFightingStyles(choices)])];
 const scores=origin.scores,mods=abilityModifiers(scores),pb=progression.proficiencyBonus;
 const inventory=paladinInventory(input),armor=equippedArmor(inventory),shield=hasEquippedShield(inventory);
 const magicBonuses=collectMagicWardBonuses(inventory.magicItems);
 const magicAC=magicBonuses.reduce((sum,b)=>sum+b.armorClass,0),magicSave=magicBonuses.reduce((sum,b)=>sum+b.savingThrows,0);
 const ac=calculateArmorClass({strengthScore:scores.strength,dexterityScore:armor&&ARMORS[armor].type==='heavy'?10:scores.dexterity,armor,shieldEquipped:shield,shieldTrained:true,additionalBonus:magicAC+(fightingStyles.includes('defense')&&armor?1:0)});
 // El aura propia no se acumula con otra. No se modelan las posiciones ni los efectos de otros personajes.
 const auraAvailable=input.level>=6;
 const auraActive=auraAvailable&&session?.auraIncapacitated!==true&&session?.hitPointsCurrent!==0;
 const auraMaximumBonus=auraAvailable?Math.max(1,mods.charisma):0;
 const auraProtection={available:auraAvailable,active:auraActive,radiusFeet:auraAvailable?(input.level>=18?30:10):0,maximumBonus:auraMaximumBonus,bonus:auraActive?auraMaximumBonus:0};
 const auraCourage={available:input.level>=10,active:input.level>=10&&auraActive};
 const auraDevotion={available:input.level>=7,active:input.level>=7&&auraActive};
 const smiteProtection={available:input.level>=15,pending:input.level>=15&&session?.smiteProtectionActive===true,active:input.level>=15&&session?.smiteProtectionActive===true&&auraActive};
 const coverBonus=smiteProtection.active?2:0;
 const trainedSaves=new Set<Ability>(['wisdom','charisma']);
 const savingThrowBonuses={...calculateSavingThrows(scores,input.level,{savingThrows:[...trainedSaves]})};for(const ability of ABILITIES)savingThrowBonuses[ability]+=magicSave+auraProtection.bonus;
 savingThrowBonuses.dexterity+=coverBonus;
 const skillBonuses=calculateSkillBonuses(scores,input.level,{skills:[...origin.skills]});
 const skillModes=Object.fromEntries(SKILLS.map(skill=>[skill,skill==='stealth'&&ac.stealthDisadvantageFromArmor?'disadvantage':'normal'])) as Record<Skill,D20Mode>;
 const saveModes=Object.fromEntries(ABILITIES.map(a=>[a,'normal'])) as Record<Ability,D20Mode>;
 const warnings:RuleAdvisory[]=origin.warnings.map((w,i)=>advisory('origin:'+i,'Competencia o dote de origen',w));
 if(input.paladinSkills.some(s=>!(PALADIN_SKILL_OPTIONS as readonly Skill[]).includes(s)))warnings.push(advisory('skills','Habilidad fuera de la lista recomendada','El SRD recomienda dos habilidades de la lista de Paladín. Tu elección queda registrada.'));
 if(input.preparedIds.length!==progression.prepared)warnings.push(advisory('prepared','Conjuros preparados',`Referencia SRD: ${progression.prepared}; seleccionados: ${input.preparedIds.length}.`));
 if(ac.heavyArmorStrengthRequirementUnmet)warnings.push(advisory('strength','Requisito de Fuerza de la armadura','Velocidad reducida 10 pies.'));
 const grants=collectDamageDefenses({species:input.species,inventory});
 const damageImmunities=[...new Set(grants.filter(g=>g.kind==='immunity').map(g=>DAMAGE_NAMES[g.damageType]))];
 const damageResistances=[...new Set(grants.filter(g=>g.kind==='resistance').map(g=>DAMAGE_NAMES[g.damageType]))].filter(name=>!damageImmunities.includes(name));
 const maximumHitPoints=Math.max(1,10+mods.constitution)+(input.levelHitPointRolls??[]).reduce((sum,die)=>sum+Math.max(1,die+mods.constitution),0)+origin.bonusHitPointsPerLevel*input.level;
 return {level:input.level,abilityScores:scores,abilityModifiers:mods,proficiencyBonus:pb,skillBonuses,savingThrowBonuses,auraProtection,auraDevotion,auraCourage,smiteProtection,coverBonus,abjureFoesMaximum:input.level>=9?Math.max(1,mods.charisma):0,trainedSkills:origin.skills,trainedSaves,skillModes,saveModes,
  initiative:mods.dexterity+origin.initiativeBonus,initiativeMode:'normal' as D20Mode,armorClass:ac.value+coverBonus,armorDescription:(armor?'Armadura equipada':'10 + DES')+(shield?' · escudo':'')+(magicAC?' · mejoras mágicas':'')+(fightingStyles.includes('defense')&&armor?' · Defensa +1':'')+(coverBonus?' · Cobertura media +2':''),
  maximumHitPoints,hitDice:{total:input.level,die:10 as const},speedFeet:Math.max(0,origin.speedFeet-(ac.heavyArmorStrengthRequirementUnmet?10:0)),size:origin.size,
  inventory,fightingStyle:input.fightingStyle,fightingStyles,level4Improvement:input.level4Improvement,level8Improvement:input.level8Improvement,level12Improvement:input.level12Improvement,level16Improvement:input.level16Improvement,radiantStrikes:input.level>=11,blessedCantripIds:input.blessedCantripIds??[],alwaysPreparedIds:paladinAlwaysPreparedIds(input.level),subclass:input.subclass,channelDivinityMaximum:progression.channelDivinity,weaponMasteries:input.weaponMasteries,layOnHandsMaximum:progression.layOnHandsMaximum,slotMaximum:progression.slots[0],slotLevelTwoMaximum:progression.slots[1],slotLevelThreeMaximum:progression.slots[2],slotLevelFourMaximum:progression.slots[3],slotLevelFiveMaximum:progression.slots[4],restoringTouch:input.level>=14,attacksPerAction:input.level>=5?2:1,preparedMaximum:progression.prepared,spellAttackBonus:pb+mods.charisma,spellSaveDC:8+pb+mods.charisma,features:progression.features,origin,spells:origin.spells,damageImmunities,damageResistances,conditionImmunities:[...(auraDevotion.active?['Hechizado']:[]),...(auraCourage.active?['Asustado']:[])],advisories:warnings,armorWorn:!!armor};
}
export type CalculatedPaladin=ReturnType<typeof calculatePaladin>;
/** Maestrías pasivas identificadas por arma; no adjudican efectos sobre objetivos. */
export function paladinAttackProfiles(sheet:CalculatedPaladin):readonly SheetAttackProfile[]{
 const m=sheet.abilityModifiers.strength;
 return [{selectionId:'paladin:unarmed',weaponId:'unarmed',name:'Golpe sin armas',ability:'strength',trained:true,attackBonus:m+sheet.proficiencyBonus,damageBonus:m,damageDice:null,fixedDamage:1,magicEnhancement:0,notes:[`Agarre o empujón: CD ${8+sheet.proficiencyBonus+m}.`,...(sheet.radiantStrikes?['Golpes radiantes: +1d8 radiante al impactar.']:[])]},...basicEquippedWeaponProfiles(sheet.inventory,sheet.abilityScores,sheet.proficiencyBonus,true).map(p=>{const ability=p.weaponId==='dart'&&sheet.abilityModifiers.strength>sheet.abilityModifiers.dexterity?'strength':p.ability;const bonus=sheet.abilityModifiers[ability];return {...p,ability,attackBonus:bonus+sheet.proficiencyBonus+p.magicEnhancement+(sheet.fightingStyles.includes('archery')&&WEAPON_STATS[p.weaponId].kind==='ranged'?2:0),damageBonus:bonus+p.magicEnhancement,notes:[...p.notes,...(sheet.radiantStrikes&&WEAPON_STATS[p.weaponId].kind==='melee'?['Golpes radiantes: +1d8 radiante al impactar.']:[]),...(sheet.weaponMasteries.includes(p.weaponId)?[`Maestría: ${WEAPONS[p.weaponId].mastery}${WEAPONS[p.weaponId].mastery==='Topple'?` · CD ${8+sheet.proficiencyBonus+bonus}`:''}`]:[])]};})];
}
const INPUT_KEYS=['classId','level','name','background','species','assignedAbilities','abilityGenerationMethod','increaseMode','plusTwoAbility','plusOneAbility','paladinSkills','weaponMasteries','preparedIds','equipmentChoice','backgroundEquipment','inventoryActions','backgroundMagicInitiate','humanSkill','humanFeat','humanFeatDetails','humanSize','elfLineage','elfSenseSkill','elfSpellAbility','profile','companions','fightingStyle','blessedCantripIds','levelHitPointRolls','level1PreparedIds','subclass','level2PreparedIds','level2BlessedCantripIds','level4Improvement','level3PreparedIds','level3BlessedCantripIds','level4PreparedIds','level4BlessedCantripIds','level5PreparedIds','level5BlessedCantripIds','level6PreparedIds','level6BlessedCantripIds','level7PreparedIds','level7BlessedCantripIds','level8Improvement','level8PreparedIds','level8BlessedCantripIds','level9PreparedIds','level9BlessedCantripIds','level10PreparedIds','level10BlessedCantripIds','level11PreparedIds','level11BlessedCantripIds','level12Improvement','level12PreparedIds','level12BlessedCantripIds','level13PreparedIds','level13BlessedCantripIds','level14PreparedIds','level14BlessedCantripIds','level15PreparedIds','level15BlessedCantripIds','level16Improvement','level16PreparedIds','level16BlessedCantripIds','level17PreparedIds','level17BlessedCantripIds'];
function record(raw:unknown,label:string):Record<string,unknown>{if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new RangeError(label+' inválido');return raw as Record<string,unknown>;}
function onlyKeys(raw:Record<string,unknown>,keys:readonly string[],label:string){if(Object.keys(raw).some(k=>!keys.includes(k)))throw new RangeError(label+' contiene campos desconocidos');}
function integer(n:unknown,min:number,max:number,label:string):number{if(typeof n!=='number'||!Number.isSafeInteger(n)||n<min||n>max)throw new RangeError(label+' inválido');return n;}
export function initialPaladinState(input:GuidedPaladinInput):PaladinState{return {hitPointsCurrent:calculatePaladin(input).maximumHitPoints,temporaryHitPoints:0,layOnHandsRemaining:calculatePaladin(input).layOnHandsMaximum,spellSlotsRemaining:calculatePaladin(input).slotMaximum,...(input.level>=5?{spellSlotsLevelTwoRemaining:calculatePaladin(input).slotLevelTwoMaximum,freeSteedUsed:false}:{}),...(input.level>=9?{spellSlotsLevelThreeRemaining:calculatePaladin(input).slotLevelThreeMaximum}:{}),...(input.level>=13?{spellSlotsLevelFourRemaining:calculatePaladin(input).slotLevelFourMaximum}:{}),...(input.level>=17?{spellSlotsLevelFiveRemaining:calculatePaladin(input).slotLevelFiveMaximum}:{}),...(input.level>=6?{auraIncapacitated:false}:{}),...(input.level>=15?{smiteProtectionActive:false}:{}),...(input.level>=2?{freeSmiteUsed:false}:{}),...(input.level>=3?{channelDivinityRemaining:calculatePaladin(input).channelDivinityMaximum}:{}),heroicInspiration:input.species==='human'};}
export function validatePaladinState(input:GuidedPaladinInput,raw:unknown):PaladinState{
 const s=record(raw,'Estado del Paladín'),sheet=calculatePaladin(input);
 onlyKeys(s,['hitPointsCurrent','temporaryHitPoints','layOnHandsRemaining','spellSlotsRemaining','heroicInspiration','manualDeathMarks','freeSmiteUsed','channelDivinityRemaining','spellSlotsLevelTwoRemaining','spellSlotsLevelThreeRemaining','spellSlotsLevelFourRemaining','spellSlotsLevelFiveRemaining','freeSteedUsed','steed','auraIncapacitated','smiteProtectionActive'],'Estado del Paladín');
 integer(s.hitPointsCurrent,0,sheet.maximumHitPoints,'PG actuales');integer(s.temporaryHitPoints,0,9999,'PG temporales');integer(s.layOnHandsRemaining,0,sheet.layOnHandsMaximum,'Imposición de manos');integer(s.spellSlotsRemaining,0,sheet.slotMaximum,'Espacios de conjuro');
 if(input.level>=5){integer(s.spellSlotsLevelTwoRemaining,0,sheet.slotLevelTwoMaximum,'Espacios de nivel 2');if(typeof s.freeSteedUsed!=='boolean')throw new RangeError('Uso gratuito de Encontrar corcel inválido');if(s.steed!==undefined){const steed=validatePaladinSteed(s.steed);if((steed.spellLevel??2)> (input.level>=17?5:input.level>=13?4:input.level>=9?3:2))throw new RangeError('Nivel de corcel no disponible');}}
 else if(s.spellSlotsLevelTwoRemaining!==undefined||s.freeSteedUsed!==undefined||s.steed!==undefined)throw new RangeError('Recursos de nivel 5 no disponibles');
 if(input.level>=17)integer(s.spellSlotsLevelFiveRemaining,0,sheet.slotLevelFiveMaximum,'Espacios de nivel 5');else if(s.spellSlotsLevelFiveRemaining!==undefined)throw new RangeError('Espacios de nivel 5 no disponibles');
 if(input.level>=13)integer(s.spellSlotsLevelFourRemaining,0,sheet.slotLevelFourMaximum,'Espacios de nivel 4');else if(s.spellSlotsLevelFourRemaining!==undefined)throw new RangeError('Espacios de nivel 4 no disponibles');
 if(input.level>=9)integer(s.spellSlotsLevelThreeRemaining,0,sheet.slotLevelThreeMaximum,'Espacios de nivel 3');else if(s.spellSlotsLevelThreeRemaining!==undefined)throw new RangeError('Espacios de nivel 3 no disponibles');
 if(input.level>=6?typeof s.auraIncapacitated!=='boolean':s.auraIncapacitated!==undefined)throw new RangeError('Estado de Aura de protección inválido');
 if(input.level>=15?typeof s.smiteProtectionActive!=='boolean':s.smiteProtectionActive!==undefined)throw new RangeError('Estado de Castigo de protección inválido');
 if(input.level>=2?typeof s.freeSmiteUsed!=='boolean':s.freeSmiteUsed!==undefined)throw new RangeError('Uso gratuito de Castigo divino inválido');
 if(input.level>=3)integer(s.channelDivinityRemaining,0,sheet.channelDivinityMaximum,'Canalizar divinidad');else if(s.channelDivinityRemaining!==undefined)throw new RangeError('Canalizar divinidad no disponible');
 if(typeof s.heroicInspiration!=='boolean')throw new RangeError('Inspiración heroica inválida');
 if(s.manualDeathMarks!==undefined){const marks=record(s.manualDeathMarks,'Salvaciones de muerte');onlyKeys(marks,['successes','failures'],'Salvaciones de muerte');for(const key of ['successes','failures'])if(!Array.isArray(marks[key])||(marks[key] as unknown[]).length!==3||(marks[key] as unknown[]).some(v=>typeof v!=='boolean'))throw new RangeError('Salvaciones de muerte inválidas');}
 return s as unknown as PaladinState;
}
export function validatePaladinSnapshot(raw:unknown):PaladinSnapshot{
 const s=record(raw,'Guardado');onlyKeys(s,['schemaVersion','ruleset','input','paladinState'],'Guardado');
 if(s.schemaVersion!==7||s.ruleset!=='dnd-2024')throw new RangeError('Esquema de Paladín no válido');
 const input=record(s.input,'Elecciones');onlyKeys(input,INPUT_KEYS,'Elecciones del Paladín');
 validatePaladinState(input as unknown as GuidedPaladinInput,s.paladinState);
 return JSON.parse(JSON.stringify(s)) as PaladinSnapshot;
}
export function makePaladinSnapshot(input:GuidedPaladinInput,state:PaladinState):PaladinSnapshot{return validatePaladinSnapshot({schemaVersion:7,ruleset:'dnd-2024',input,paladinState:state});}
export function adjustPaladinHealth(input:GuidedPaladinInput,state:PaladinState,delta:number,temporary=false):PaladinState{
 const sheet=calculatePaladin(input);integer(delta,-100000,100000,'Variación de PG');validatePaladinState(input,state);
 if(temporary)return {...state,temporaryHitPoints:Math.max(0,Math.min(9999,state.temporaryHitPoints+delta))};
 if(delta>=0)return {...state,hitPointsCurrent:Math.min(sheet.maximumHitPoints,state.hitPointsCurrent+delta)};
 const absorbed=Math.min(-delta,state.temporaryHitPoints);
 return {...state,temporaryHitPoints:state.temporaryHitPoints-absorbed,hitPointsCurrent:Math.max(0,state.hitPointsCurrent+delta+absorbed)};
}
/** Gastar en otro objetivo no altera los PG del Paladín. Curación propia limitada a los PG perdidos. */
export function spendPaladinLayOnHands(input:GuidedPaladinInput,state:PaladinState,amount:number,target:'self'|'other'|'poison'):PaladinState{
 validatePaladinState(input,state);integer(amount,1,state.layOnHandsRemaining,'Puntos de Imposición de manos');
 if(!['self','other','poison'].includes(target))throw new RangeError('Objetivo inválido');
 if(target==='poison'&&amount!==5)throw new RangeError('Eliminar Envenenado cuesta 5 puntos');
 if(target==='self'&&amount>calculatePaladin(input).maximumHitPoints-state.hitPointsCurrent)throw new RangeError('La curación propia supera los PG perdidos');
 return {...state,layOnHandsRemaining:state.layOnHandsRemaining-amount,hitPointsCurrent:state.hitPointsCurrent+(target==='self'?amount:0)};
}
export function adjustPaladinLayOnHands(input:GuidedPaladinInput,state:PaladinState,delta:number):PaladinState{validatePaladinState(input,state);integer(delta,-5,5,'Ajuste de curación');return {...state,layOnHandsRemaining:integer(state.layOnHandsRemaining+delta,0,calculatePaladin(input).layOnHandsMaximum,'Imposición de manos')};}
export function adjustPaladinSlot(input:GuidedPaladinInput,state:PaladinState,delta:-1|1,slotLevel:1|2|3|4|5=1):PaladinState{validatePaladinState(input,state);if(delta!==-1&&delta!==1)throw new RangeError('Ajuste de espacio inválido');const sheet=calculatePaladin(input);if(slotLevel===5){if(input.level<17)throw new RangeError('Espacios de nivel 5 no disponibles');return {...state,spellSlotsLevelFiveRemaining:integer(state.spellSlotsLevelFiveRemaining!+delta,0,sheet.slotLevelFiveMaximum,'Espacios de nivel 5')};}if(slotLevel===4){if(input.level<13)throw new RangeError('Espacios de nivel 4 no disponibles');return {...state,spellSlotsLevelFourRemaining:integer(state.spellSlotsLevelFourRemaining!+delta,0,sheet.slotLevelFourMaximum,'Espacios de nivel 4')};}if(slotLevel===3){if(input.level<9)throw new RangeError('Espacios de nivel 3 no disponibles');return {...state,spellSlotsLevelThreeRemaining:integer(state.spellSlotsLevelThreeRemaining!+delta,0,sheet.slotLevelThreeMaximum,'Espacios de nivel 3')};}if(slotLevel===2){if(input.level<5)throw new RangeError('Espacios de nivel 2 no disponibles');return {...state,spellSlotsLevelTwoRemaining:integer(state.spellSlotsLevelTwoRemaining!+delta,0,sheet.slotLevelTwoMaximum,'Espacios de nivel 2')};}if(slotLevel!==1)throw new RangeError('Nivel de espacio inválido');return {...state,spellSlotsRemaining:integer(state.spellSlotsRemaining+delta,0,sheet.slotMaximum,'Espacios de conjuro')};}
export function shortRestPaladin(input:GuidedPaladinInput,state:PaladinState):PaladinState{validatePaladinState(input,state);return {...state,...(input.level>=15?{smiteProtectionActive:false}:{}),...(input.level>=3?{channelDivinityRemaining:Math.min(calculatePaladin(input).channelDivinityMaximum,state.channelDivinityRemaining!+1)}:{})};}
export function longRestPaladin(input:GuidedPaladinInput,state:PaladinState):PaladinState{validatePaladinState(input,state);const {manualDeathMarks,...rest}=state;void manualDeathMarks;return {...rest,...(input.level>=15?{smiteProtectionActive:false}:{}),...(state.steed?{steed:{...state.steed,bonusUsed:false}}:{}),hitPointsCurrent:calculatePaladin(input).maximumHitPoints,temporaryHitPoints:0,layOnHandsRemaining:calculatePaladin(input).layOnHandsMaximum,spellSlotsRemaining:calculatePaladin(input).slotMaximum,...(input.level>=5?{spellSlotsLevelTwoRemaining:calculatePaladin(input).slotLevelTwoMaximum,freeSteedUsed:false}:{}),...(input.level>=9?{spellSlotsLevelThreeRemaining:calculatePaladin(input).slotLevelThreeMaximum}:{}),...(input.level>=13?{spellSlotsLevelFourRemaining:calculatePaladin(input).slotLevelFourMaximum}:{}),...(input.level>=17?{spellSlotsLevelFiveRemaining:calculatePaladin(input).slotLevelFiveMaximum}:{}),...(input.level>=2?{freeSmiteUsed:false}:{}),...(input.level>=3?{channelDivinityRemaining:calculatePaladin(input).channelDivinityMaximum}:{}),heroicInspiration:input.species==='human'||state.heroicInspiration};}
export function reconcilePaladinEditedState(before:GuidedPaladinInput,after:GuidedPaladinInput,state:PaladinState):PaladinState{validatePaladinState(before,state);const old=calculatePaladin(before),next=calculatePaladin(after);const result={...state,hitPointsCurrent:state.hitPointsCurrent===0?0:Math.max(0,next.maximumHitPoints-(old.maximumHitPoints-state.hitPointsCurrent))};return validatePaladinState(after,result);}
export function paladinTraits(input:GuidedPaladinInput,sheet:CalculatedPaladin):TraitCollection{
 const trait=(id:string,title:string,summary:string,details:readonly string[],automation:CharacterTrait['automation']='manual',group:CharacterTrait['group']='class',source='Paladín'):CharacterTrait=>({id,title,summary,details,automation,group,source,...(group==='class'?{level:1}:{})});
 const traits:CharacterTrait[]=[trait('paladin:lay_on_hands','Imposición de manos',`Reserva de ${sheet.layOnHandsMaximum} PG de curación; acción adicional, alcance de toque.`,['Recupera todos los puntos al finalizar un descanso largo.','Gasta 5 puntos para eliminar Envenenado sin curar PG.'],'partial'),trait('paladin:spellcasting','Lanzamiento de conjuros',`Carisma; ${sheet.preparedMaximum} preparados ordinarios y ${sheet.slotMaximum} espacios de nivel 1${sheet.slotLevelTwoMaximum?` y ${sheet.slotLevelTwoMaximum} de nivel 2`:''}${sheet.slotLevelThreeMaximum?` y ${sheet.slotLevelThreeMaximum} de nivel 3`:''}${sheet.slotLevelFourMaximum?` y ${sheet.slotLevelFourMaximum} de nivel 4`:''}${sheet.slotLevelFiveMaximum?` y ${sheet.slotLevelFiveMaximum} de nivel 5`:''}.`,['CD '+sheet.spellSaveDC+'; ataque mágico '+sheet.spellAttackBonus+'.','Tras descanso largo puedes sustituir un conjuro preparado. Símbolo sagrado como foco.'],'calculated'),trait('paladin:mastery','Maestría con armas','Dos tipos de arma elegidos.',input.weaponMasteries.map(w=>WEAPONS[w].name+' · '+WEAPONS[w].mastery+': '+MASTERY_EXPLANATIONS[WEAPONS[w].mastery]),'partial'),trait('paladin:training','Competencias','Armas sencillas y marciales; armaduras ligeras, medias, pesadas y escudos; salvaciones de Sabiduría y Carisma.',Array.from(sheet.origin.tools).map(t=>TOOL_NAMES[t]),'calculated')];
 if(input.level>=2&&input.fightingStyle){traits.push({...trait('paladin:style','Estilo de combate · '+PALADIN_FIGHTING_STYLES[input.fightingStyle].name,PALADIN_FIGHTING_STYLES[input.fightingStyle].description,input.blessedCantripIds??[],'partial'),level:2},{...trait('paladin:smite','Castigo del Paladín','Castigo divino siempre preparado, sin ocupar preparado ordinario.',['Una vez por descanso largo puedes lanzarlo sin gastar espacio. También puedes lanzarlo gastando espacios.'],'partial'),level:2});}
 if(input.level>=3){traits.push(
  {...trait('paladin:channel_divinity','Canalizar divinidad',`${sheet.channelDivinityMaximum} usos compartidos entre Sentido divino, Arma sagrada${input.level>=9?' y Abjurar enemigos':''}.`,['Recupera un uso gastado tras descanso corto y todos tras descanso largo.','Si un efecto requiere salvación, utiliza la CD de conjuros.'],'partial'),level:3},
  {...trait('paladin:divine_sense','Sentido divino','Acción adicional; gasta un uso de Canalizar divinidad.',['Durante hasta 10 minutos o hasta quedar Incapacitado, percibes tipo y ubicación de celestiales, infernales y muertos vivientes a 60 pies, y la presencia de lugares u objetos consagrados o profanados.','El jugador y el director resuelven lo percibido.'],'partial'),level:3},
  {...trait('paladin:devotion','Juramento de Devoción','Compromiso con la justicia, la protección de los débiles y la conducta honorable.',['El juramento se interpreta en mesa; no se imponen penalizaciones automáticas.'],'manual','subclass','Juramento de Devoción'),level:3},
  {...trait('paladin:oath_spells','Conjuros del juramento',input.level>=17?'Protección contra el bien y el mal, Escudo de fe, Ayuda, Zona de verdad, Faro de esperanza, Disipar magia, Libertad de movimiento, Guardián de la fe, Comunión y Descarga de llamas siempre preparados.':input.level>=13?'Protección contra el bien y el mal, Escudo de fe, Ayuda, Zona de verdad, Faro de esperanza, Disipar magia, Libertad de movimiento y Guardián de la fe siempre preparados.':input.level>=9?'Protección contra el bien y el mal, Escudo de fe, Ayuda, Zona de verdad, Faro de esperanza y Disipar magia siempre preparados.':input.level>=5?'Protección contra el bien y el mal, Escudo de fe, Ayuda y Zona de verdad siempre preparados.':'Protección contra el bien y el mal y Escudo de fe siempre preparados.',['No ocupan preparados ordinarios; su lanzamiento usa las reglas normales de espacios.'],'calculated','subclass','Juramento de Devoción'),level:3},
  {...trait('paladin:sacred_weapon','Arma sagrada',`Al tomar la acción Atacar, un uso de Canalizar divinidad concede +${Math.max(1,sheet.abilityModifiers.charisma)} al ataque con un arma cuerpo a cuerpo que sostienes.`,['Durante hasta 10 minutos puedes usar el tipo de daño normal del arma o Radiante en cada impacto. No añade dados ni bonificador de daño.','Luz brillante 20 pies y tenue otros 20. Finaliza al volver a usar el rasgo, dejar de portar el arma o decidir terminarlo.'],'partial','subclass','Juramento de Devoción'),level:3}
 );}
 if(input.level>=5)traits.push(
 {...trait('paladin:extra_attack','Ataque adicional','Dos ataques al tomar la acción Atacar.',['Realiza cada tirada por separado desde Ataques. No concede acciones adicionales ni duplica los recursos.'],'partial'),level:5},
 {...trait('paladin:faithful_steed','Corcel fiel','Encontrar corcel siempre preparado; un lanzamiento gratuito por descanso largo.',['Invoca desde Compañeros, sin ocupar preparado ordinario. La montura usa su propia ficha, comparte iniciativa y sus acciones se deciden en mesa.'],'partial'),level:5});
 if(sheet.auraProtection.available)traits.push({...trait('paladin:aura_protection','Aura de protección',`Emanación de ${sheet.auraProtection.radiusFeet} pies; +${sheet.auraProtection.maximumBonus} a todas las salvaciones propias y de aliados dentro del aura mientras esté activa.`,['La hoja suma el modificador de Carisma, mínimo +1, a las seis salvaciones propias. No modifica habilidades, ataques ni CD de conjuros.','Se suspende al estar Incapacitado; la hoja presupone inconsciencia a 0 PG. No consume usos ni acciones.','Si hay varias auras de protección, cada criatura elige una: no se acumulan. Distancias y salvaciones de aliados se resuelven en mesa.','Estado actual: '+(sheet.auraProtection.active?'activa':'inactiva')+'.'],'partial'),level:6});
 if(sheet.auraDevotion.available)traits.push({...trait('paladin:aura_devotion','Aura de devoción','Inmunidad a Hechizado para ti y tus aliados dentro del Aura de protección mientras esté activa.',['Una condición Hechizado previa de un aliado queda sin efecto mientras permanece en el aura; no se elimina automáticamente.','La inmunidad propia se muestra en Defensas y se suspende con el aura. Los aliados se gestionan en mesa.'],'partial','subclass','Juramento de Devoción'),level:7});
 if(input.level>=9)traits.push({...trait('paladin:abjure_foes','Abjurar enemigos',`Acción de Magia; un uso de Canalizar divinidad. Hasta ${sheet.abjureFoesMaximum} criaturas visibles a 60 pies, salvación SAB CD ${sheet.spellSaveDC}.`,['Fallo: Asustado durante 1 minuto o hasta recibir daño. Mientras dure, en cada turno el objetivo solo puede moverse, realizar una acción o una acción adicional. Resuelve objetivos y efectos en mesa.'],'partial'),level:9});
 if(sheet.auraCourage.available)traits.push({...trait('paladin:aura_courage','Aura de valor','Inmunidad a Asustado dentro del Aura de protección activa.',['Una condición previa queda sin efecto mientras el aliado permanezca en el aura. No elimina permanentemente la condición.'],'partial'),level:10});
 if(sheet.radiantStrikes)traits.push({...trait('paladin:radiant_strikes','Golpes radiantes','Cada impacto con un arma cuerpo a cuerpo o golpe sin armas inflige 1d8 radiante adicional.',['En crítico se tiran 2d8. No consume espacios ni Canalizar divinidad. Se suma por separado al daño del arma y a los castigos. La hoja no decide si impactas.'],'partial'),level:11});
 if(sheet.restoringTouch)traits.push({...trait('paladin:restoring_touch','Toque restaurador','Al usar Imposición de manos, puedes eliminar Cegado, Hechizado, Ensordecido, Asustado, Paralizado o Aturdido.',['Cada condición cuesta 5 puntos adicionales de la misma reserva; esos puntos no curan PG. La eliminación de condiciones se confirma manualmente en mesa. Envenenado sigue disponible desde nivel 1.'],'partial'),level:14});
 if(sheet.smiteProtection.available)traits.push({...trait('paladin:smite_protection','Castigo de protección','Al lanzar Castigo divino, tú y tus aliados dentro del Aura de protección tenéis cobertura media hasta el comienzo de tu siguiente turno.',['La hoja suma +2 a CA y salvaciones de Destreza propias mientras la protección y el aura estén activas. No se acumula con otra cobertura; aplica las circunstancias de la tirada en mesa.','Se activa al gastar el lanzamiento gratuito o un espacio para Castigo divino desde Ataques. Finaliza manualmente al comenzar tu siguiente turno; los aliados aplican la cobertura en mesa.'],'partial','subclass','Juramento de Devoción'),level:15});
 if(input.level>=18)traits.push({...trait('paladin:aura_expansion','Expansión del aura','El radio del Aura de protección aumenta a 30 pies. Sus rasgos dependientes comparten ese alcance.',['No modifica el bonificador de Carisma; las distancias se resuelven en mesa.'],'calculated'),level:18});
 for(const level of [4,8,12,16] as const){
  const improvement=level===4?input.level4Improvement:level===8?input.level8Improvement:level===12?input.level12Improvement:input.level16Improvement;
  if(!improvement)continue;
  const names:Record<Ability,string>={strength:'Fuerza',dexterity:'Destreza',constitution:'Constitución',intelligence:'Inteligencia',wisdom:'Sabiduría',charisma:'Carisma'};
  const label=improvement.mode==='feat'?ALTERNATIVE_FEATS[improvement.feat!]:'Mejora de característica';
  const summary=improvement.mode==='feat'?ALTERNATIVE_FEAT_DESCRIPTIONS[improvement.feat!]:improvement.mode==='plus_two'?`+2 ${names[improvement.first]}`:`+1 ${names[improvement.first]} y +1 ${names[improvement.second!]}`;
  traits.push({...trait(`paladin:level${level}:improvement`,label,summary,improvement.mode==='feat'&&improvement.feat==='grappler'?[`+1 ${names[improvement.first]}.`]:[],improvement.mode==='feat'&&['grappler','savage_attacker','magic_initiate'].includes(improvement.feat!)?'partial':'calculated','feats',`Paladín · nivel ${level}`),level});
 }
 const species=input.species,source=SPECIES_NAMES[species];
 if(species==='human')traits.push(trait('species:human','Versatilidad humana','Habilidad y dote de origen adicionales; inspiración al terminar descanso largo.',[sheet.origin.humanFeat??'Dote elegida'],'partial','species',source));
 if(species==='dwarf')traits.push(trait('species:dwarf','Resistencia enana','PG máximos +1 por nivel y resistencia al veneno.',['Visión en la oscuridad 120 pies; ventaja situacional para evitar o terminar Envenenado; Sentido de la piedra a resolver en mesa.'],'partial','species',source));
 if(species==='elf')traits.push(trait('species:elf','Linaje y sentidos élficos','Sentidos agudos, magia del linaje y velocidad de 35 pies en elfo de los bosques.',['Ascendencia feérica y trance se gestionan manualmente; consulta los conjuros concedidos.'],'partial','species',source));
 if(species==='halfling')traits.push(trait('species:halfling','Suerte y agilidad de mediano','Tamaño pequeño, velocidad 30 pies.',['Puedes repetir un 1 en una prueba de d20, usando la nueva tirada. Valentía y ocultación situacional se resuelven en mesa.'],'partial','species',source));
 traits.push(trait('origin:background','Trasfondo: '+BACKGROUNDS[input.background].name,'Dote de origen y competencias del trasfondo.',[BACKGROUNDS[input.background].feat==='alert'?'Alerta: añade competencia a iniciativa; intercambio de iniciativa manual.':BACKGROUNDS[input.background].feat==='savage_attacker'?'Ataque salvaje: repite los dados de daño de arma cuando corresponda; elección manual.':'Iniciado en la Magia: conjuros concedidos en Hechizos; uso gratuito manual.'],'partial','feats','Trasfondo'));
 if(species==='human')traits.push(trait('origin:human',sheet.origin.humanFeat??'Dote adicional humana','Dote seleccionada al crear el personaje.',['Alerta añade competencia a iniciativa; Competente añade las competencias elegidas; magia y efectos situacionales se consultan y gestionan manualmente.'],'partial','feats','Humano'));
 return {traits,pendingAutomation:[]};
}
