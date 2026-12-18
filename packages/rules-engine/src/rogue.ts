import {optionalExhaustion,exhaustionAfterRest,ensureExhaustionRestAllowed,type ExhaustionState} from './exhaustion';
/** Pasos 161–169. Pícaro niveles 1–20, SRD 5.2.1 pp. 61–64. */
import {ABILITIES,abilityModifiers,type Ability} from './abilities';
import {SKILLS,SKILL_ABILITIES,calculateSkillBonuses,calculateSavingThrows,SKILL_NAMES,type Skill} from './proficiencies';
import {calculateCharacterOrigin,type CharacterOriginSelection} from './character-origin';
import {rogueInventory,type RogueInventoryInput} from './rogue-inventory';
import {rogueProgression,ROGUE_IMPLEMENTED_MAX_LEVEL,ROGUE_SUBCLASS} from './rogue-progression';
import {validateLevelHitPointRolls} from './level-hit-points';
import {validateCharacterProfile,type CharacterProfile} from './character-profile';
import {validateCompanionSheets,type CompanionSheet} from './companions';
import {equippedArmor,hasEquippedShield} from './inventory';
import {ARMORS,calculateArmorClass} from './defense';
import {collectMagicWardBonuses} from './magic-wards';
import {collectDamageDefenses} from './damage-defenses';
import {basicEquippedWeaponProfiles,SIMPLE_WEAPON_IDS,type SheetAttackProfile} from './basic-weapon-profile';
import {WEAPON_STATS} from './attacks';
import {WEAPONS,type WeaponId} from './martial';
import {MASTERY_EXPLANATIONS,ORIGIN_FEAT_EXPLANATIONS,SPECIES_TRAIT_EXPLANATIONS} from './rules-explanations';
import {rollDie} from './dice';
import {rollAttackDamagePart} from './attack-damage';
import type {D20Mode} from './d20';
import type {IncomingDamageType} from './incoming';
import type {RuleAdvisory} from './rule-advisories';
import type {TraitCollection,CharacterTrait} from './traits';
import {BACKGROUNDS,SPECIES_NAMES} from './guided';
import {TOOL_NAMES,validateHumanOriginFeat} from './origin-feats';
import {grantsFromMagicInitiate} from './origin-magic';
import {ALTERNATIVE_FEATS,ALTERNATIVE_FEAT_DESCRIPTIONS} from './feats';
import {applyFighterAbilityImprovement,type FighterAbilityImprovement} from './progression';
import {applyLevel19Choice,type Level19Choice} from './level19-feats';
import {EPIC_BOONS} from './epic-boons';
import {EPIC_BOON_EXPLANATIONS} from './rules-explanations';
export const ROGUE_SKILL_OPTIONS=['acrobatics','athletics','deception','insight','intimidation','investigation','perception','persuasion','sleight_of_hand','stealth'] as const satisfies readonly Skill[];
export function rogueWeaponTrained(id:WeaponId){return SIMPLE_WEAPON_IDS.has(id)||WEAPON_STATS[id].finesse===true||WEAPON_STATS[id].light===true;}
export const ROGUE_MASTERY_OPTIONS=(Object.keys(WEAPONS) as WeaponId[]).filter(rogueWeaponTrained);
export const ROGUE_STANDARD_LANGUAGES={common_sign:'Lengua de signos común',draconic:'Dracónico',dwarvish:'Enano',elvish:'Élfico',giant:'Gigante',gnomish:'Gnómico',goblin:'Goblin',halfling:'Mediano',orc:'Orco'} as const;
export const ROGUE_EXTRA_LANGUAGES={...ROGUE_STANDARD_LANGUAGES,abyssal:'Abisal',celestial:'Celestial',deep_speech:'Habla profunda',druidic:'Druídico',infernal:'Infernal',primordial:'Primordial',sylvan:'Silvano',undercommon:'Infracomún'} as const;
export type RogueStandardLanguage=keyof typeof ROGUE_STANDARD_LANGUAGES;
export type RogueExtraLanguage=keyof typeof ROGUE_EXTRA_LANGUAGES;
export type GuidedRogueInput=CharacterOriginSelection & RogueInventoryInput & Readonly<{
 classId:'rogue';level:1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20;epicBoon?:Level19Choice['epicBoon'];level19Feat?:FighterAbilityImprovement;level4Improvement?:FighterAbilityImprovement;level8Improvement?:FighterAbilityImprovement;level10Improvement?:FighterAbilityImprovement;level12Improvement?:FighterAbilityImprovement;level16Improvement?:FighterAbilityImprovement;subclass?:'thief';name:string;rogueSkills:readonly Skill[];expertiseSkills:readonly Skill[];weaponMasteries:readonly WeaponId[];
 standardLanguages:readonly RogueStandardLanguage[];extraLanguage:RogueExtraLanguage;profile?:CharacterProfile;companions?:readonly CompanionSheet[];levelHitPointRolls?:readonly number[];
}>;
export type RogueDeathMarks=Readonly<{successes:readonly [boolean,boolean,boolean];failures:readonly [boolean,boolean,boolean]}>;
export type RogueState=ExhaustionState & Readonly<{hitPointsCurrent:number;temporaryHitPoints:number;spentHitDice:number;heroicInspiration:boolean;manualDeathMarks?:RogueDeathMarks;epicFateUsed?:true;epicProwessUsed?:true;epicNightDark?:true;strokeOfLuckUsed?:true}>;
export type RogueSnapshot=Readonly<{schemaVersion:9;ruleset:'dnd-2024';input:GuidedRogueInput;rogueState:RogueState}>;
export function defaultRogueInput():GuidedRogueInput{return {classId:'rogue',level:1,name:'',background:'criminal',species:'human',assignedAbilities:{strength:8,dexterity:15,constitution:14,intelligence:13,wisdom:12,charisma:10},abilityGenerationMethod:'standard_array',increaseMode:'two_plus_one',plusTwoAbility:'dexterity',plusOneAbility:'constitution',rogueSkills:['acrobatics','deception','investigation','perception'],expertiseSkills:['sleight_of_hand','stealth'],weaponMasteries:['dagger','shortbow'],standardLanguages:['elvish','dwarvish'],extraLanguage:'undercommon',equipmentChoice:'equipment',backgroundEquipment:{startingPackage:'a'},humanSize:'medium',humanSkill:'insight',humanFeat:'savage_attacker'};}
export function rogueExpertiseOptions(input:GuidedRogueInput,includeLevel4=true):readonly Skill[]{
 const skills=calculateCharacterOrigin(input,input.level,input.rogueSkills,['thieves_tools']).skills;
 const choice=input.level4Improvement;
 if(includeLevel4&&input.level>=4&&choice?.mode==='feat'&&choice.feat==='skilled')for(const skill of validateHumanOriginFeat('skilled',choice.details,input.level).skillProficiencies)skills.add(skill);
 return [...skills];
}
const DAMAGE_NAMES:Record<IncomingDamageType,string>={acid:'Ácido',bludgeoning:'Contundente',cold:'Frío',fire:'Fuego',force:'Fuerza',lightning:'Relámpago',necrotic:'Necrótico',piercing:'Perforante',poison:'Veneno',psychic:'Psíquico',radiant:'Radiante',slashing:'Cortante',thunder:'Trueno'};
const advisory=(id:string,summary:string,explanation:string):RuleAdvisory=>({id:'rogue:'+id,summary,explanation,source:'SRD 5.2.1'});
function uniqueChoices<T extends string>(raw:readonly T[],count:number,allowed:readonly T[],label:string){if(!Array.isArray(raw)||raw.length!==count||new Set(raw).size!==count||raw.some(v=>!allowed.includes(v)))throw new RangeError(label);}
export function calculateRogue(input:GuidedRogueInput,state?:Pick<RogueState,'epicNightDark'>){
 if(!input||typeof input!=='object'||input.classId!=='rogue'||!Number.isInteger(input.level)||input.level<1||input.level>ROGUE_IMPLEMENTED_MAX_LEVEL)throw new RangeError('Pícaro: nivel no implementado');
 if(input.level>=3?input.subclass!==ROGUE_SUBCLASS.id:input.subclass!==undefined)throw new RangeError('Ladrón se concede al nivel 3');
 if(typeof input.name!=='string'||!input.name.trim()||input.name.length>120)throw new RangeError('Introduce un nombre válido');
 uniqueChoices(input.rogueSkills,4,SKILLS,'Elige cuatro habilidades distintas');
 uniqueChoices(input.weaponMasteries,2,ROGUE_MASTERY_OPTIONS,'Elige dos maestrías de armas competentes distintas');
 uniqueChoices(input.standardLanguages,2,Object.keys(ROGUE_STANDARD_LANGUAGES) as RogueStandardLanguage[],'Elige dos idiomas comunes distintos');
 if(!Object.hasOwn(ROGUE_EXTRA_LANGUAGES,input.extraLanguage)||input.standardLanguages.some(l=>l===input.extraLanguage))throw new RangeError('Elige un idioma adicional distinto');
 if(input.profile!==undefined)validateCharacterProfile(input.profile);if(input.companions!==undefined)validateCompanionSheets(input.companions);
 validateLevelHitPointRolls(input.level,input.levelHitPointRolls,8);
 const origin=calculateCharacterOrigin(input,input.level,input.rogueSkills,['thieves_tools']);
 if(!Array.isArray(input.expertiseSkills))throw new RangeError('Pericia inválida');
 uniqueChoices(input.expertiseSkills.slice(0,2),2,[...origin.skills],'Elige dos habilidades competentes distintas para la Pericia inicial');
 const progress=rogueProgression(input.level);
 if(input.level<19&&(input.epicBoon!==undefined||input.level19Feat!==undefined))throw new RangeError('Elección de nivel 19 no disponible');
 if(input.level>=19&&((input.epicBoon!==undefined)===(input.level19Feat!==undefined)||input.epicBoon===null||input.level19Feat===null))throw new RangeError('Elige exclusivamente un beneficio épico u otra dote de nivel 19');
 const prior:FighterAbilityImprovement[]=[];
 for(const [level,choice] of [[4,input.level4Improvement],[8,input.level8Improvement],[10,input.level10Improvement],[12,input.level12Improvement],[16,input.level16Improvement],[19,input.level19Feat]] as const){
  if(input.level<level){if(choice!==undefined)throw new RangeError(`Mejora de nivel ${level} no disponible`);continue;}
  if(level===19&&input.epicBoon){origin.scores=applyLevel19Choice(origin.scores,{epicBoon:input.epicBoon},{classId:'rogue',otherFeats:prior});continue;}
  if(!choice)throw new RangeError(`Elige una mejora de característica o dote de nivel ${level}`);
  const humanFeat=input.species==='human'?input.humanFeat:undefined;
  origin.scores=applyFighterAbilityImprovement(origin.scores,choice,level,{classId:'rogue',backgroundFeat:origin.backgroundFeat,humanFeat,humanMagicList:humanFeat==='magic_initiate'?input.humanFeatDetails?.magicInitiate?.list:undefined,otherFeats:prior});
  if(choice.mode==='feat'){
   if(choice.feat==='alert')origin.initiativeBonus=progress.proficiencyBonus;
   if(choice.feat==='skilled'||choice.feat==='magic_initiate'){
    const selected=validateHumanOriginFeat(choice.feat,choice.details,input.level);
    for(const skill of selected.skillProficiencies){if(origin.skills.has(skill))origin.warnings.push('Competencia repetida: '+skill+'. No se suma dos veces.');origin.skills.add(skill);}
    for(const tool of selected.toolProficiencies){if(origin.tools.has(tool))origin.warnings.push('Competencia repetida: '+TOOL_NAMES[tool]+'. No se suma dos veces.');origin.tools.add(tool);}
    if(selected.magicInitiate)origin.spells.push(...grantsFromMagicInitiate(selected.magicInitiate,'level_feat').map(grant=>({...grant,sourceInstance:`nivel ${level}`})));
   }
  }
  prior.push(choice);
 }
 uniqueChoices(input.expertiseSkills,progress.expertiseMaximum,rogueExpertiseOptions(input),`Elige ${progress.expertiseMaximum} habilidades competentes distintas para Pericia`);
 const scores=origin.scores,mods=abilityModifiers(scores),pb=progress.proficiencyBonus;
 const inventory=rogueInventory(input),armor=equippedArmor(inventory),shield=hasEquippedShield(inventory);
 const untrainedArmor=shield||(armor!==null&&ARMORS[armor].type!=='light');
 const magic=collectMagicWardBonuses(inventory.magicItems),magicAC=magic.reduce((n,b)=>n+b.armorClass,0),magicSave=magic.reduce((n,b)=>n+b.savingThrows,0);
 const ac=calculateArmorClass({strengthScore:scores.strength,dexterityScore:scores.dexterity,armor,shieldEquipped:shield,shieldTrained:false,additionalBonus:magicAC});
 const trainedSaves=new Set<Ability>(['dexterity','intelligence']);
 if(progress.slipperyMind){trainedSaves.add('wisdom');trainedSaves.add('charisma');}
 const savingThrowBonuses={...calculateSavingThrows(scores,input.level,{savingThrows:[...trainedSaves]})};for(const ability of ABILITIES)savingThrowBonuses[ability]+=magicSave;
 const skillBonuses=calculateSkillBonuses(scores,input.level,{skills:[...origin.skills],expertiseSkills:input.expertiseSkills});
 const abilityCheckModes=Object.fromEntries(ABILITIES.map(a=>[a,untrainedArmor&&(a==='strength'||a==='dexterity')?'disadvantage':'normal'])) as Record<Ability,D20Mode>;
 const skillModes=Object.fromEntries(SKILLS.map(s=>[s,s==='stealth'&&ac.stealthDisadvantageFromArmor?'disadvantage':abilityCheckModes[SKILL_ABILITIES[s]]])) as Record<Skill,D20Mode>;
 const advisories=origin.warnings.map((w,i)=>advisory('origin:'+i,'Competencia o dote de origen',w));
 if(input.rogueSkills.some(s=>!(ROGUE_SKILL_OPTIONS as readonly Skill[]).includes(s)))advisories.push(advisory('skills','Habilidad fuera de la lista recomendada','El SRD contempla cuatro habilidades de la lista de Pícaro; excepción de mesa.'));
 if(untrainedArmor)advisories.push(advisory('armor','Armadura o escudo sin entrenamiento','Desventaja en pruebas, salvaciones y ataques con Fuerza o Destreza. No puedes lanzar conjuros.'));
 if(ac.heavyArmorStrengthRequirementUnmet)advisories.push(advisory('strength','Requisito de Fuerza de la armadura','Velocidad reducida 10 pies.'));
 const grants=collectDamageDefenses({species:input.species,inventory});const damageImmunities=[...new Set(grants.filter(g=>g.kind==='immunity').map(g=>DAMAGE_NAMES[g.damageType]))];
 const epicNightActive=input.epicBoon?.id==='night_spirit'&&state?.epicNightDark===true;
 const damageResistances=[...new Set([...(epicNightActive?Object.entries(DAMAGE_NAMES).filter(([id])=>id!=='psychic'&&id!=='radiant').map(([,name])=>name):[]),...grants.filter(g=>g.kind==='resistance').map(g=>DAMAGE_NAMES[g.damageType])])].filter(n=>!damageImmunities.includes(n));
 const speedFeet=Math.max(0,origin.speedFeet-(ac.heavyArmorStrengthRequirementUnmet?10:0));
 const maximumHitPoints=Math.max(1,8+mods.constitution)+(input.levelHitPointRolls??Array<number>(input.level-1).fill(5)).reduce((sum,roll)=>sum+Math.max(1,roll+mods.constitution),0)+origin.bonusHitPointsPerLevel*input.level;
 const thief=input.subclass===ROGUE_SUBCLASS.id;
 return {level:input.level,subclass:input.subclass,cunningAction:progress.cunningAction,steadyAim:progress.steadyAim,cunningStrike:progress.cunningStrike,uncannyDodge:progress.uncannyDodge,evasion:progress.evasion,reliableTalent:progress.reliableTalent,supremeSneak:progress.supremeSneak,improvedCunningStrike:progress.improvedCunningStrike,useMagicDevice:progress.useMagicDevice,deviousStrikes:progress.deviousStrikes,slipperyMind:progress.slipperyMind,thiefReflexes:progress.thiefReflexes,elusive:progress.elusive,strokeOfLuck:progress.strokeOfLuck,epicBoon:input.epicBoon,epicNightActive,truesightFeet:input.epicBoon?.id==='truesight'?60:0,secondaryInitiativeOffset:progress.thiefReflexes?-10:undefined,attunementMaximum:progress.attunementMaximum,cunningStrikeDC:progress.cunningStrike?8+mods.dexterity+pb:undefined,hasPoisonersKit:inventory.items.some(item=>item.id==='poisoners_kit'&&item.quantity>0),level4Improvement:input.level4Improvement,level8Improvement:input.level8Improvement,level10Improvement:input.level10Improvement,level12Improvement:input.level12Improvement,level16Improvement:input.level16Improvement,fastHands:thief,secondStoryWork:thief,climbSpeedFeet:thief?speedFeet:undefined,dexterityJump:thief?{longFeet:scores.dexterity,standingLongFeet:Math.floor(scores.dexterity/2),highFeet:Math.max(0,3+mods.dexterity),standingHighFeet:Math.floor(Math.max(0,3+mods.dexterity)/2)}:undefined,abilityScores:scores,abilityModifiers:mods,proficiencyBonus:pb,trainedSkills:origin.skills,expertiseSkills:new Set(input.expertiseSkills),trainedSaves,skillBonuses,savingThrowBonuses,skillModes,abilityCheckModes,saveModes:abilityCheckModes,initiative:mods.dexterity+origin.initiativeBonus,initiativeMode:abilityCheckModes.dexterity,armorClass:ac.value,armorDescription:(armor?'Armadura equipada':'10 + DES')+(shield?' · escudo sin entrenamiento':'')+(magicAC?' · mejoras mágicas':''),untrainedArmor,spellcastingBlocked:untrainedArmor,maximumHitPoints,hitDice:{total:input.level,die:8 as const},speedFeet,size:origin.size,inventory,origin,spells:origin.spells,damageImmunities,damageResistances,conditionImmunities:[] as string[],advisories,weaponMasteries:input.weaponMasteries,sneakAttackDice:progress.sneakAttackDice,languages:['Común',...input.standardLanguages.map(l=>ROGUE_STANDARD_LANGUAGES[l]),'Jerga de ladrones',ROGUE_EXTRA_LANGUAGES[input.extraLanguage]]};
}
export type CalculatedRogue=ReturnType<typeof calculateRogue>;
export function rogueAttackProfiles(sheet:CalculatedRogue,finesseAbility:Readonly<Record<string,'strength'|'dexterity'>>={}):readonly SheetAttackProfile[]{
 const mods=sheet.abilityModifiers,pb=sheet.proficiencyBonus,attackMode:D20Mode=sheet.untrainedArmor?'disadvantage':'normal';
 const profiles=basicEquippedWeaponProfiles(sheet.inventory,sheet.abilityScores,pb).map(p=>{const stats=WEAPON_STATS[p.weaponId],ability=stats.finesse?(finesseAbility[p.selectionId]??p.ability):p.ability,trained=rogueWeaponTrained(p.weaponId);const mastery=sheet.weaponMasteries.includes(p.weaponId)?WEAPONS[p.weaponId].mastery:undefined,heavy=!!stats.heavy&&sheet.abilityScores[stats.kind==='melee'?'strength':'dexterity']<13;return {...p,ability,trained,attackMode:heavy?'disadvantage' as const:attackMode,attackBonus:mods[ability]+(trained?pb:0)+p.magicEnhancement,damageBonus:mods[ability]+p.magicEnhancement,notes:[...(trained?[]:['Sin competencia con esta arma.']),...(p.magicEnhancement?[`Bonificador mágico +${p.magicEnhancement} incluido en ataque y daño.`]:[]),...(heavy?['Arma pesada: desventaja por no alcanzar la puntuación requerida de 13.']:[]),...(mastery?[`Maestría ${mastery}: ${MASTERY_EXPLANATIONS[mastery]}`,...(mastery==='Topple'?[`CD ${8+pb+mods[ability]} de Constitución.`]:[])]:[])]};});
 return [...profiles,{selectionId:'unarmed',weaponId:'unarmed',name:'Golpe sin armas',ability:'strength',trained:true,attackMode,attackBonus:mods.strength+pb,damageBonus:mods.strength,damageDice:null,fixedDamage:1,magicEnhancement:0,notes:[]}];
}
export type RogueAttackContext=Readonly<{selectionId:string;ability:Ability;damageType:string;cleave:boolean;lightExtra:boolean}>;
/** La confirmación de daño pertenece al ataque declarado, no a otra modalidad. */
export function rogueAttackContextMatches(a:RogueAttackContext,b:RogueAttackContext){return a.selectionId===b.selectionId&&a.ability===b.ability&&a.damageType===b.damageType&&a.cleave===b.cleave&&a.lightExtra===b.lightExtra;}
export function rogueSneakAttackEligible(weapon:SheetAttackProfile['weaponId'],mode:D20Mode,nearbyAlly:boolean){if(weapon==='unarmed'||!Object.hasOwn(WEAPON_STATS,weapon))return false;const stats=WEAPON_STATS[weapon];return (stats.kind==='ranged'||stats.finesse===true)&&(mode==='advantage'||mode==='normal'&&nearbyAlly);}
/** Tirada independiente: el jugador confirma impacto, tipo de daño y límite por turno. */
export const ROGUE_CUNNING_STRIKES={
 poison:{name:'Veneno',cost:1,description:'Salvación de CON; si falla, Envenenado durante 1 minuto. Repite al final de cada turno. Requiere llevar un kit de envenenador.'},
 trip:{name:'Derribo',cost:1,description:'Objetivo Grande o menor: salvación de DES; si falla, Derribado.'},
 withdraw:{name:'Retirada',cost:1,description:'Tras el ataque, muévete hasta la mitad de tu velocidad sin provocar ataques de oportunidad.'},
 stealth:{name:'Ataque sigiloso',cost:1,description:'Si tienes la condición Invisible por Esconderse, este ataque no la termina si acabas el turno tras cobertura de tres cuartos o total. Confirma la condición y la cobertura en mesa.'},
 daze:{name:'Aturdimiento momentáneo',cost:2,description:'Salvación de CON; si falla, en su próximo turno el objetivo solo puede elegir una opción: moverse, realizar una acción o realizar una acción adicional. No impone la condición Aturdido.'},
 knockout:{name:'Inconsciencia',cost:6,description:'Salvación de CON; si falla, Inconsciente durante 1 minuto o hasta recibir cualquier daño. Repite la salvación al final de cada turno para terminar el efecto si la supera.'},
 obscure:{name:'Ceguera',cost:3,description:'Salvación de DES; si falla, Cegado hasta el final de su próximo turno.'},
} as const;
export type RogueCunningStrikeId=keyof typeof ROGUE_CUNNING_STRIKES;
export function rogueCunningStrikeOptions(sheet:CalculatedRogue):readonly RogueCunningStrikeId[]{return sheet.cunningStrike?(Object.keys(ROGUE_CUNNING_STRIKES) as RogueCunningStrikeId[]).filter(id=>(id!=='stealth'||sheet.supremeSneak)&&(!(['daze','knockout','obscure'] as readonly string[]).includes(id)||sheet.deviousStrikes)):[];}
/** Solo limita el presupuesto estructural de dados, nunca condiciones situacionales. */
export function rogueCunningStrikeSecondOptions(sheet:CalculatedRogue,first:RogueCunningStrikeId):readonly RogueCunningStrikeId[]{
 const options=rogueCunningStrikeOptions(sheet);
 if(!sheet.improvedCunningStrike||!options.includes(first))return [];
 return options.filter(id=>id!==first&&ROGUE_CUNNING_STRIKES[first].cost+ROGUE_CUNNING_STRIKES[id].cost<=sheet.sneakAttackDice);
}
/** El coste se resta de los dados base antes de duplicar los dados de crítico. */
export function rogueCunningStrikePlan(sheet:CalculatedRogue,effect?:RogueCunningStrikeId|readonly RogueCunningStrikeId[]){
 const effects=typeof effect==='string'?[effect]:effect??[];
 if(effects.length>(sheet.improvedCunningStrike?2:1)||new Set(effects).size!==effects.length)throw new RangeError('Elige efectos distintos dentro del límite de Golpe astuto');
 if(effects.some(id=>!rogueCunningStrikeOptions(sheet).includes(id)))throw new RangeError('Golpe astuto no disponible');
 const cost=effects.reduce((sum,id)=>sum+ROGUE_CUNNING_STRIKES[id].cost,0),dice=sheet.sneakAttackDice-cost;
 if(dice<0)throw new RangeError('No hay suficientes dados de Ataque furtivo');
 const note=effects.map(id=>{const rule=ROGUE_CUNNING_STRIKES[id];return `${rule.name} (−${rule.cost}d6). ${rule.description} ${id==='withdraw'?`Hasta ${Math.floor(sheet.speedFeet/2)} pies.`:id==='stealth'?'':`CD ${sheet.cunningStrikeDC}.`}${id==='poison'&&!sheet.hasPoisonersKit?' Aviso: no figura un kit en el inventario; confirma el requisito en mesa.':''}`;}).join(' ');
 return {dice,cost,note:dice===0?[note,'Todos los dados de Ataque furtivo se han sacrificado; el daño adicional es 0. Resuelve los efectos y el daño del arma en mesa.'].filter(Boolean).join(' '):note};
}
export function rollRogueSneakDamage(sheet:CalculatedRogue,critical=false,draw:(sides:number)=>number=rollDie,effect?:RogueCunningStrikeId|readonly RogueCunningStrikeId[]){const plan=rogueCunningStrikePlan(sheet,effect);return rollAttackDamagePart({type:'Ataque furtivo',count:plan.dice,sides:6,bonus:0,fixed:0},critical,draw);}
export function rollRogueSneakAttack(sheet:CalculatedRogue,weapon:SheetAttackProfile['weaponId'],mode:D20Mode,nearbyAlly:boolean,damageType:string,critical=false,draw:(sides:number)=>number=rollDie){if(!rogueSneakAttackEligible(weapon,mode,nearbyAlly))throw new RangeError('Ataque furtivo no aplicable');return rollAttackDamagePart({type:damageType,count:sheet.sneakAttackDice,sides:6,bonus:0,fixed:0},critical,draw);}
const INPUT_KEYS=['classId','level','name','background','species','assignedAbilities','abilityGenerationMethod','increaseMode','plusTwoAbility','plusOneAbility','backgroundEquipment','backgroundMagicInitiate','humanSkill','humanFeat','humanFeatDetails','humanSize','elfLineage','elfSenseSkill','elfSpellAbility','equipmentChoice','inventoryActions','rogueSkills','expertiseSkills','weaponMasteries','standardLanguages','extraLanguage','profile','companions','levelHitPointRolls','subclass','level4Improvement','level8Improvement','level10Improvement','level12Improvement','level16Improvement','epicBoon','level19Feat'];
function record(raw:unknown,label:string):Record<string,unknown>{if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new RangeError(label+' inválido');return raw as Record<string,unknown>;}
function onlyKeys(raw:Record<string,unknown>,keys:readonly string[],label:string){if(Object.keys(raw).some(k=>!keys.includes(k)))throw new RangeError(label+' contiene campos desconocidos');}
function integer(n:unknown,min:number,max:number,label:string):number{if(typeof n!=='number'||!Number.isSafeInteger(n)||n<min||n>max)throw new RangeError(label+' inválido');return n;}
export function initialRogueState(input:GuidedRogueInput):RogueState{return {hitPointsCurrent:calculateRogue(input).maximumHitPoints,temporaryHitPoints:0,spentHitDice:0,heroicInspiration:input.species==='human'};}
export function validateRogueState(input:GuidedRogueInput,raw:unknown):RogueState{
 const s=record(raw,'Estado del Pícaro');onlyKeys(s,['exhaustion','hitPointsCurrent','temporaryHitPoints','spentHitDice','heroicInspiration','manualDeathMarks','epicFateUsed','epicProwessUsed','epicNightDark','strokeOfLuckUsed'],'Estado del Pícaro');optionalExhaustion(s.exhaustion);integer(s.hitPointsCurrent,0,calculateRogue(input).maximumHitPoints,'PG actuales');integer(s.temporaryHitPoints,0,9999,'PG temporales');integer(s.spentHitDice,0,input.level,'Dados gastados');if(typeof s.heroicInspiration!=='boolean')throw new RangeError('Inspiración inválida');
 if(s.manualDeathMarks!==undefined){const m=record(s.manualDeathMarks,'Salvaciones de muerte');onlyKeys(m,['successes','failures'],'Salvaciones de muerte');for(const key of ['successes','failures'])if(!Array.isArray(m[key])||(m[key] as unknown[]).length!==3||(m[key] as unknown[]).some(v=>typeof v!=='boolean'))throw new RangeError('Salvaciones de muerte inválidas');}
 for(const [key,boon] of [['epicFateUsed','fate'],['epicProwessUsed','combat_prowess'],['epicNightDark','night_spirit']] as const)if(s[key]!==undefined&&(s[key]!==true||input.epicBoon?.id!==boon))throw new RangeError('Estado de beneficio épico inválido');
 if(s.strokeOfLuckUsed!==undefined&&(s.strokeOfLuckUsed!==true||input.level!==20))throw new RangeError('Estado de Golpe de suerte inválido');
 return s as unknown as RogueState;
}
export function validateRogueSnapshot(raw:unknown):RogueSnapshot{const s=record(raw,'Guardado');onlyKeys(s,['schemaVersion','ruleset','input','rogueState'],'Guardado');if(s.schemaVersion!==9||s.ruleset!=='dnd-2024')throw new RangeError('Esquema de Pícaro no válido');const input=record(s.input,'Elecciones');onlyKeys(input,INPUT_KEYS,'Elecciones del Pícaro');validateRogueState(input as unknown as GuidedRogueInput,s.rogueState);return JSON.parse(JSON.stringify(s)) as RogueSnapshot;}
export function makeRogueSnapshot(input:GuidedRogueInput,state:RogueState):RogueSnapshot{return validateRogueSnapshot({schemaVersion:9,ruleset:'dnd-2024',input,rogueState:state});}
function withoutDeathMarks(state:RogueState){const {manualDeathMarks,...remaining}=state;void manualDeathMarks;return remaining;}
export function adjustRogueHealth(input:GuidedRogueInput,state:RogueState,delta:number,temporary=false):RogueState{validateRogueState(input,state);integer(delta,-100000,100000,'Variación de PG');if(temporary)return {...state,temporaryHitPoints:Math.max(0,Math.min(9999,state.temporaryHitPoints+delta))};if(delta>=0){const hp=Math.min(calculateRogue(input).maximumHitPoints,state.hitPointsCurrent+delta);return {...(hp>state.hitPointsCurrent?withoutDeathMarks(state):state),hitPointsCurrent:hp};}const absorbed=Math.min(-delta,state.temporaryHitPoints);return {...state,temporaryHitPoints:state.temporaryHitPoints-absorbed,hitPointsCurrent:Math.max(0,state.hitPointsCurrent+delta+absorbed)};}
export function shortRestRogue(input:GuidedRogueInput,state:RogueState,rolls:readonly number[]=[]):RogueState{validateRogueState(input,state);ensureExhaustionRestAllowed(state);if(state.hitPointsCurrent===0)throw new RangeError('El descanso corto requiere al menos 1 PG al comenzar');if(!Array.isArray(rolls)||rolls.length>input.level-state.spentHitDice)throw new RangeError('No hay suficientes dados de golpe');const sheet=calculateRogue(input),healing=rolls.reduce((sum,n)=>sum+Math.max(1,integer(n,1,8,'Dado de golpe')+sheet.abilityModifiers.constitution),0);return {...resetRogueStrokeOfLuck(resetRogueEpicFate(adjustRogueHealth(input,state,healing))),spentHitDice:state.spentHitDice+rolls.length};}
export function longRestRogue(input:GuidedRogueInput,state:RogueState,masteries:readonly WeaponId[]=input.weaponMasteries):{input:GuidedRogueInput;state:RogueState}{validateRogueState(input,state);if(state.hitPointsCurrent===0)throw new RangeError('El descanso largo requiere al menos 1 PG al comenzar');const next={...input,weaponMasteries:masteries};const sheet=calculateRogue(next);return {input:next,state:{...withoutDeathMarks(resetRogueStrokeOfLuck(resetRogueEpicFate(state))),...exhaustionAfterRest(state),hitPointsCurrent:sheet.maximumHitPoints,temporaryHitPoints:0,spentHitDice:0,heroicInspiration:input.species==='human'||state.heroicInspiration}};}
export function reconcileRogueEditedState(previous:GuidedRogueInput,next:GuidedRogueInput,state:RogueState):RogueState{validateRogueState(previous,state);const oldMax=calculateRogue(previous).maximumHitPoints,newMax=calculateRogue(next).maximumHitPoints;const hp=state.hitPointsCurrent===0?0:Math.min(newMax,Math.max(1,state.hitPointsCurrent+newMax-oldMax));const compatible=previous.epicBoon?.id===next.epicBoon?.id?state:withoutRogueEpicState(state);return validateRogueState(next,{...(next.level<20?resetRogueStrokeOfLuck(compatible):compatible),hitPointsCurrent:hp,spentHitDice:Math.min(next.level,state.spentHitDice)});}
export function rogueTraits(input:GuidedRogueInput,sheet:CalculatedRogue):TraitCollection{
 const trait=(id:string,title:string,summary:string,details:readonly string[],automation:CharacterTrait['automation']='manual',group:CharacterTrait['group']='class',source='Pícaro'):CharacterTrait=>({id,title,summary,details,automation,group,source,...(group==='class'?{level:1}:{})});
 const traits:CharacterTrait[]=[trait('rogue:expertise','Pericia','Dobla la competencia en las dos habilidades iniciales elegidas.',input.expertiseSkills.slice(0,2).map(s=>SKILL_NAMES[s]),'calculated'),trait('rogue:sneak_attack','Ataque furtivo',`${sheet.sneakAttackDice}d6 adicional una vez por turno.`,['Impacto con arma a distancia o de Sutileza; ventaja o aliado no incapacitado a 5 pies del objetivo sin desventaja. Confirma la condición y el límite por turno. Mismo tipo de daño; duplica dados en crítico.'],'partial'),trait('rogue:cant','Jerga de ladrones','Conoce la Jerga de ladrones y un idioma adicional.',sheet.languages,'calculated'),trait('rogue:mastery','Maestría con armas','Dos armas competentes; pueden cambiarse tras descanso largo.',input.weaponMasteries.map(w=>`${WEAPONS[w].name} · ${WEAPONS[w].mastery}: ${MASTERY_EXPLANATIONS[WEAPONS[w].mastery]}`),'partial'),trait('rogue:training','Competencias','Salvaciones DES e INT; armas sencillas y marciales de Sutileza o Ligera; armaduras ligeras.',[...sheet.origin.tools].map(t=>TOOL_NAMES[t]),'calculated')];
 for(const [level,c] of [[4,input.level4Improvement],[8,input.level8Improvement],[10,input.level10Improvement],[12,input.level12Improvement],[16,input.level16Improvement],[19,input.level19Feat]] as const){if(c)traits.push({...trait(`rogue:level${level}:feat`,c.mode==='feat'?ALTERNATIVE_FEATS[c.feat!]:'Mejora de característica',c.mode==='feat'?ALTERNATIVE_FEAT_DESCRIPTIONS[c.feat!]:'Aumentos de característica aplicados a la hoja.',[`Elección de nivel ${level}.`],c.mode==='feat'?'partial':'calculated','feats'),level});}
 if(sheet.cunningStrike)traits.push({...trait('rogue:cunning_strike','Golpe astuto',`Intercambia dados de Ataque furtivo por efectos. CD ${sheet.cunningStrikeDC}.`,rogueCunningStrikeOptions(sheet).map(id=>ROGUE_CUNNING_STRIKES[id]).map(rule=>`${rule.name}: ${rule.description}`),'partial'),level:5});
 if(sheet.uncannyDodge)traits.push({...trait('rogue:uncanny_dodge','Esquiva asombrosa','Reacción: reduce a la mitad el daño de un ataque que te impacte de un atacante que puedas ver.',['Redondea hacia abajo. Confirma la reacción y aplica manualmente el daño resultante a tus PG. No se aplica a cualquier daño ni a una salvación.']),level:5});
 if(input.level>=6)traits.push({...trait('rogue:expertise6','Pericia adicional','Dobla la competencia en otras dos habilidades competentes.',input.expertiseSkills.slice(2).map(s=>SKILL_NAMES[s]),'calculated'),level:6});
 if(sheet.evasion)traits.push({...trait('rogue:evasion','Evasión','En una salvación de Destreza que permita reducir el daño a la mitad: éxito, ningún daño; fallo, mitad del daño.',['No se aplica si estás Incapacitado. El jugador ajusta los PG según corresponda.']),level:7});
 if(sheet.reliableTalent)traits.push({...trait('rogue:reliable_talent','Talento fiable','Puedes tratar un resultado de d20 inferior a 10 como un 10 en pruebas que utilicen una competencia de habilidad o herramienta.',['La hoja muestra el mínimo en las tiradas de habilidades competentes y conserva el dado original. Para herramientas, aplica el mínimo al resolver la prueba en mesa. No se aplica a salvaciones, ataques ni pruebas sin competencia.'],'partial'),level:7});
 if(sheet.cunningAction)traits.push({...trait('rogue:cunning_action','Acción astuta','Correr, Destrabarse o Esconderse como acción adicional.',['Decide y resuelve la acción durante tu turno.']),level:2});
 if(sheet.steadyAim)traits.push({...trait('rogue:steady_aim','Puntería firme','Ventaja en el siguiente ataque del turno como acción adicional.',['Solo si todavía no te has movido en ese turno; tu velocidad pasa a 0 hasta que termine. Usa el modo Ventaja en el siguiente ataque y restablécelo después.']),level:3});
 if(sheet.fastHands)traits.push({...trait('rogue:fast_hands','Manos rápidas','Juego de manos o uso de objetos como acción adicional.',['Prueba de Destreza (Juego de manos) para abrir cerraduras o desactivar trampas con herramientas de ladrón, o hurtar. También puedes Utilizar o emplear la acción Magia para activar un objeto mágico que la requiera.'],'manual','subclass','Ladrón'),level:3});
 if(sheet.secondStoryWork)traits.push({...trait('rogue:second_story_work','Trabajo en las alturas','Velocidad de escalada igual a la velocidad y salto opcional con Destreza.',['Puedes calcular las distancias de salto con Destreza en lugar de Fuerza. Sigue respetando el movimiento disponible.'],'calculated','subclass','Ladrón'),level:3});
 if(sheet.improvedCunningStrike)traits.push({...trait('rogue:improved_cunning_strike','Golpe astuto mejorado','Aplica hasta dos efectos distintos de Golpe astuto, pagando el coste de cada uno.',['Los costes se descuentan antes de duplicar dados por crítico.'],'partial'),level:11});
 if(sheet.useMagicDevice)traits.push({...trait('rogue:use_magic_device','Uso de objetos mágicos','Cuatro vinculaciones; d6 para conservar cargas; uso de cualquier pergamino con Inteligencia.',['Con un 6 no gastas las cargas de la propiedad utilizada.','Trucos y conjuros de nivel 1 sin prueba; niveles 2–9: INT (Arcanos), CD 10 + nivel. Si fallas, el pergamino se destruye.','Las ayudas de tirada están en Equipo; confirma el gasto o destrucción manualmente.'],'partial','subclass','Ladrón'),level:13});
 if(sheet.deviousStrikes)traits.push({...trait('rogue:devious_strikes','Golpes arteros','Tres efectos de Golpe astuto con costes distintos: 2d6, 6d6 y 3d6.',['daze','knockout','obscure'].map(id=>{const rule=ROGUE_CUNNING_STRIKES[id as RogueCunningStrikeId];return `${rule.name} (−${rule.cost}d6): ${rule.description}`;}),'partial'),level:14});
 if(sheet.slipperyMind)traits.push({...trait('rogue:slippery_mind','Mente escurridiza','Competencia en las salvaciones de Sabiduría y Carisma.',['Se añade el bonificador de competencia a ambas salvaciones; no se aplica a pruebas de característica.'],'calculated'),level:15});
 if(sheet.supremeSneak)traits.push({...trait('rogue:supreme_sneak','Sigilo supremo','Desbloquea Ataque sigiloso como efecto de Golpe astuto por 1d6.',[ROGUE_CUNNING_STRIKES.stealth.description],'partial','subclass','Ladrón'),level:9});
 if(sheet.thiefReflexes)traits.push({...trait('rogue:thief_reflexes','Reflejos de ladrón','Dos turnos en la primera ronda: iniciativa original e iniciativa −10.',['La hoja muestra ambos valores tras la misma tirada; gestiona los turnos en mesa.'],'partial','subclass','Ladrón'),level:17});
 if(sheet.elusive)traits.push({...trait('rogue:elusive','Escurridizo','Los ataques contra ti no pueden tener ventaja salvo si estás Incapacitado.',['Aplica la regla a las tiradas de los enemigos en mesa.']),level:18});
 if(sheet.strokeOfLuck)traits.push({...trait('rogue:stroke_of_luck','Golpe de suerte','Convierte el dado de una prueba de d20 fallida en 20, una vez por descanso corto o largo.',['Confirma el fallo en mesa. Conserva el dado original y suma el modificador al 20; un ataque pasa a crítico. Para tiradas externas registra el uso manualmente.'],'partial'),level:20});
 if(input.epicBoon)traits.push({...trait('rogue:epic_boon',EPIC_BOONS[input.epicBoon.id],EPIC_BOON_EXPLANATIONS[input.epicBoon.id],[`+1 a ${{strength:'Fuerza',dexterity:'Destreza',constitution:'Constitución',intelligence:'Inteligencia',wisdom:'Sabiduría',charisma:'Carisma'}[input.epicBoon.ability]} (máx. 30).`],'partial','feats'),level:19});
 traits.push(trait('rogue:species',SPECIES_NAMES[input.species],SPECIES_TRAIT_EXPLANATIONS[input.species]??'Rasgos de especie.',[],'partial','species',SPECIES_NAMES[input.species]));
 const bg=BACKGROUNDS[input.background];traits.push(trait('rogue:origin:background','Dote de trasfondo',ORIGIN_FEAT_EXPLANATIONS[bg.feat]??bg.feat,[],'partial','feats',bg.name));if(sheet.origin.humanFeat)traits.push(trait('rogue:origin:human',sheet.origin.humanFeat,ORIGIN_FEAT_EXPLANATIONS[input.humanFeat!]??'Dote de origen.',[],'partial','feats','Humano'));
 return {traits,pendingAutomation:['Límites por turno, impactos y efectos sobre objetivos se resuelven en mesa.']};
}

/** Recursos épicos: el jugador confirma las circunstancias en mesa. */
export function resetRogueEpicFate(state:RogueState):RogueState{const {epicFateUsed,...rest}=state;void epicFateUsed;return rest;}
export function withoutRogueEpicState(state:RogueState):RogueState{const {epicFateUsed,epicProwessUsed,epicNightDark,...rest}=state;void epicFateUsed;void epicProwessUsed;void epicNightDark;return rest;}
export function rollRogueEpicFate(input:GuidedRogueInput,state:RogueState,draw:(sides:number)=>number=rollDie){validateRogueState(input,state);if(input.epicBoon?.id!=='fate'||state.epicFateUsed)throw new RangeError('Destino no disponible');const dice=[draw(4),draw(4)];if(dice.some(d=>!Number.isInteger(d)||d<1||d>4))throw new RangeError('Dado inválido');return {state:{...state,epicFateUsed:true as const},dice,total:dice[0]!+dice[1]!};}
export function setRogueEpicFlag(input:GuidedRogueInput,state:RogueState,key:'epicProwessUsed'|'epicNightDark',active:boolean):RogueState{validateRogueState(input,state);if(input.epicBoon?.id!==(key==='epicProwessUsed'?'combat_prowess':'night_spirit')||typeof active!=='boolean'||key==='epicProwessUsed'&&active&&state.epicProwessUsed)throw new RangeError('Beneficio no disponible');const next={...state};if(active)next[key]=true;else delete next[key];return next;}
export function rogueIrresistibleDamage(sheet:CalculatedRogue,chosen:number):number{return sheet.epicBoon?.id==='irresistible_offense'&&chosen===20?sheet.abilityScores[sheet.epicBoon.ability]:0;}

/** Golpe de suerte: el jugador confirma el fallo, el motor controla el uso común. */
export function resetRogueStrokeOfLuck(state:RogueState):RogueState{const {strokeOfLuckUsed,...rest}=state;void strokeOfLuckUsed;return rest;}
export function consumeRogueStrokeOfLuck(input:GuidedRogueInput,state:RogueState):RogueState{
 validateRogueState(input,state);if(input.level!==20||state.strokeOfLuckUsed)throw new RangeError('Golpe de suerte no disponible');return {...state,strokeOfLuckUsed:true};
}
export function applyRogueStrokeOfLuck(input:GuidedRogueInput,state:RogueState,chosen:number,modifier:number){
 integer(chosen,1,19,'Dado original');integer(modifier,-10000,10000,'Modificador');return {state:consumeRogueStrokeOfLuck(input,state),originalDie:chosen,effectiveDie:20 as const,total:20+modifier};
}
