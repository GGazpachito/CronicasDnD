import {optionalExhaustion,exhaustionAfterRest,ensureExhaustionRestAllowed,type ExhaustionState} from './exhaustion';
/** Paso 160 · Bárbaro niveles 1–20 auditado. SRD 5.2.1, pp. 28–30. */
import {ABILITIES,abilityModifiers,type Ability} from './abilities';
import {SKILLS,SKILL_ABILITIES,calculateSkillBonuses,calculateSavingThrows,type Skill} from './proficiencies';
import {calculateCharacterOrigin,type CharacterOriginSelection} from './character-origin';
import {barbarianInventory,type BarbarianInventoryInput} from './barbarian-inventory';
import {barbarianProgression,BARBARIAN_IMPLEMENTED_MAX_LEVEL,BARBARIAN_SUBCLASS} from './barbarian-progression';
import {validateLevelHitPointRolls} from './level-hit-points';
import {rollDie} from './dice';
import {validateCharacterProfile,type CharacterProfile} from './character-profile';
import {validateCompanionSheets,type CompanionSheet} from './companions';
import {equippedArmor,hasEquippedShield} from './inventory';
import {ARMORS,calculateArmorClass} from './defense';
import {collectMagicWardBonuses} from './magic-wards';
import {collectDamageDefenses} from './damage-defenses';
import {basicEquippedWeaponProfiles,type SheetAttackProfile} from './basic-weapon-profile';
import {WEAPON_STATS} from './attacks';
import {WEAPONS,type WeaponId} from './martial';
import {MASTERY_EXPLANATIONS,EPIC_BOON_EXPLANATIONS} from './rules-explanations';
import {combineD20Sources,rollD20,type D20Mode} from './d20';
import type {IncomingDamageType} from './incoming';
import type {RuleAdvisory} from './rule-advisories';
import type {TraitCollection,CharacterTrait} from './traits';
import {BACKGROUNDS,SPECIES_NAMES} from './guided';
import {TOOL_NAMES,validateHumanOriginFeat} from './origin-feats';
import {grantsFromMagicInitiate} from './origin-magic';
import {ALTERNATIVE_FEATS,ALTERNATIVE_FEAT_DESCRIPTIONS} from './feats';
import {applyLevel19Choice,type Level19Choice} from './level19-feats';
import {EPIC_BOONS} from './epic-boons';
import {applyFighterAbilityImprovement,type FighterAbilityImprovement} from './progression';
export const BARBARIAN_SKILL_OPTIONS=['animal_handling','athletics','intimidation','nature','perception','survival'] as const satisfies readonly Skill[];
export const BARBARIAN_MASTERY_OPTIONS=(Object.keys(WEAPONS) as WeaponId[]).filter(id=>WEAPON_STATS[id].kind==='melee');
export type GuidedBarbarianInput=CharacterOriginSelection & BarbarianInventoryInput & Readonly<{
 classId:'barbarian';level:1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20;epicBoon?:Level19Choice['epicBoon'];level19Feat?:FighterAbilityImprovement;level4Improvement?:FighterAbilityImprovement;level8Improvement?:FighterAbilityImprovement;level12Improvement?:FighterAbilityImprovement;level16Improvement?:FighterAbilityImprovement;name:string;levelHitPointRolls?:readonly number[];subclass?:'berserker';primalSkill?:Skill;barbarianSkills:readonly Skill[];weaponMasteries:readonly WeaponId[];profile?:CharacterProfile;companions?:readonly CompanionSheet[];
}>;
export function barbarianPrimalProficiencyOptions(input:GuidedBarbarianInput):readonly Skill[]{
 const trained=calculateCharacterOrigin(input,input.level,input.barbarianSkills,[]).skills;
 const recommended=BARBARIAN_SKILL_OPTIONS.filter(skill=>!trained.has(skill));
 return recommended.length?recommended:SKILLS.filter(skill=>!trained.has(skill));
}
export type BarbarianDeathMarks=Readonly<{successes:readonly [boolean,boolean,boolean];failures:readonly [boolean,boolean,boolean]}>;
export type BarbarianState=ExhaustionState & Readonly<{hitPointsCurrent:number;temporaryHitPoints:number;spentHitDice:number;heroicInspiration:boolean;manualDeathMarks?:BarbarianDeathMarks;rageRemaining:number;rageActive:boolean;relentlessDC?:number;relentlessPending?:true;intimidatingPresenceUsed?:true;persistentRageUsed?:true;epicFateUsed?:true;epicProwessUsed?:true;epicNightDark?:true}>;
export type BarbarianSnapshot=Readonly<{schemaVersion:8;ruleset:'dnd-2024';input:GuidedBarbarianInput;barbarianState:BarbarianState}>;
const DAMAGE_NAMES:Record<IncomingDamageType,string>={acid:'Ácido',bludgeoning:'Contundente',cold:'Frío',fire:'Fuego',force:'Fuerza',lightning:'Relámpago',necrotic:'Necrótico',piercing:'Perforante',poison:'Veneno',psychic:'Psíquico',radiant:'Radiante',slashing:'Cortante',thunder:'Trueno'};
const advisory=(id:string,summary:string,explanation:string):RuleAdvisory=>({id:'barbarian:'+id,summary,explanation,source:'SRD 5.2.1'});
export function defaultBarbarianInput():GuidedBarbarianInput{return {classId:'barbarian',level:1,name:'',background:'soldier',species:'human',assignedAbilities:{strength:15,dexterity:14,constitution:13,intelligence:8,wisdom:12,charisma:10},abilityGenerationMethod:'standard_array',increaseMode:'two_plus_one',plusTwoAbility:'strength',plusOneAbility:'constitution',barbarianSkills:['nature','survival'],weaponMasteries:['greataxe','handaxe'],equipmentChoice:'equipment',backgroundEquipment:{startingPackage:'a',gamingSet:'dice_set'},humanSize:'medium',humanSkill:'perception',humanFeat:'alert'};}
export function calculateBarbarian(input:GuidedBarbarianInput,state?:Pick<BarbarianState,'rageActive'|'hitPointsCurrent'|'epicNightDark'>,dangerSenseEnabled=true){
 if(!input||typeof input!=='object'||input.classId!=='barbarian'||(!Number.isInteger(input.level)||input.level<1||input.level>BARBARIAN_IMPLEMENTED_MAX_LEVEL))throw new RangeError('Bárbaro: nivel no implementado');
 if(typeof input.name!=='string'||!input.name.trim()||input.name.length>120)throw new RangeError('Introduce un nombre válido');
 if(!Array.isArray(input.barbarianSkills)||input.barbarianSkills.length!==2||new Set(input.barbarianSkills).size!==2||input.barbarianSkills.some(s=>!SKILLS.includes(s)))throw new RangeError('Elige dos habilidades distintas');
 if(!Array.isArray(input.weaponMasteries)||input.weaponMasteries.length!==barbarianProgression(input.level).masteryMaximum||new Set(input.weaponMasteries).size!==input.weaponMasteries.length||input.weaponMasteries.some(w=>!BARBARIAN_MASTERY_OPTIONS.includes(w)))throw new RangeError(`Elige ${barbarianProgression(input.level).masteryMaximum} maestrías distintas de armas cuerpo a cuerpo`);
 if(input.profile!==undefined)validateCharacterProfile(input.profile);
 if(input.companions!==undefined)validateCompanionSheets(input.companions);
 validateLevelHitPointRolls(input.level,input.levelHitPointRolls,12);
 const baseOrigin=calculateCharacterOrigin(input,input.level,input.barbarianSkills,[]);
 if(input.level>=3){if(input.subclass!==BARBARIAN_SUBCLASS.id)throw new RangeError('Elige Senda del Berserker');if(!input.primalSkill||!barbarianPrimalProficiencyOptions(input).includes(input.primalSkill))throw new RangeError('Conocimiento primigenio requiere una habilidad aún no competente de la lista disponible');}
 else if(input.subclass!==undefined||input.primalSkill!==undefined)throw new RangeError('Subclase y Conocimiento primigenio requieren nivel 3');
 const origin=input.primalSkill?{...baseOrigin,skills:new Set([...baseOrigin.skills,input.primalSkill])}:baseOrigin;
 const progression=barbarianProgression(input.level);
 if(input.level<19&&(input.epicBoon!==undefined||input.level19Feat!==undefined))throw new RangeError('Elección de nivel 19 no disponible');
 if(input.level>=19&&((input.epicBoon!==undefined)===(input.level19Feat!==undefined)||input.epicBoon===null||input.level19Feat===null))throw new RangeError('Elige exclusivamente un beneficio épico u otra dote de nivel 19');
 const improvements=[[4,input.level4Improvement],[8,input.level8Improvement],[12,input.level12Improvement],[16,input.level16Improvement],[19,input.level19Feat]] as const;
 const prior:FighterAbilityImprovement[]=[];
 for(const [level,choice] of improvements){
  if(input.level<level){if(choice!==undefined)throw new RangeError(`Mejora de nivel ${level} no disponible`);continue;}
  if(level===19&&input.epicBoon){origin.scores=applyLevel19Choice(origin.scores,{epicBoon:input.epicBoon},{classId:'barbarian',otherFeats:prior});continue;}
  if(!choice)throw new RangeError(`Elige una mejora de característica o dote de nivel ${level}`);
  const humanFeat=input.species==='human'?input.humanFeat:undefined;
  origin.scores=applyFighterAbilityImprovement(origin.scores,choice,level,{classId:'barbarian',backgroundFeat:origin.backgroundFeat,humanFeat,humanMagicList:humanFeat==='magic_initiate'?input.humanFeatDetails?.magicInitiate?.list:undefined,otherFeats:prior});
  if(choice.mode==='feat'){
   if(choice.feat==='alert')origin.initiativeBonus=progression.proficiencyBonus;
   if(choice.feat==='skilled'||choice.feat==='magic_initiate'){
    const selected=validateHumanOriginFeat(choice.feat,choice.details,input.level);
    for(const skill of selected.skillProficiencies){if(origin.skills.has(skill))origin.warnings.push('Competencia repetida: '+skill+'. No se suma dos veces.');origin.skills.add(skill);}
    for(const tool of selected.toolProficiencies){if(origin.tools.has(tool))origin.warnings.push('Competencia repetida: '+TOOL_NAMES[tool]+'. No se suma dos veces.');origin.tools.add(tool);}
    if(selected.magicInitiate)origin.spells.push(...grantsFromMagicInitiate(selected.magicInitiate,'level_feat').map(grant=>({...grant,sourceInstance:`nivel ${level}`})));
   }
  }
  prior.push(choice);
 }
 if(input.level===20)origin.scores={...origin.scores,strength:Math.max(origin.scores.strength,Math.min(25,origin.scores.strength+4)),constitution:Math.max(origin.scores.constitution,Math.min(25,origin.scores.constitution+4))};
 const scores=origin.scores,mods=abilityModifiers(scores),pb=progression.proficiencyBonus;
 const inventory=barbarianInventory(input),armor=equippedArmor(inventory),shield=hasEquippedShield(inventory);
 const heavyArmor=armor!==null&&ARMORS[armor].type==='heavy';
 const rageActive=state?.rageActive===true&&state.hitPointsCurrent>0&&!heavyArmor;
 const magicBonuses=collectMagicWardBonuses(inventory.magicItems);
 const magicAC=magicBonuses.reduce((sum,b)=>sum+b.armorClass,0),magicSave=magicBonuses.reduce((sum,b)=>sum+b.savingThrows,0);
 const useUnarmoredFormula=!armor&&mods.constitution>=0;
 const ac=calculateArmorClass({strengthScore:scores.strength,dexterityScore:heavyArmor?10:scores.dexterity,armor,shieldEquipped:shield,shieldTrained:true,additionalBonus:magicAC,...(useUnarmoredFormula?{alternateFormula:{id:'barbarian:unarmored',base:10+mods.constitution,addDexterity:true,dexterityCap:null}}:{})});
 const trainedSaves=new Set<Ability>(['strength','constitution']);
 const savingThrowBonuses={...calculateSavingThrows(scores,input.level,{savingThrows:[...trainedSaves]})};for(const ability of ABILITIES)savingThrowBonuses[ability]+=magicSave;
 const skillBonuses=calculateSkillBonuses(scores,input.level,{skills:[...origin.skills]});
 const skillModes=Object.fromEntries(SKILLS.map(skill=>[skill,heavyArmor&&(['strength','dexterity'] as readonly Ability[]).includes(SKILL_ABILITIES[skill])||skill==='stealth'&&ac.stealthDisadvantageFromArmor?'disadvantage':rageActive&&SKILL_ABILITIES[skill]==='strength'?'advantage':'normal'])) as Record<Skill,D20Mode>;
 const abilityCheckModes=Object.fromEntries(ABILITIES.map(a=>[a,heavyArmor&&(a==='strength'||a==='dexterity')?'disadvantage':rageActive&&a==='strength'?'advantage':'normal'])) as Record<Ability,D20Mode>;
 const dangerSense=input.level>=2&&dangerSenseEnabled&&state?.hitPointsCurrent!==0;
 const saveModes={...abilityCheckModes,dexterity:dangerSense?(heavyArmor?'normal':'advantage'):abilityCheckModes.dexterity} as Record<Ability,D20Mode>;
 const warnings:RuleAdvisory[]=origin.warnings.map((w,i)=>advisory('origin:'+i,'Competencia o dote de origen',w));
 if(input.barbarianSkills.some(s=>!(BARBARIAN_SKILL_OPTIONS as readonly Skill[]).includes(s)))warnings.push(advisory('skills','Habilidad fuera de la lista recomendada','El SRD contempla dos habilidades de la lista de Bárbaro; excepción de mesa.'));
 if(input.primalSkill&&!(BARBARIAN_SKILL_OPTIONS as readonly Skill[]).includes(input.primalSkill))warnings.push(advisory('primal_skill','Competencia alternativa de Conocimiento primigenio','Todas las habilidades de la lista de Bárbaro ya eran competentes; excepción de mesa.'));
 if(heavyArmor)warnings.push(advisory('armor','Armadura pesada sin entrenamiento','No puedes entrar en Furia ni lanzar conjuros; desventaja en pruebas, salvaciones y ataques de Fuerza o Destreza.'));
 if(ac.heavyArmorStrengthRequirementUnmet)warnings.push(advisory('strength','Requisito de Fuerza de la armadura','Velocidad reducida 10 pies.'));
 const grants=collectDamageDefenses({species:input.species,inventory});
 const damageImmunities=[...new Set(grants.filter(g=>g.kind==='immunity').map(g=>DAMAGE_NAMES[g.damageType]))];
 const epicNightActive=input.epicBoon?.id==='night_spirit'&&state?.epicNightDark===true;
 const damageResistances=[...new Set([...(epicNightActive?Object.entries(DAMAGE_NAMES).filter(([id])=>id!=='psychic'&&id!=='radiant').map(([,name])=>name):[]),...grants.filter(g=>g.kind==='resistance').map(g=>DAMAGE_NAMES[g.damageType]),...(rageActive?['Contundente','Perforante','Cortante']:[])])].filter(name=>!damageImmunities.includes(name));
 const mindlessRage=input.level>=6;
 const feralInstinct=input.level>=7;
 const initiativeModeSources:readonly D20Mode[]=[...(feralInstinct?['advantage' as const]:[]),...(heavyArmor?['disadvantage' as const]:[])];
 const speedFeet=Math.max(0,origin.speedFeet+(input.level>=5&&!heavyArmor?10:0)-(ac.heavyArmorStrengthRequirementUnmet?10:0));
 const maximumHitPoints=Math.max(1,12+mods.constitution)+(input.levelHitPointRolls??Array<number>(input.level-1).fill(7)).reduce((sum,roll)=>sum+Math.max(1,roll+mods.constitution),0)+origin.bonusHitPointsPerLevel*input.level;
 return {level:input.level,abilityScores:scores,abilityModifiers:mods,proficiencyBonus:pb,skillBonuses,savingThrowBonuses,trainedSkills:origin.skills,trainedSaves,skillModes,saveModes,abilityCheckModes,dangerSense,recklessAttack:input.level>=2,frenzy:input.level>=3,primalKnowledge:input.level>=3,subclass:input.subclass,brutalStrike:input.level>=9,retaliation:input.level>=10,relentlessRage:input.level>=11,improvedBrutalStrike:input.level>=13,intimidatingPresence:input.level>=14,persistentRage:input.level>=15,indomitableMight:input.level>=18,primalChampion:input.level===20,epicBoon:input.epicBoon,epicNightActive,truesightFeet:input.epicBoon?.id==='truesight'?60:0,brutalDamageDice:input.level>=17?2:input.level>=9?1:0,brutalEffectMaximum:input.level>=17?2:input.level>=9?1:0,intimidatingPresenceDC:8+mods.strength+pb,
  initiative:mods.dexterity+origin.initiativeBonus,initiativeMode:combineD20Sources(...initiativeModeSources),initiativeModeSources,mindlessRage,feralInstinct,instinctivePounceFeet:feralInstinct?Math.floor(speedFeet/2):0,armorClass:ac.value,armorDescription:(useUnarmoredFormula?'Defensa sin armadura: 10 + DES + CON':armor?'Armadura equipada':'10 + DES')+(shield?' · escudo':'')+(magicAC?' · mejoras mágicas':''),
  maximumHitPoints,hitDice:{total:input.level,die:12 as const},speedFeet,attacksPerAction:input.level>=5?2:1,masteryMaximum:progression.masteryMaximum,level4Improvement:input.level4Improvement,level8Improvement:input.level8Improvement,level12Improvement:input.level12Improvement,level16Improvement:input.level16Improvement,size:origin.size,
  inventory,heavyArmor,rageActive,rageMaximum:progression.rageMaximum,rageDamage:progression.rageDamage,spellcastingBlocked:rageActive||heavyArmor,weaponMasteries:input.weaponMasteries,origin,spells:origin.spells,damageImmunities,damageResistances,conditionImmunities:mindlessRage&&rageActive?['Hechizado','Asustado']:[] as string[],advisories:warnings};
}
export type CalculatedBarbarian=ReturnType<typeof calculateBarbarian>;
/** La Furia se aplica después de elegir la característica real del ataque, incluso al arrojar un arma. */
export function barbarianRageDamageBonus(sheet:CalculatedBarbarian,ability:Ability){return sheet.rageActive&&ability==='strength'?sheet.rageDamage:0;}
export function barbarianAttackProfiles(sheet:CalculatedBarbarian,finesseDex:Readonly<Record<string,boolean>>={}):readonly SheetAttackProfile[]{
 const mods=sheet.abilityModifiers,pb=sheet.proficiencyBonus,mode:D20Mode=sheet.heavyArmor?'disadvantage':'normal';
 const profiles=basicEquippedWeaponProfiles(sheet.inventory,sheet.abilityScores,pb,true).map(profile=>{
  const stats=WEAPON_STATS[profile.weaponId];
  const ability=stats.finesse?(finesseDex[profile.selectionId]?'dexterity':'strength'):profile.ability;
  const mastery=sheet.weaponMasteries.includes(profile.weaponId)?WEAPONS[profile.weaponId].mastery:undefined;
  const heavyRequirement=!!stats.heavy&&sheet.abilityScores[stats.kind==='melee'?'strength':'dexterity']<13;
  return {...profile,ability,attackBonus:mods[ability]+pb+profile.magicEnhancement,damageBonus:mods[ability]+profile.magicEnhancement,attackMode:heavyRequirement?'disadvantage':mode,
   notes:[...profile.notes,...(heavyRequirement?['Arma pesada: desventaja por no alcanzar la puntuación requerida de 13.']:[]),...(mastery?[`Maestría ${mastery}: ${MASTERY_EXPLANATIONS[mastery]}`,...(mastery==='Topple'?[`CD ${8+pb+mods[ability]} de Constitución.`]:[])]:[])]};
 });
 return [{selectionId:'barbarian:unarmed',weaponId:'unarmed',name:'Golpe sin armas',ability:'strength',trained:true,attackBonus:mods.strength+pb,damageBonus:mods.strength,damageDice:null,fixedDamage:1,magicEnhancement:0,attackMode:mode,notes:[`Agarre o empujón: CD ${8+pb+mods.strength}.`]},...profiles];
}
const INPUT_KEYS=['classId','level','name','background','species','assignedAbilities','abilityGenerationMethod','increaseMode','plusTwoAbility','plusOneAbility','barbarianSkills','weaponMasteries','equipmentChoice','backgroundEquipment','inventoryActions','backgroundMagicInitiate','humanSkill','humanFeat','humanFeatDetails','humanSize','elfLineage','elfSenseSkill','elfSpellAbility','profile','companions','levelHitPointRolls','subclass','primalSkill','level4Improvement','level8Improvement','level12Improvement','level16Improvement','epicBoon','level19Feat'];
function record(raw:unknown,label:string):Record<string,unknown>{if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new RangeError(label+' inválido');return raw as Record<string,unknown>;}
function onlyKeys(raw:Record<string,unknown>,keys:readonly string[],label:string){if(Object.keys(raw).some(k=>!keys.includes(k)))throw new RangeError(label+' contiene campos desconocidos');}
function integer(n:unknown,min:number,max:number,label:string):number{if(typeof n!=='number'||!Number.isSafeInteger(n)||n<min||n>max)throw new RangeError(label+' inválido');return n;}
export function initialBarbarianState(input:GuidedBarbarianInput):BarbarianState{const sheet=calculateBarbarian(input);return {hitPointsCurrent:sheet.maximumHitPoints,temporaryHitPoints:0,spentHitDice:0,heroicInspiration:input.species==='human',rageRemaining:sheet.rageMaximum,rageActive:false};}
export function validateBarbarianState(input:GuidedBarbarianInput,raw:unknown):BarbarianState{
 const s=record(raw,'Estado del Bárbaro'),sheet=calculateBarbarian(input);
 onlyKeys(s,['exhaustion','hitPointsCurrent','temporaryHitPoints','spentHitDice','heroicInspiration','manualDeathMarks','rageRemaining','rageActive','incapacitated','relentlessDC','relentlessPending','intimidatingPresenceUsed','persistentRageUsed','epicFateUsed','epicProwessUsed','epicNightDark'],'Estado del Bárbaro');optionalExhaustion(s.exhaustion);
 integer(s.hitPointsCurrent,0,sheet.maximumHitPoints,'PG actuales');integer(s.temporaryHitPoints,0,9999,'PG temporales');integer(s.spentHitDice,0,input.level,'Dados de golpe gastados');integer(s.rageRemaining,0,sheet.rageMaximum,'Usos de Furia');
 for(const field of ['heroicInspiration','rageActive'])if(typeof s[field]!=='boolean')throw new RangeError(field+' inválido');
 if(s.incapacitated!==undefined&&typeof s.incapacitated!=='boolean')throw new RangeError('Estado antiguo de incapacidad inválido');
 if(s.rageActive&&(s.hitPointsCurrent===0||sheet.heavyArmor))throw new RangeError('Furia activa incompatible con el estado');
 if(input.level<11&&(s.relentlessDC!==undefined||s.relentlessPending!==undefined))throw new RangeError('Furia implacable requiere nivel 11');
 if(s.relentlessDC!==undefined&&(integer(s.relentlessDC,10,1000000,'CD de Furia implacable')-10)%5!==0)throw new RangeError('CD de Furia implacable inválida');
 if(s.relentlessPending!==undefined&&(s.relentlessPending!==true||s.hitPointsCurrent!==0||s.rageActive||sheet.heavyArmor))throw new RangeError('Furia implacable pendiente incompatible con el estado');
 if(s.intimidatingPresenceUsed!==undefined&&(input.level<14||s.intimidatingPresenceUsed!==true))throw new RangeError('Uso de Presencia intimidatoria inválido');
 if(s.persistentRageUsed!==undefined&&(input.level<15||s.persistentRageUsed!==true))throw new RangeError('Uso de Furia persistente inválido');
 for(const [key,boon] of [['epicFateUsed','fate'],['epicProwessUsed','combat_prowess'],['epicNightDark','night_spirit']] as const)if(s[key]!==undefined&&(s[key]!==true||input.epicBoon?.id!==boon))throw new RangeError('Estado de beneficio épico inválido');
 if(s.manualDeathMarks!==undefined){const marks=record(s.manualDeathMarks,'Salvaciones de muerte');onlyKeys(marks,['successes','failures'],'Salvaciones de muerte');for(const key of ['successes','failures'])if(!Array.isArray(marks[key])||(marks[key] as unknown[]).length!==3||(marks[key] as unknown[]).some(v=>typeof v!=='boolean'))throw new RangeError('Salvaciones de muerte inválidas');}
 // Campo legado del paso 152: se acepta en lectura, pero no se conserva.
 const {incapacitated,...current}=s;void incapacitated;return current as unknown as BarbarianState;
}
export function validateBarbarianSnapshot(raw:unknown):BarbarianSnapshot{
 const s=record(raw,'Guardado');onlyKeys(s,['schemaVersion','ruleset','input','barbarianState'],'Guardado');
 if(s.schemaVersion!==8||s.ruleset!=='dnd-2024')throw new RangeError('Esquema de Bárbaro no válido');
 const input=record(s.input,'Elecciones');onlyKeys(input,INPUT_KEYS,'Elecciones del Bárbaro');const state=validateBarbarianState(input as unknown as GuidedBarbarianInput,s.barbarianState);
 return JSON.parse(JSON.stringify({...s,barbarianState:state})) as BarbarianSnapshot;
}
export function makeBarbarianSnapshot(input:GuidedBarbarianInput,state:BarbarianState):BarbarianSnapshot{return validateBarbarianSnapshot({schemaVersion:8,ruleset:'dnd-2024',input,barbarianState:state});}
export function startBarbarianRage(input:GuidedBarbarianInput,state:BarbarianState):BarbarianState{
 validateBarbarianState(input,state);if(state.rageActive||state.hitPointsCurrent===0||calculateBarbarian(input).heavyArmor)throw new RangeError('No puedes activar Furia en este estado');
 return {...state,rageActive:true};
}
export function endBarbarianRage(input:GuidedBarbarianInput,state:BarbarianState):BarbarianState{validateBarbarianState(input,state);return {...withoutRelentlessPending(state),rageActive:false};}
export function adjustBarbarianRageUses(input:GuidedBarbarianInput,state:BarbarianState,delta:-1|1):BarbarianState{validateBarbarianState(input,state);if(delta!==-1&&delta!==1)throw new RangeError('Ajuste de Furia inválido');return {...state,rageRemaining:integer(state.rageRemaining+delta,0,barbarianProgression(input.level).rageMaximum,'Usos de Furia')};}
export function adjustBarbarianHealth(input:GuidedBarbarianInput,state:BarbarianState,delta:number,temporary=false):BarbarianState{
 const sheet=calculateBarbarian(input);integer(delta,-100000,100000,'Variación de PG');validateBarbarianState(input,state);
 if(temporary)return {...state,temporaryHitPoints:Math.max(0,Math.min(9999,state.temporaryHitPoints+delta))};
 if(delta>=0){
  const hitPointsCurrent=Math.min(sheet.maximumHitPoints,state.hitPointsCurrent+delta);
  const healed=hitPointsCurrent>state.hitPointsCurrent;
  return {...(healed?withoutBarbarianDeathMarks(withoutRelentlessPending(state)):state),hitPointsCurrent};
 }
 const absorbed=Math.min(-delta,state.temporaryHitPoints),hitPointsCurrent=Math.max(0,state.hitPointsCurrent+delta+absorbed);
 const pending=input.level>=11&&state.rageActive&&state.hitPointsCurrent>0&&hitPointsCurrent===0;
 return {...withoutRelentlessPending(state),temporaryHitPoints:state.temporaryHitPoints-absorbed,hitPointsCurrent,rageActive:hitPointsCurrent>0&&state.rageActive,...(pending?{relentlessPending:true as const}:{})};
}
export function shortRestBarbarian(input:GuidedBarbarianInput,state:BarbarianState,rolls:readonly number[]=[]):BarbarianState{
 validateBarbarianState(input,state);ensureExhaustionRestAllowed(state);const sheet=calculateBarbarian(input);
 if(!Array.isArray(rolls)||rolls.length>input.level-state.spentHitDice)throw new RangeError('No hay suficientes dados de golpe');
 const healing=rolls.reduce((sum,roll)=>sum+Math.max(0,integer(roll,1,12,'Dado de golpe d12')+sheet.abilityModifiers.constitution),0);
 const hitPointsCurrent=Math.min(sheet.maximumHitPoints,state.hitPointsCurrent+healing);
 const rested=resetRelentlessRage(resetBarbarianEpicFate(state));
 return {...(hitPointsCurrent>state.hitPointsCurrent?withoutBarbarianDeathMarks(rested):rested),spentHitDice:state.spentHitDice+rolls.length,hitPointsCurrent,rageRemaining:Math.min(sheet.rageMaximum,state.rageRemaining+1),rageActive:false};
}
/** Un cambio de maestría por descanso largo; la elección es opcional. */
export function longRestBarbarian(input:GuidedBarbarianInput,state:BarbarianState,replacement?:Readonly<{from:WeaponId;to:WeaponId}>){
 validateBarbarianState(input,state);let next=input;
 if(replacement!==undefined){if(!input.weaponMasteries.includes(replacement.from)||input.weaponMasteries.includes(replacement.to)||!BARBARIAN_MASTERY_OPTIONS.includes(replacement.to))throw new RangeError('Cambio de maestría no válido');next={...input,weaponMasteries:input.weaponMasteries.map(w=>w===replacement.from?replacement.to:w)};}
 const {manualDeathMarks,...rest}=resetRelentlessRage(withoutPersistentRageUsed(withoutIntimidatingPresenceUsed(resetBarbarianEpicFate(state))));void manualDeathMarks;
 const out:BarbarianState={...rest,...exhaustionAfterRest(state),hitPointsCurrent:calculateBarbarian(next).maximumHitPoints,temporaryHitPoints:0,spentHitDice:0,heroicInspiration:next.species==='human'||state.heroicInspiration,rageRemaining:barbarianProgression(next.level).rageMaximum,rageActive:false};
 validateBarbarianState(next,out);return {input:next,state:out};
}
export function reconcileBarbarianEditedState(input:GuidedBarbarianInput,next:GuidedBarbarianInput,state:BarbarianState):BarbarianState{
 validateBarbarianState(input,state);const before=calculateBarbarian(input),after=calculateBarbarian(next);
 const hp=state.hitPointsCurrent===0?0:Math.max(1,Math.min(after.maximumHitPoints,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)));
 const out={...(after.heavyArmor?withoutRelentlessPending(state):state),hitPointsCurrent:hp,rageActive:state.rageActive&&hp>0&&!after.heavyArmor};validateBarbarianState(next,out);return out;
}
export function barbarianTraits(input:GuidedBarbarianInput,sheet:CalculatedBarbarian):TraitCollection{
 const trait=(id:string,title:string,summary:string,details:readonly string[],automation:CharacterTrait['automation']='manual',group:CharacterTrait['group']='class',source='Bárbaro'):CharacterTrait=>({id,title,summary,details,automation,group,source,...(group==='class'?{level:1}:{})});
 const traits:CharacterTrait[]=[trait('barbarian:rage','Furia',`${sheet.rageMaximum} usos; +${sheet.rageDamage} al daño de ataques con Fuerza.`,['Acción adicional. Resistencia contundente, perforante y cortante; ventaja en pruebas y salvaciones de Fuerza. No puedes lanzar conjuros ni mantener concentración.',input.level>=15?'Dura 10 minutos sin prorrogarla. Termina antes si quedas Inconsciente o equipas armadura pesada.':'Dura hasta el final de tu turno siguiente; prorrógala atacando a un enemigo, forzando su salvación o con una acción adicional. Máximo 10 minutos. Termina con armadura pesada o Incapacitado.','Recupera un uso al terminar descanso corto y todos con descanso largo.'],'partial'),trait('barbarian:unarmored_defense','Defensa sin armadura','Sin armadura: 10 + DES + CON. Compatible con escudo.',['Se utiliza la mejor fórmula sin armadura disponible.'],'calculated'),trait('barbarian:mastery','Maestría con armas',`${sheet.masteryMaximum} tipos de arma cuerpo a cuerpo; cambia una al terminar descanso largo.`,input.weaponMasteries.map(w=>`${WEAPONS[w].name} · ${WEAPONS[w].mastery}: ${MASTERY_EXPLANATIONS[WEAPONS[w].mastery]}`),'partial'),trait('barbarian:training','Competencias','Armas sencillas y marciales; armaduras ligeras y medias, escudos; salvaciones de Fuerza y Constitución.',[...sheet.origin.tools].map(t=>TOOL_NAMES[t]),'calculated')];
 if(input.level>=2){traits.push({...trait('barbarian:danger_sense','Sentido del peligro','Ventaja en salvaciones de Destreza salvo Incapacitado.',['Desmarca el efecto cuando estés incapacitado. No se aplica a pruebas de Destreza.'],'partial'),level:2});traits.push({...trait('barbarian:reckless_attack','Ataque temerario','Ventaja en ataques con Fuerza hasta el inicio del siguiente turno.',['Se declara con el primer ataque del turno. Los ataques contra ti también tienen ventaja hasta entonces; finaliza manualmente al comenzar tu siguiente turno.'],'partial'),level:2});}
 if(input.level>=3){traits.push({...trait('barbarian:primal_knowledge','Conocimiento primigenio','Competencia adicional de la lista del Bárbaro.',['Mientras dure Furia puedes usar Fuerza en Acrobacias, Intimidación, Percepción, Sigilo y Supervivencia. Selecciona la prueba correspondiente; conserva la competencia.'],'partial'),level:3});traits.push({...trait('barbarian:berserker:frenzy','Frenesí',`+${sheet.rageDamage}d6 al primer impacto con Fuerza de tu turno mientras uses Ataque temerario y Furia.`,['Mismo tipo de daño del ataque; duplica los dados en un crítico. Marca manualmente el primer impacto confirmado del turno.'],'partial','subclass','Senda del Berserker'),level:3});}
 if(input.level>=4&&input.level4Improvement){const c=input.level4Improvement;traits.push({...trait('barbarian:level4:feat',c.mode==='feat'?ALTERNATIVE_FEATS[c.feat!]:'Mejora de característica',c.mode==='feat'?ALTERNATIVE_FEAT_DESCRIPTIONS[c.feat!]:'Mejora de las puntuaciones elegidas.',['Elección de nivel 4.'],c.mode==='feat'?'partial':'calculated','feats','Bárbaro'),level:4});}
 if(input.level>=5){traits.push({...trait('barbarian:extra_attack','Ataque adicional','Dos ataques al realizar la acción Atacar en tu turno.',['Resuelve cada ataque y daño por separado.'],'partial'),level:5});traits.push({...trait('barbarian:fast_movement','Movimiento rápido','+10 pies de velocidad sin armadura pesada.',[sheet.heavyArmor?'Suspendido por armadura pesada.':'Incluido en la velocidad de la hoja.'],'calculated'),level:5});}
 if(input.level>=6)traits.push({...trait('barbarian:berserker:mindless_rage','Furia inconsciente','Inmunidad a Hechizado y Asustado durante Furia.',['Si tienes alguna de esas condiciones al entrar en Furia, termina. Retírala manualmente en mesa.',sheet.rageActive?'Inmunidades activas.':'Inmunidades inactivas.'],'partial','subclass','Senda del Berserker'),level:6});
 if(input.level>=7){traits.push({...trait('barbarian:feral_instinct','Instinto salvaje','Ventaja en tiradas de iniciativa.',['Incluida en las tiradas de iniciativa de la hoja; las fuentes de desventaja se anulan con cualquier ventaja.'],'calculated'),level:7});traits.push({...trait('barbarian:instinctive_pounce','Abalanzamiento instintivo','Al entrar en Furia puedes moverte hasta la mitad de tu velocidad.',[`Hasta ${sheet.instinctivePounceFeet} pies con la velocidad actual. Forma parte de la misma acción adicional de entrada en Furia. Movimiento manual.`],'partial'),level:7});}
 if(input.level>=8&&input.level8Improvement){const c=input.level8Improvement;traits.push({...trait('barbarian:level8:feat',c.mode==='feat'?ALTERNATIVE_FEATS[c.feat!]:'Mejora de característica',c.mode==='feat'?ALTERNATIVE_FEAT_DESCRIPTIONS[c.feat!]:'Mejora de las puntuaciones elegidas.',['Elección de nivel 8.'],c.mode==='feat'?'partial':'calculated','feats','Bárbaro'),level:8});}
 if(sheet.brutalStrike)traits.push({...trait('barbarian:brutal_strike','Golpe brutal','Renuncia a toda ventaja en un ataque con Fuerza de tu turno mientras uses Ataque temerario, sin ninguna fuente de desventaja.',[`Si impactas: ${sheet.brutalDamageDice}d10 adicional del mismo tipo y ${sheet.brutalEffectMaximum===2?'hasta dos efectos diferentes':'un efecto'}. Golpe contundente: empuja 15 pies y puedes acercarte hasta la mitad de tu velocidad sin provocar ataques de oportunidad. Golpe incapacitante: reduce la velocidad del objetivo 15 pies hasta el inicio de tu siguiente turno, sin acumularse. Una vez en tu turno; resuelve los efectos en mesa.`],'partial'),level:9});
 if(sheet.retaliation)traits.push({...trait('barbarian:berserker:retaliation','Represalia','Cuando te daña una criatura a 5 pies o menos, puedes usar una reacción para realizar un ataque cuerpo a cuerpo contra ella.',['Utiliza la tirada de ataque habitual del arma cuerpo a cuerpo o golpe sin armas. Controla reacción, distancia y objetivo en mesa. No requiere Furia.'],'partial','subclass','Senda del Berserker'),level:10});
 if(sheet.relentlessRage)traits.push({...trait('barbarian:relentless_rage','Furia implacable','Al caer a 0 PG durante Furia sin morir instantáneamente, puedes intentar una salvación de Constitución.',['CD inicial 10; aumenta 5 tras cada intento, se restablece con descanso corto o largo. Éxito: PG iguales al doble de tu nivel y Furia continúa. Confirma la tirada o descártala si no corresponde.'],'partial'),level:11});
 if(input.level>=12&&input.level12Improvement){const c=input.level12Improvement;traits.push({...trait('barbarian:level12:feat',c.mode==='feat'?ALTERNATIVE_FEATS[c.feat!]:'Mejora de característica',c.mode==='feat'?ALTERNATIVE_FEAT_DESCRIPTIONS[c.feat!]:'Mejora de las puntuaciones elegidas.',['Elección de nivel 12.'],c.mode==='feat'?'partial':'calculated','feats','Bárbaro'),level:12});}
 if(sheet.improvedBrutalStrike)traits.push({...trait('barbarian:improved_brutal_strike','Golpe brutal mejorado','Dos nuevos efectos de Golpe brutal disponibles.',[barbarianBrutalEffectDescription(sheet,'staggering'),barbarianBrutalEffectDescription(sheet,'sundering'),'Al adquirir este rasgo, el daño adicional sigue siendo 1d10.'],'partial'),level:13});
 if(sheet.persistentRage)traits.push({...trait('barbarian:persistent_rage','Furia persistente','Al tirar iniciativa puedes recuperar todas las cargas de Furia una vez por descanso largo.',['Furia dura 10 minutos sin prolongarla; termina antes por Inconsciente o armadura pesada. La recuperación al tirar iniciativa es opcional; no activa Furia.'],'partial'),level:15});
 if(input.level>=16&&input.level16Improvement){const c=input.level16Improvement;traits.push({...trait('barbarian:level16:feat',c.mode==='feat'?ALTERNATIVE_FEATS[c.feat!]:'Mejora de característica',c.mode==='feat'?ALTERNATIVE_FEAT_DESCRIPTIONS[c.feat!]:'Mejora de las puntuaciones elegidas.',['Elección de nivel 16.'],c.mode==='feat'?'partial':'calculated','feats','Bárbaro'),level:16});}
 if(input.level>=17)traits.push({...trait('barbarian:brutal_strike_17','Golpe brutal mejorado (nivel 17)','2d10 adicionales del mismo tipo de daño.',['Puedes elegir dos efectos distintos en el mismo ataque declarado; los dados no se multiplican por el número de efectos.'],'partial'),level:17});
 if(sheet.indomitableMight)traits.push({...trait('barbarian:indomitable_might','Poder indomable','Puedes sustituir el total inferior de una prueba o salvación de Fuerza por tu puntuación de Fuerza.',[`Mínimo opcional ${sheet.abilityScores.strength}. Incluye habilidades que utilicen Fuerza; no ataques.`],'calculated'),level:18});
 if(input.epicBoon)traits.push({...trait('barbarian:epic_boon',EPIC_BOONS[input.epicBoon.id],EPIC_BOON_EXPLANATIONS[input.epicBoon.id],[`+1 a ${{strength:'Fuerza',dexterity:'Destreza',constitution:'Constitución',intelligence:'Inteligencia',wisdom:'Sabiduría',charisma:'Carisma'}[input.epicBoon.ability]} (máx. 30).`],'partial','feats'),level:19});
 if(input.level19Feat){const c=input.level19Feat;traits.push({...trait('barbarian:level19:feat',c.mode==='feat'?ALTERNATIVE_FEATS[c.feat!]:'Mejora de característica',c.mode==='feat'?ALTERNATIVE_FEAT_DESCRIPTIONS[c.feat!]:'Mejora de las puntuaciones elegidas.',['Elección de nivel 19.'],'partial','feats'),level:19});}
 if(sheet.primalChampion)traits.push({...trait('barbarian:primal_champion','Campeón primigenio','Fuerza y Constitución +4, máximo 25.',[`FUE ${sheet.abilityScores.strength}; CON ${sheet.abilityScores.constitution}. Incluido en todos los valores derivados.`],'calculated'),level:20});
 if(sheet.intimidatingPresence)traits.push({...trait('barbarian:berserker:intimidating_presence','Presencia intimidatoria','Acción adicional: criaturas elegidas en una emanación de 30 pies realizan salvación de Sabiduría.',[`CD ${sheet.intimidatingPresenceDC}. Si fallan, quedan Asustadas durante 1 minuto; repiten la salvación al final de cada turno para terminar el efecto propio.`, 'Un uso por descanso largo; puedes gastar una carga de Furia para recuperarlo sin acción. No requiere Furia activa. Objetivos y salvaciones en mesa.'],'partial','subclass','Senda del Berserker'),level:14});
 const species=input.species,source=SPECIES_NAMES[species];
 if(species==='human')traits.push(trait('species:human','Versatilidad humana','Habilidad y dote de origen adicionales; inspiración al terminar descanso largo.',[sheet.origin.humanFeat??'Dote elegida'],'partial','species',source));
 if(species==='dwarf')traits.push(trait('species:dwarf','Resistencia enana','PG máximos +1 por nivel y resistencia al veneno.',['Visión en la oscuridad 120 pies; ventaja situacional para evitar o terminar Envenenado; Sentido de la piedra.'],'partial','species',source));
 if(species==='elf')traits.push(trait('species:elf','Linaje y sentidos élficos','Sentidos agudos, magia del linaje y velocidad de 35 pies en elfo de los bosques.',['Ascendencia feérica y trance; consulta los conjuros concedidos.'],'partial','species',source));
 if(species==='halfling')traits.push(trait('species:halfling','Suerte y agilidad de mediano','Tamaño pequeño, velocidad 30 pies.',['Puedes repetir un 1 en una prueba de d20, usando la nueva tirada. Ventaja para evitar o terminar Asustado; Sigilo natural.'],'partial','species',source));
 traits.push(trait('origin:background','Trasfondo: '+BACKGROUNDS[input.background].name,'Dote de origen y competencias del trasfondo.',[BACKGROUNDS[input.background].feat==='alert'?'Alerta: añade competencia a iniciativa; intercambio de iniciativa manual.':BACKGROUNDS[input.background].feat==='savage_attacker'?'Ataque salvaje: repite los dados de daño de arma cuando corresponda; elección manual.':'Iniciado en la Magia: conjuros concedidos en Hechizos; uso gratuito manual.'],'partial','feats','Trasfondo'));
 if(species==='human')traits.push(trait('origin:human',sheet.origin.humanFeat??'Dote adicional humana','Dote seleccionada al crear el personaje.',['Alerta añade competencia a iniciativa; Competente añade las competencias elegidas; magia y efectos situacionales se consultan y gestionan manualmente.'],'partial','feats','Humano'));
 return {traits,pendingAutomation:[]};
}

/** Selección voluntaria para una prueba concreta; no modifica la percepción pasiva. */
export const BARBARIAN_PRIMAL_SKILLS=['acrobatics','intimidation','perception','stealth','survival'] as const satisfies readonly Skill[];
export type BarbarianPrimalSkill=typeof BARBARIAN_PRIMAL_SKILLS[number];
export function barbarianPrimalCheck(sheet:CalculatedBarbarian,skill:BarbarianPrimalSkill){
 if(!sheet.primalKnowledge||!sheet.rageActive||!(BARBARIAN_PRIMAL_SKILLS as readonly Skill[]).includes(skill))throw new RangeError('Conocimiento primigenio no disponible');
 const ability='strength' as const;
 const bonus=sheet.abilityModifiers.strength+(sheet.trainedSkills.has(skill)?sheet.proficiencyBonus:0);
 const opposing=skill==='stealth'&&sheet.skillModes.stealth==='disadvantage';
 const mode:D20Mode=opposing?'normal':'advantage';
 const sources:readonly D20Mode[]|undefined=opposing?['advantage','disadvantage']:undefined;
 return {skill,ability,bonus,mode,sources};
}
export function barbarianFrenzyDice(sheet:CalculatedBarbarian,reckless:boolean,ability:Ability,critical:boolean,draw:()=>number=()=>rollDie(6)){
 if(!sheet.frenzy||!sheet.rageActive||!reckless||ability!=='strength')throw new RangeError('Frenesí requiere Furia, Ataque temerario e impacto con Fuerza');
 const dice=Array.from({length:sheet.rageDamage*(critical?2:1)},()=>integer(draw(),1,6,'Dado de Frenesí'));
 return {dice,bonus:0,total:dice.reduce((a,b)=>a+b,0),formula:`${dice.length}d6`,critical};
}

/** Paso 156. Las elecciones tácticas se resuelven por ataque, no por turno global. */
export const BARBARIAN_BRUTAL_EFFECTS={forceful:'Golpe contundente',hamstring:'Golpe incapacitante',staggering:'Golpe tambaleante',sundering:'Golpe desgarrador'} as const;
export type BarbarianBrutalEffect=keyof typeof BARBARIAN_BRUTAL_EFFECTS;
/** Los dos efectos mejorados se desbloquean a nivel 13. */
export function barbarianBrutalEffectOptions(sheet:CalculatedBarbarian):readonly BarbarianBrutalEffect[]{
 return !sheet.brutalStrike?[]:sheet.improvedBrutalStrike?['forceful','hamstring','staggering','sundering']:['forceful','hamstring'];
}
export function barbarianBrutalEffectDescription(sheet:CalculatedBarbarian,effect:BarbarianBrutalEffect):string{
 if(!barbarianBrutalEffectOptions(sheet).includes(effect))throw new RangeError('Efecto de Golpe brutal no disponible');
 switch(effect){
  case 'forceful':return `Empuja 15 pies en línea recta y puedes acercarte hasta ${Math.floor(sheet.speedFeet/2)} pies hacia el objetivo sin provocar ataques de oportunidad.`;
  case 'hamstring':return 'Reduce 15 pies la velocidad del objetivo hasta el inicio de tu siguiente turno; no acumulable.';
  case 'staggering':return 'Desventaja en la próxima salvación del objetivo; no puede realizar ataques de oportunidad hasta el inicio de tu siguiente turno.';
  case 'sundering':return 'Antes del inicio de tu siguiente turno, el próximo ataque de otra criatura contra el objetivo recibe +5 a la tirada de ataque; no acumula otra bonificación de este efecto.';
 }
}
export function barbarianBrutalAttackMode(sheet:CalculatedBarbarian,reckless:boolean,ability:Ability,...sources:readonly D20Mode[]):D20Mode{
 if(!sheet.brutalStrike||!reckless||ability!=='strength'||sources.includes('disadvantage'))throw new RangeError('Golpe brutal requiere Ataque temerario, Fuerza y ninguna fuente de desventaja');
 return 'normal';
}
export function validateBarbarianBrutalEffects(sheet:CalculatedBarbarian,effects:readonly BarbarianBrutalEffect[]):readonly BarbarianBrutalEffect[]{
 if(!Array.isArray(effects)||effects.length<1||effects.length>sheet.brutalEffectMaximum||new Set(effects).size!==effects.length||effects.some(effect=>!barbarianBrutalEffectOptions(sheet).includes(effect)))throw new RangeError('Elige efectos distintos de Golpe brutal disponibles en tu nivel');
 return effects;
}
export function barbarianBrutalDice(sheet:CalculatedBarbarian,reckless:boolean,ability:Ability,effect:BarbarianBrutalEffect|readonly BarbarianBrutalEffect[],critical:boolean,draw:()=>number=()=>rollDie(10)){
 barbarianBrutalAttackMode(sheet,reckless,ability);
 validateBarbarianBrutalEffects(sheet,typeof effect==='string'?[effect]:effect);
 const dice=Array.from({length:sheet.brutalDamageDice*(critical?2:1)},()=>integer(draw(),1,10,'Dado de Golpe brutal'));
 return {dice,bonus:0,total:dice.reduce((a,b)=>a+b,0),formula:`${dice.length}d10`,critical};
}
/** Recuperación opcional únicamente tras una tirada de iniciativa declarada en la hoja. */
export function recoverBarbarianPersistentRage(input:GuidedBarbarianInput,state:BarbarianState):BarbarianState{
 validateBarbarianState(input,state);const sheet=calculateBarbarian(input);
 if(!sheet.persistentRage||state.persistentRageUsed||state.rageRemaining===sheet.rageMaximum)throw new RangeError('Recuperación de Furia persistente no disponible');
 return {...state,rageRemaining:sheet.rageMaximum,persistentRageUsed:true};
}
export function withoutPersistentRageUsed(state:BarbarianState):BarbarianState{const {persistentRageUsed,...rest}=state;void persistentRageUsed;return rest;}
/** SRD p. 17: al recuperar PG reales se reinician éxitos y fallos. Estabilizarse sigue siendo manual. */
export function withoutBarbarianDeathMarks(state:BarbarianState):BarbarianState{const {manualDeathMarks,...rest}=state;void manualDeathMarks;return rest;}
export function withoutRelentlessPending(state:BarbarianState):BarbarianState{const {relentlessPending,...rest}=state;void relentlessPending;return rest;}
export function resetRelentlessRage(state:BarbarianState):BarbarianState{const {relentlessDC,...rest}=withoutRelentlessPending(state);void relentlessDC;return rest;}
export function dismissBarbarianRelentless(input:GuidedBarbarianInput,state:BarbarianState):BarbarianState{
 validateBarbarianState(input,state);if(!state.relentlessPending)throw new RangeError('No hay una Furia implacable pendiente');return withoutRelentlessPending(state);
}
export function rollBarbarianRelentless(input:GuidedBarbarianInput,state:BarbarianState,mode:D20Mode='normal',draw?:()=>number){
 validateBarbarianState(input,state);if(input.level<11||!state.relentlessPending)throw new RangeError('Furia implacable no disponible');
 const sheet=calculateBarbarian(input,state),dc=state.relentlessDC??10;
 const roll=rollD20(sheet.savingThrowBonuses.constitution,sheet.saveModes.constitution,mode,draw),success=roll.total>=dc;
 const next:BarbarianState={...withoutRelentlessPending(state),relentlessDC:dc+5,hitPointsCurrent:success?Math.min(sheet.maximumHitPoints,input.level*2):0,rageActive:success};
 const {manualDeathMarks,...clean}=next;void manualDeathMarks;
 return {state:validateBarbarianState(input,success?clean:next),roll,dc,success};
}

/** Paso 157: uso independiente de Furia; recuperación explícita con una carga. */
export function withoutIntimidatingPresenceUsed(state:BarbarianState):BarbarianState{
 const {intimidatingPresenceUsed,...rest}=state;void intimidatingPresenceUsed;return rest;
}
export function activateBarbarianIntimidatingPresence(input:GuidedBarbarianInput,state:BarbarianState):BarbarianState{
 validateBarbarianState(input,state);
 if(input.level<14||state.intimidatingPresenceUsed||state.hitPointsCurrent===0)throw new RangeError('Presencia intimidatoria no disponible');
 return {...state,intimidatingPresenceUsed:true};
}
export function restoreBarbarianIntimidatingPresence(input:GuidedBarbarianInput,state:BarbarianState):BarbarianState{
 validateBarbarianState(input,state);
 if(input.level<14||!state.intimidatingPresenceUsed||state.rageRemaining<1)throw new RangeError('Necesitas un uso de Furia para recuperar Presencia intimidatoria gastada');
 return {...withoutIntimidatingPresenceUsed(state),rageRemaining:state.rageRemaining-1};
}

/** Iniciativa: recuperación opcional, sin gastar el rasgo si no faltan cargas. */
export function barbarianPersistentRageAvailable(input:Pick<GuidedBarbarianInput,'level'>,state:Pick<BarbarianState,'persistentRageUsed'>):boolean{return input.level>=15&&!state.persistentRageUsed;}
export function resolveBarbarianInitiativeResources(input:GuidedBarbarianInput,state:BarbarianState,recover:boolean):BarbarianState{
 validateBarbarianState(input,state);
 const next=resetBarbarianEpicFate(state);
 return recover&&barbarianPersistentRageAvailable(input,next)&&next.rageRemaining<barbarianProgression(input.level).rageMaximum?recoverBarbarianPersistentRage(input,next):next;
}
export function barbarianStrengthTestMinimum(sheet:CalculatedBarbarian):number|undefined{return sheet.indomitableMight?sheet.abilityScores.strength:undefined;}
export function barbarianIndomitableTotal(sheet:CalculatedBarbarian,ability:Ability,total:number):number{const minimum=ability==='strength'?barbarianStrengthTestMinimum(sheet):undefined;return minimum===undefined?total:Math.max(total,minimum);}
export function resetBarbarianEpicFate(state:BarbarianState):BarbarianState{const {epicFateUsed,...rest}=state;void epicFateUsed;return rest;}
export function withoutBarbarianEpicState(state:BarbarianState):BarbarianState{const {epicFateUsed,epicProwessUsed,epicNightDark,...rest}=state;void epicFateUsed;void epicProwessUsed;void epicNightDark;return rest;}
export function rollBarbarianEpicFate(input:GuidedBarbarianInput,state:BarbarianState,draw:(sides:number)=>number=rollDie){validateBarbarianState(input,state);if(input.epicBoon?.id!=='fate'||state.epicFateUsed)throw new RangeError('Destino no disponible');const dice=[draw(4),draw(4)];if(dice.some(d=>!Number.isInteger(d)||d<1||d>4))throw new RangeError('Dado inválido');return {state:{...state,epicFateUsed:true as const},dice,total:dice[0]!+dice[1]!};}
export function setBarbarianEpicFlag(input:GuidedBarbarianInput,state:BarbarianState,key:'epicProwessUsed'|'epicNightDark',active:boolean):BarbarianState{validateBarbarianState(input,state);if(input.epicBoon?.id!==(key==='epicProwessUsed'?'combat_prowess':'night_spirit')||typeof active!=='boolean'||key==='epicProwessUsed'&&active&&state.epicProwessUsed)throw new RangeError('Beneficio no disponible');const next={...state};if(active)next[key]=true;else delete next[key];return next;}

/** Identidad del último ataque declarado. Tajo es otra tirada, aunque use la misma arma. */
export type BarbarianAttackIdentity=Readonly<{selectionId:string;ability:Ability;damageType:string;cleave:boolean;lightExtra:boolean}>;
export function barbarianSameAttack(pending:BarbarianAttackIdentity|null,actual:BarbarianAttackIdentity):boolean{
 return pending!==null&&pending.selectionId===actual.selectionId&&pending.ability===actual.ability&&pending.damageType===actual.damageType&&pending.cleave===actual.cleave&&pending.lightExtra===actual.lightExtra;
}
export function barbarianIrresistibleDamage(sheet:CalculatedBarbarian,chosen:number):number{return sheet.epicBoon?.id==='irresistible_offense'&&chosen===20?sheet.abilityScores[sheet.epicBoon.ability]:0;}
