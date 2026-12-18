/** Pasos 181–183 · Clérigo niveles 1–6. SRD 5.2.1 pp. 36–38. */
import {ABILITIES,abilityModifiers,type Ability} from './abilities';
import {SKILLS,SKILL_ABILITIES,calculateSkillBonuses,calculateSavingThrows,type Skill} from './proficiencies';
import {calculateCharacterOrigin,type CharacterOriginSelection} from './character-origin';
import {clericInventory,type ClericInventoryInput} from './cleric-inventory';
import {CLERIC_CANTRIP_IDS,clericOrdinarySpellIds,clericDomainSpellIds} from './cleric-spells';
import {clericProgression,CLERIC_SUBCLASS,type ClericLevel} from './cleric-progression';
import {validateLevelHitPointRolls} from './level-hit-points';
import {rollDie} from './dice';
import {applyFighterAbilityImprovement,type FighterAbilityImprovement} from './progression';
import {ALTERNATIVE_FEATS,ALTERNATIVE_FEAT_DESCRIPTIONS} from './feats';
import {validateHumanOriginFeat} from './origin-feats';
import {grantsFromMagicInitiate} from './origin-magic';
export {CLERIC_IMPLEMENTED_MAX_LEVEL} from './cleric-progression';
import {RANGER_STANDARD_LANGUAGES,validateRangerLanguages,type RangerStandardLanguage} from './ranger-languages';
import {validateCharacterProfile,type CharacterProfile} from './character-profile';
import {validateCompanionSheets,type CompanionSheet} from './companions';
import {equippedArmor,hasEquippedShield} from './inventory';
import {ARMORS,calculateArmorClass} from './defense';
import {collectMagicWardBonuses} from './magic-wards';
import {collectDamageDefenses} from './damage-defenses';
import {basicEquippedWeaponProfiles,type SheetAttackProfile} from './basic-weapon-profile';
import {WEAPON_STATS} from './attacks';
import {ORIGIN_FEAT_EXPLANATIONS,SPECIES_TRAIT_EXPLANATIONS} from './rules-explanations';
import type {D20Mode} from './d20';
import type {IncomingDamageType} from './incoming';
import type {RuleAdvisory} from './rule-advisories';
import type {TraitCollection,CharacterTrait} from './traits';
import {BACKGROUNDS,SPECIES_NAMES} from './guided';
import {TOOL_NAMES} from './origin-feats';
import {optionalExhaustion,exhaustionAfterRest,ensureExhaustionRestAllowed,type ExhaustionState} from './exhaustion';

export const CLERIC_SKILL_OPTIONS=['history','insight','medicine','persuasion','religion'] as const satisfies readonly Skill[];
export const CLERIC_DIVINE_ORDERS={
 protector:{name:'Protector',description:'Competencia con armas marciales y entrenamiento con armaduras pesadas.'},
 thaumaturge:{name:'Taumaturgo',description:'Un truco adicional de Clérigo y bonificador de Sabiduría (mínimo +1) a las pruebas de Inteligencia (Arcana o Religión).'},
} as const;
export type ClericDivineOrder=keyof typeof CLERIC_DIVINE_ORDERS;
export type GuidedClericInput=CharacterOriginSelection & ClericInventoryInput & Readonly<{classId:'cleric';level:ClericLevel;subclass?:'life';levelHitPointRolls?:readonly number[];level1PreparedIds?:readonly string[];level1CantripIds?:readonly string[];level2PreparedIds?:readonly string[];level2CantripIds?:readonly string[];level3PreparedIds?:readonly string[];level3CantripIds?:readonly string[];level4PreparedIds?:readonly string[];level4CantripIds?:readonly string[];level5PreparedIds?:readonly string[];level5CantripIds?:readonly string[];level4Improvement?:FighterAbilityImprovement;name:string;standardLanguages:readonly RangerStandardLanguage[];clericSkills:readonly Skill[];divineOrder:ClericDivineOrder;cantripIds:readonly string[];preparedIds:readonly string[];profile?:CharacterProfile;companions?:readonly CompanionSheet[]}>;
export type ClericDeathMarks=Readonly<{successes:readonly [boolean,boolean,boolean];failures:readonly [boolean,boolean,boolean]}>;
export type ClericState=ExhaustionState & Readonly<{hitPointsCurrent:number;temporaryHitPoints:number;heroicInspiration:boolean;manualDeathMarks?:ClericDeathMarks;spellSlotsRemaining:number;spellSlotsLevel2Remaining?:number;spellSlotsLevel3Remaining?:number;channelDivinityRemaining?:number}>;
export type ClericSnapshot=Readonly<{schemaVersion:11;ruleset:'dnd-2024';input:GuidedClericInput;clericState:ClericState}>;
export function defaultClericInput():GuidedClericInput{return {classId:'cleric',level:1,name:'',standardLanguages:['elvish','dwarvish'],background:'acolyte',species:'human',assignedAbilities:{strength:12,dexterity:10,constitution:14,intelligence:13,wisdom:15,charisma:8},abilityGenerationMethod:'standard_array',increaseMode:'two_plus_one',plusTwoAbility:'wisdom',plusOneAbility:'intelligence',clericSkills:['medicine','persuasion'],divineOrder:'protector',cantripIds:['guidance','sacred_flame','thaumaturgy'],preparedIds:['bless','cure_wounds','guiding_bolt','shield_of_faith'],equipmentChoice:'equipment',backgroundEquipment:{startingPackage:'a'},backgroundMagicInitiate:{list:'cleric',spellcastingAbility:'wisdom',cantrips:['light','spare_the_dying'],level1Spell:'healing_word'},humanSize:'medium',humanSkill:'perception',humanFeat:'savage_attacker'};}
const DAMAGE_NAMES:Record<IncomingDamageType,string>={acid:'Ácido',bludgeoning:'Contundente',cold:'Frío',fire:'Fuego',force:'Fuerza',lightning:'Relámpago',necrotic:'Necrótico',piercing:'Perforante',poison:'Veneno',psychic:'Psíquico',radiant:'Radiante',slashing:'Cortante',thunder:'Trueno'};
const advisory=(id:string,summary:string,explanation:string):RuleAdvisory=>({id:'cleric:'+id,summary,explanation,source:'SRD 5.2.1'});
function choices(raw:unknown,allowed:readonly string[],label:string,count?:number){if(!Array.isArray(raw)||(count!==undefined&&raw.length!==count)||new Set(raw).size!==raw.length||raw.some(v=>!allowed.includes(v)))throw new RangeError(label);}
export function calculateCleric(input:GuidedClericInput){
 if(!input||typeof input!=='object'||input.classId!=='cleric')throw new RangeError('Clérigo inválido');
 const progress=clericProgression(input.level);
 if(progress.domain?input.subclass!==CLERIC_SUBCLASS.id:input.subclass!==undefined)throw new RangeError('Subclase no disponible o inválida');
 validateLevelHitPointRolls(input.level,input.levelHitPointRolls,8);if(input.level>1&&!input.levelHitPointRolls)throw new RangeError('Faltan los dados de golpe por nivel');
 for(const [level,prepared,cantrips] of [[1,input.level1PreparedIds,input.level1CantripIds],[2,input.level2PreparedIds,input.level2CantripIds],[3,input.level3PreparedIds,input.level3CantripIds],[4,input.level4PreparedIds,input.level4CantripIds],[5,input.level5PreparedIds,input.level5CantripIds]] as const){if(input.level>level){choices(prepared,clericOrdinarySpellIds(level),'Historial de conjuros inválido');choices(cantrips,CLERIC_CANTRIP_IDS,'Historial de trucos inválido');}else if(prepared!==undefined||cantrips!==undefined)throw new RangeError('Historial de nivel no disponible');}
 if(typeof input.name!=='string'||!input.name.trim()||input.name.length>120)throw new RangeError('Introduce un nombre válido');
 if(!Object.hasOwn(CLERIC_DIVINE_ORDERS,input.divineOrder))throw new RangeError('Elige una Orden divina válida');
 choices(input.clericSkills,SKILLS,'Elige dos habilidades distintas',2);choices(input.cantripIds,CLERIC_CANTRIP_IDS,'Trucos de Clérigo inválidos');choices(input.preparedIds,clericOrdinarySpellIds(input.level),'Preparados de Clérigo inválidos');
 if(input.profile!==undefined)validateCharacterProfile(input.profile);if(input.companions!==undefined)validateCompanionSheets(input.companions);
 if(!input.standardLanguages)throw new RangeError('Elige dos idiomas estándar');validateRangerLanguages(input.standardLanguages,undefined,1);
 const origin=calculateCharacterOrigin(input,input.level,input.clericSkills,[]),pb=progress.proficiencyBonus;
 const improvement=input.level4Improvement;
 if(input.level>=4){
  if(!improvement)throw new RangeError('Elige la mejora de nivel 4');
  origin.scores=applyFighterAbilityImprovement(origin.scores,improvement,4,{classId:'cleric',backgroundFeat:origin.backgroundFeat,humanFeat:input.species==='human'?input.humanFeat:undefined,humanMagicList:input.species==='human'?input.humanFeatDetails?.magicInitiate?.list:undefined});
  if(improvement.mode==='feat'){
   if(improvement.feat==='alert')origin.initiativeBonus=pb;
   if(improvement.feat==='skilled'||improvement.feat==='magic_initiate'){
    const selected=validateHumanOriginFeat(improvement.feat,improvement.details,input.level);
    for(const skill of selected.skillProficiencies){if(origin.skills.has(skill))origin.warnings.push('Competencia repetida: '+skill+'. No se suma dos veces.');origin.skills.add(skill);}
    for(const tool of selected.toolProficiencies){if(origin.tools.has(tool))origin.warnings.push('Competencia repetida: '+TOOL_NAMES[tool]+'. No se suma dos veces.');origin.tools.add(tool);}
    if(selected.magicInitiate)origin.spells.push(...grantsFromMagicInitiate(selected.magicInitiate,'level_feat').map(g=>({...g,sourceInstance:'nivel 4'})));
   }
  }
 }else if(improvement!==undefined)throw new RangeError('Mejora de nivel 4 no disponible');
 const scores=origin.scores,mods=abilityModifiers(scores);
 const protector=input.divineOrder==='protector',thaumaturge=!protector,cantripMaximum=progress.cantrips+(thaumaturge?1:0),preparedMaximum=progress.prepared,slotMaximum=progress.slots[0],slotLevel2Maximum=progress.slots[1],slotLevel3Maximum=progress.slots[2],channelDivinityMaximum=progress.channelDivinity;
 const inventory=clericInventory(input),armor=equippedArmor(inventory),shield=hasEquippedShield(inventory),untrainedArmor=armor!==null&&ARMORS[armor].type==='heavy'&&!protector;
 const magic=collectMagicWardBonuses(inventory.magicItems),magicAC=magic.reduce((n,b)=>n+b.armorClass,0),magicSave=magic.reduce((n,b)=>n+b.savingThrows,0);
 const ac=calculateArmorClass({strengthScore:scores.strength,dexterityScore:scores.dexterity,armor,shieldEquipped:shield,shieldTrained:true,additionalBonus:magicAC});
 const trainedSaves=new Set<Ability>(['wisdom','charisma']),savingThrowBonuses={...calculateSavingThrows(scores,input.level,{savingThrows:[...trainedSaves]})};for(const ability of ABILITIES)savingThrowBonuses[ability]+=magicSave;
 const skillBonuses={...calculateSkillBonuses(scores,input.level,{skills:[...origin.skills]})},thaumaturgeBonus=thaumaturge?Math.max(1,mods.wisdom):0;skillBonuses.arcana+=thaumaturgeBonus;skillBonuses.religion+=thaumaturgeBonus;
 const abilityCheckModes=Object.fromEntries(ABILITIES.map(a=>[a,untrainedArmor&&(a==='strength'||a==='dexterity')?'disadvantage':'normal'])) as Record<Ability,D20Mode>;
 const skillModes=Object.fromEntries(SKILLS.map(s=>[s,s==='stealth'&&ac.stealthDisadvantageFromArmor?'disadvantage':abilityCheckModes[SKILL_ABILITIES[s]]])) as Record<Skill,D20Mode>;
 const advisories=origin.warnings.map((w,i)=>advisory('origin:'+i,'Competencia o dote de origen',w));
 if(input.clericSkills.some(s=>!(CLERIC_SKILL_OPTIONS as readonly Skill[]).includes(s)))advisories.push(advisory('skills','Habilidad fuera de la lista','Excepción de mesa a la lista de Clérigo.'));
 if(input.cantripIds.length!==cantripMaximum)advisories.push(advisory('cantrips','Cantidad de trucos',`Referencia SRD: ${cantripMaximum} trucos de clase; los de origen no cuentan.`));
 if(input.preparedIds.length!==preparedMaximum)advisories.push(advisory('prepared','Cantidad de conjuros preparados',`Referencia SRD: ${preparedMaximum} preparados de clase; los de origen y dominio no cuentan.`));
 if(untrainedArmor)advisories.push(advisory('armor','Armadura sin entrenamiento','Desventaja en pruebas, salvaciones y ataques con Fuerza o Destreza. No puedes lanzar conjuros.'));
 if(ac.heavyArmorStrengthRequirementUnmet)advisories.push(advisory('strength','Requisito de Fuerza','Velocidad reducida 10 pies.'));
 const grants=collectDamageDefenses({species:input.species,inventory}),damageImmunities=[...new Set(grants.filter(g=>g.kind==='immunity').map(g=>DAMAGE_NAMES[g.damageType]))],damageResistances=[...new Set(grants.filter(g=>g.kind==='resistance').map(g=>DAMAGE_NAMES[g.damageType]))].filter(n=>!damageImmunities.includes(n));
 return {level:input.level,subclass:input.subclass,divineOrder:input.divineOrder,protector,thaumaturgeBonus,abilityScores:scores,abilityModifiers:mods,proficiencyBonus:pb,trainedSkills:origin.skills,trainedSaves,skillBonuses,savingThrowBonuses,abilityCheckModes,skillModes,saveModes:abilityCheckModes,initiative:mods.dexterity+origin.initiativeBonus,initiativeMode:abilityCheckModes.dexterity,armorClass:ac.value,armorDescription:(armor?'Armadura equipada':'10 + DES')+(shield?' · escudo':'')+(magicAC?' · mejoras mágicas':''),untrainedArmor,spellcastingBlocked:untrainedArmor,maximumHitPoints:Math.max(1,8+mods.constitution)+(input.levelHitPointRolls??[]).reduce((sum,roll)=>sum+Math.max(1,roll+mods.constitution),0)+origin.bonusHitPointsPerLevel*input.level,hitDice:{total:input.level,die:8 as const},speedFeet:Math.max(0,origin.speedFeet-(ac.heavyArmorStrengthRequirementUnmet?10:0)),size:origin.size,languages:['Común',...input.standardLanguages.map(id=>RANGER_STANDARD_LANGUAGES[id])],inventory,origin,spells:origin.spells,damageImmunities,damageResistances,conditionImmunities:[] as string[],advisories,attunementMaximum:3 as const,spellAttackBonus:mods.wisdom+pb,spellSaveDC:8+mods.wisdom+pb,cantripMaximum,preparedMaximum,slotMaximum,slotLevel2Maximum,slotLevel3Maximum,channelDivinityMaximum,divineSparkDice:progress.divineSparkDice,searUndeadDice:progress.searUndead?Math.max(1,mods.wisdom):0,blessedHealer:progress.blessedHealer,domainPreparedIds:clericDomainSpellIds(input.level),preserveLifeMaximum:progress.domain?5*input.level:0};
}
export type CalculatedCleric=ReturnType<typeof calculateCleric>;
export function clericAttackProfiles(sheet:CalculatedCleric):readonly SheetAttackProfile[]{
 const mods=sheet.abilityModifiers,pb=sheet.proficiencyBonus,attackMode:D20Mode=sheet.untrainedArmor?'disadvantage':'normal';
 return [...basicEquippedWeaponProfiles(sheet.inventory,sheet.abilityScores,pb,sheet.protector).map(p=>{const stats=WEAPON_STATS[p.weaponId],heavy=!!stats.heavy&&sheet.abilityScores[stats.kind==='melee'?'strength':'dexterity']<13;return {...p,attackMode:heavy?'disadvantage' as const:attackMode,notes:[...p.notes,...(heavy?['Arma pesada: desventaja por no alcanzar 13.']:[])]};}),{selectionId:'unarmed',weaponId:'unarmed',name:'Golpe sin armas',ability:'strength',trained:true,attackMode,attackBonus:mods.strength+pb,damageBonus:mods.strength,damageDice:null,fixedDamage:1,magicEnhancement:0,notes:[]}];
}
const INPUT_KEYS=['classId','level','name','background','species','assignedAbilities','abilityGenerationMethod','increaseMode','plusTwoAbility','plusOneAbility','backgroundEquipment','backgroundMagicInitiate','humanSkill','humanFeat','humanFeatDetails','humanSize','elfLineage','elfSenseSkill','elfSpellAbility','equipmentChoice','inventoryActions','clericSkills','divineOrder','cantripIds','preparedIds','profile','companions','standardLanguages','subclass','levelHitPointRolls','level1PreparedIds','level1CantripIds','level2PreparedIds','level2CantripIds','level3PreparedIds','level3CantripIds','level4PreparedIds','level4CantripIds','level5PreparedIds','level5CantripIds','level4Improvement'];
function record(raw:unknown,label:string):Record<string,unknown>{if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new RangeError(label+' inválido');return raw as Record<string,unknown>;}
function onlyKeys(raw:Record<string,unknown>,keys:readonly string[],label:string){if(Object.keys(raw).some(k=>!keys.includes(k)))throw new RangeError(label+' contiene campos desconocidos');}
function integer(n:unknown,min:number,max:number,label:string):number{if(typeof n!=='number'||!Number.isSafeInteger(n)||n<min||n>max)throw new RangeError(label+' inválido');return n;}
export function initialClericState(input:GuidedClericInput):ClericState{const s=calculateCleric(input);return {hitPointsCurrent:s.maximumHitPoints,temporaryHitPoints:0,heroicInspiration:input.species==='human',spellSlotsRemaining:s.slotMaximum,...(s.slotLevel2Maximum?{spellSlotsLevel2Remaining:s.slotLevel2Maximum}:{}),...(s.slotLevel3Maximum?{spellSlotsLevel3Remaining:s.slotLevel3Maximum}:{}),...(s.channelDivinityMaximum?{channelDivinityRemaining:s.channelDivinityMaximum}:{})};}
export function validateClericState(input:GuidedClericInput,raw:unknown):ClericState{const s=record(raw,'Estado del Clérigo'),sheet=calculateCleric(input);onlyKeys(s,['hitPointsCurrent','temporaryHitPoints','heroicInspiration','manualDeathMarks','spellSlotsRemaining','spellSlotsLevel2Remaining','spellSlotsLevel3Remaining','channelDivinityRemaining','exhaustion'],'Estado del Clérigo');integer(s.hitPointsCurrent,0,sheet.maximumHitPoints,'PG actuales');integer(s.temporaryHitPoints,0,9999,'PG temporales');integer(s.spellSlotsRemaining,0,sheet.slotMaximum,'Espacios');if(sheet.slotLevel2Maximum)integer(s.spellSlotsLevel2Remaining,0,sheet.slotLevel2Maximum,'Espacios de nivel 2');else if(s.spellSlotsLevel2Remaining!==undefined)throw new RangeError('Espacios de nivel 2 no disponibles');if(sheet.slotLevel3Maximum)integer(s.spellSlotsLevel3Remaining,0,sheet.slotLevel3Maximum,'Espacios de nivel 3');else if(s.spellSlotsLevel3Remaining!==undefined)throw new RangeError('Espacios de nivel 3 no disponibles');if(sheet.channelDivinityMaximum)integer(s.channelDivinityRemaining,0,sheet.channelDivinityMaximum,'Canalizar divinidad');else if(s.channelDivinityRemaining!==undefined)throw new RangeError('Canalizar divinidad no disponible');optionalExhaustion(s.exhaustion);if(typeof s.heroicInspiration!=='boolean')throw new RangeError('Inspiración inválida');if(s.manualDeathMarks!==undefined){const m=record(s.manualDeathMarks,'Salvaciones de muerte');onlyKeys(m,['successes','failures'],'Salvaciones de muerte');for(const key of ['successes','failures'])if(!Array.isArray(m[key])||(m[key] as unknown[]).length!==3||(m[key] as unknown[]).some(v=>typeof v!=='boolean'))throw new RangeError('Salvaciones de muerte inválidas');}return s as unknown as ClericState;}
export function validateClericSnapshot(raw:unknown):ClericSnapshot{const s=record(raw,'Guardado');onlyKeys(s,['schemaVersion','ruleset','input','clericState'],'Guardado');if(s.schemaVersion!==11||s.ruleset!=='dnd-2024')throw new RangeError('Esquema de Clérigo no válido');const input=record(s.input,'Elecciones');onlyKeys(input,INPUT_KEYS,'Elecciones del Clérigo');validateClericState(input as unknown as GuidedClericInput,s.clericState);return JSON.parse(JSON.stringify(s)) as ClericSnapshot;}
export function makeClericSnapshot(input:GuidedClericInput,state:ClericState):ClericSnapshot{return validateClericSnapshot({schemaVersion:11,ruleset:'dnd-2024',input,clericState:state});}
function withoutDeathMarks(state:ClericState){const {manualDeathMarks,...remaining}=state;void manualDeathMarks;return remaining;}
export function adjustClericHealth(input:GuidedClericInput,state:ClericState,delta:number,temporary=false):ClericState{validateClericState(input,state);integer(delta,-100000,100000,'Variación de PG');if(temporary)return {...state,temporaryHitPoints:Math.max(0,Math.min(9999,state.temporaryHitPoints+delta))};if(delta>=0){const hp=Math.min(calculateCleric(input).maximumHitPoints,state.hitPointsCurrent+delta);return {...(hp>state.hitPointsCurrent?withoutDeathMarks(state):state),hitPointsCurrent:hp};}const absorbed=Math.min(-delta,state.temporaryHitPoints);return {...state,temporaryHitPoints:state.temporaryHitPoints-absorbed,hitPointsCurrent:Math.max(0,state.hitPointsCurrent+delta+absorbed)};}
export function adjustClericResource(input:GuidedClericInput,state:ClericState,delta:-1|1,key:'spellSlotsRemaining'|'spellSlotsLevel2Remaining'|'spellSlotsLevel3Remaining'|'channelDivinityRemaining'='spellSlotsRemaining'){validateClericState(input,state);if((delta!==-1&&delta!==1)||!['spellSlotsRemaining','spellSlotsLevel2Remaining','spellSlotsLevel3Remaining','channelDivinityRemaining'].includes(key)||state[key]===undefined)throw new RangeError('Recurso inválido');return validateClericState(input,{...state,[key]:state[key]!+delta});}
export function shortRestCleric(input:GuidedClericInput,state:ClericState):ClericState{validateClericState(input,state);ensureExhaustionRestAllowed(state);if(state.hitPointsCurrent===0)throw new RangeError('El descanso corto requiere al menos 1 PG al comenzar');return {...state,...(input.level>=2?{channelDivinityRemaining:Math.min(calculateCleric(input).channelDivinityMaximum,state.channelDivinityRemaining!+1)}:{})};}
export function longRestCleric(input:GuidedClericInput,state:ClericState,preparedIds:readonly string[]=input.preparedIds){validateClericState(input,state);ensureExhaustionRestAllowed(state);if(state.hitPointsCurrent===0)throw new RangeError('El descanso largo requiere al menos 1 PG al comenzar');const next={...input,preparedIds},sheet=calculateCleric(next);return {input:next,state:{...withoutDeathMarks(state),hitPointsCurrent:sheet.maximumHitPoints,temporaryHitPoints:0,heroicInspiration:input.species==='human'||state.heroicInspiration,spellSlotsRemaining:sheet.slotMaximum,...(sheet.slotLevel2Maximum?{spellSlotsLevel2Remaining:sheet.slotLevel2Maximum}:{}),...(sheet.slotLevel3Maximum?{spellSlotsLevel3Remaining:sheet.slotLevel3Maximum}:{}),...(sheet.channelDivinityMaximum?{channelDivinityRemaining:sheet.channelDivinityMaximum}:{}),...exhaustionAfterRest(state)}};}
/** Conserva los usos gastados y el daño sufrido; nunca crea un campo de un nivel no disponible. */
export function reconcileClericEditedState(oldInput:GuidedClericInput,newInput:GuidedClericInput,state:ClericState){
 validateClericState(oldInput,state);const before=calculateCleric(oldInput),after=calculateCleric(newInput);
 const remaining=(available:number,oldMax:number,newMax:number)=>Math.max(0,Math.min(newMax,available+newMax-oldMax));
 const {spellSlotsLevel2Remaining,spellSlotsLevel3Remaining,channelDivinityRemaining,...rest}=state;
 return validateClericState(newInput,{...rest,hitPointsCurrent:state.hitPointsCurrent===0?0:Math.min(after.maximumHitPoints,Math.max(1,state.hitPointsCurrent+after.maximumHitPoints-before.maximumHitPoints)),spellSlotsRemaining:remaining(state.spellSlotsRemaining,before.slotMaximum,after.slotMaximum),...(after.slotLevel2Maximum?{spellSlotsLevel2Remaining:remaining(spellSlotsLevel2Remaining??0,before.slotLevel2Maximum,after.slotLevel2Maximum)}:{}),...(after.slotLevel3Maximum?{spellSlotsLevel3Remaining:remaining(spellSlotsLevel3Remaining??0,before.slotLevel3Maximum,after.slotLevel3Maximum)}:{}),...(after.channelDivinityMaximum?{channelDivinityRemaining:remaining(channelDivinityRemaining??0,before.channelDivinityMaximum,after.channelDivinityMaximum)}:{})});
}
export type ClericChannelEffect='heal'|'damage'|'turn_undead';
/** Preservar vida se resuelve en mesa, marcando el mismo contador a mano.
 * Chispa y Abrasar muertos vivientes usan un solo gasto por activación. */
export function activateClericChannel(input:GuidedClericInput,state:ClericState,effect:ClericChannelEffect,sear=false,draw?:()=>number){
 validateClericState(input,state);const sheet=calculateCleric(input);
 if(!['heal','damage','turn_undead'].includes(effect)||!sheet.channelDivinityMaximum||!state.channelDivinityRemaining||state.hitPointsCurrent===0||state.exhaustion===6)throw new RangeError('No puedes utilizar Canalizar divinidad');
 if(typeof sear!=='boolean'||(sear&&(effect!=='turn_undead'||!sheet.searUndeadDice)))throw new RangeError('Abrasar muertos vivientes no disponible');
 const count=effect==='turn_undead'?(sear?sheet.searUndeadDice:0):sheet.divineSparkDice;
 const dice=Array.from({length:count},()=>rollDie(8,draw)),bonus=effect==='turn_undead'?0:sheet.abilityModifiers.wisdom;
 const total=Math.max(0,dice.reduce((a,b)=>a+b,bonus));
 return {state:adjustClericResource(input,state,-1,'channelDivinityRemaining'),effect,dice,bonus,total,halfDamage:effect==='damage'?Math.floor(total/2):0,saveDC:sheet.spellSaveDC,sear};
}
export function clericTraits(input:GuidedClericInput,sheet:CalculatedCleric):TraitCollection{
 const trait=(id:string,title:string,summary:string,details:readonly string[],automation:CharacterTrait['automation']='manual',group:CharacterTrait['group']='class',source='Clérigo'):CharacterTrait=>({id,title,summary,details,automation,group,source,...(group==='class'?{level:1}:{})});const bg=BACKGROUNDS[input.background];
 const traits=[trait('cleric:spellcasting','Lanzamiento de conjuros',`Sabiduría · CD ${sheet.spellSaveDC} · ataque ${sheet.spellAttackBonus>=0?'+':''}${sheet.spellAttackBonus}.`,[`${sheet.cantripMaximum} trucos, ${sheet.preparedMaximum} preparados ordinarios y ${sheet.slotMaximum} espacios de nivel 1${sheet.slotLevel2Maximum?` + ${sheet.slotLevel2Maximum} de nivel 2`:''}${sheet.slotLevel3Maximum?` + ${sheet.slotLevel3Maximum} de nivel 3`:''}. Puedes sustituir cualquier preparado al terminar un descanso largo. Símbolo sagrado como foco; rituales si están preparados.`],'partial'),trait('cleric:divine_order','Orden divina · '+CLERIC_DIVINE_ORDERS[input.divineOrder].name,CLERIC_DIVINE_ORDERS[input.divineOrder].description,input.divineOrder==='thaumaturge'?[`Bonificador actual: +${sheet.thaumaturgeBonus} a Arcana y Religión; no otorga competencia.`]:[],'calculated'),trait('cleric:training','Competencias','Salvaciones SAB y CAR; armas sencillas; armaduras ligeras y medias, escudos.'+(sheet.protector?' También armas marciales y armaduras pesadas.':''),[...sheet.origin.tools].map(t=>TOOL_NAMES[t]),'calculated'),trait('cleric:species',SPECIES_NAMES[input.species],SPECIES_TRAIT_EXPLANATIONS[input.species]??'Rasgos de especie.',[],'partial','species',SPECIES_NAMES[input.species]),trait('cleric:origin:background','Dote de trasfondo',ORIGIN_FEAT_EXPLANATIONS[bg.feat]??bg.feat,[],'partial','feats',bg.name)];
 if(sheet.origin.humanFeat)traits.push(trait('cleric:origin:human',sheet.origin.humanFeat,ORIGIN_FEAT_EXPLANATIONS[input.humanFeat!]??'Dote de origen.',[],'partial','feats','Humano'));
 if(input.level>=2){
 traits.push({...trait('cleric:channel_divinity','Canalizar divinidad',`${sheet.channelDivinityMaximum} usos compartidos: recupera uno en descanso corto y todos en largo.`,[`CD ${sheet.spellSaveDC}. No consume espacios de conjuro.`],'partial'),level:2});
 traits.push({...trait('cleric:divine_spark','Chispa divina','Acción de magia sobre otra criatura visible a 30 pies. 1d8 + SAB de curación o daño radiante/necrótico.',[`Salvación de CON CD ${sheet.spellSaveDC}, mitad de daño al superar. Se aplica a otra criatura en mesa.`],'partial'),level:2});
 traits.push({...trait('cleric:turn_undead','Expulsar muertos vivientes','Acción de magia: muertos vivientes elegidos a 30 pies, salvación de SAB. Si fallan, se asustan, quedan incapacitados y se alejan durante 1 minuto.',['Termina si reciben daño (salvo Abrasar muertos vivientes), quedas incapacitado o mueres.'],'partial'),level:2});
 }
 if(input.level>=3){
 const domain=(id:string,title:string,summary:string,details:readonly string[],automation:CharacterTrait['automation'])=>({...trait(id,title,summary,details,automation,'subclass',CLERIC_SUBCLASS.name),level:3});
 traits.push(domain('cleric:life_spells','Conjuros del Dominio de la Vida','Ayuda, Bendición, Curar heridas y Restablecimiento menor siempre preparados.'+(input.level>=5?' También Palabra de curación en masa y Revivir.':''),['No cuentan para los preparados ordinarios.'],'calculated'));
 traits.push(domain('cleric:disciple_of_life','Discípulo de la Vida','Curación de PG mediante conjuro con espacio: +2 + nivel del espacio a cada criatura en el turno de lanzamiento.',['No se suma a PG temporales, aumentos de máximo, Canalizar divinidad ni lanzamientos sin espacio.'],'partial'));
 traits.push(domain('cleric:preserve_life','Preservar vida','Gasta un uso de Canalizar divinidad: reparte hasta '+sheet.preserveLifeMaximum+' PG entre criaturas maltrechas a 30 pies.',['La curación no puede dejar a ninguna criatura por encima de la mitad de sus PG máximos. Puedes incluirte a ti mismo. Reparte los PG manualmente y marca un uso del contador común de Canalizar divinidad.'],'manual'));
 }
 if(input.level>=4){
  const improvement=input.level4Improvement!;
  traits.push({...trait('cleric:improvement4',improvement.mode==='feat'?ALTERNATIVE_FEATS[improvement.feat!]:'Mejora de característica',improvement.mode==='feat'?ALTERNATIVE_FEAT_DESCRIPTIONS[improvement.feat!]:improvement.mode==='plus_two'?'+2 '+improvement.first:'+1 '+improvement.first+' y +1 '+improvement.second,[],improvement.mode==='feat'?'partial':'calculated','feats','Nivel 4'),level:4});
 }
 if(input.level>=5)traits.push({...trait('cleric:sear_undead','Abrasar muertos vivientes',`Cuando expulsas muertos vivientes, puedes tirar ${sheet.searUndeadDice}d8 de daño radiante para los que fallen la salvación. No interrumpe la expulsión.`,['El daño no cuesta un uso adicional ni se aplica en una salvación superada.'],'partial'),level:5});
 if(input.level>=6)traits.push({...trait('cleric:blessed_healer','Sanador bendito','Al lanzar un conjuro con espacio que restaure PG a otra criatura, recuperas 2 + nivel del espacio PG.', ['Solo una vez por lanzamiento, no por criatura. Confirma la curación real en la ficha del conjuro.'],'partial','subclass',CLERIC_SUBCLASS.name),level:6});
 return {traits,pendingAutomation:['Turnos, objetivos, concentración, duración y efectos se resuelven en mesa.']};
}
