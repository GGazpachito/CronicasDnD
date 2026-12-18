import {optionalExhaustion,exhaustionAfterRest,ensureExhaustionRestAllowed,type ExhaustionState} from './exhaustion';
/** Paso 138. Monje de niveles 1 a 20, auditoría de cierre. Selección, proyección y estado de partida separados. */
import {ABILITIES,abilityModifiers,type Ability} from './abilities';
import {SKILLS,SKILL_ABILITIES,calculateSkillBonuses,calculateSavingThrows,type Skill} from './proficiencies';
import {calculateCharacterOrigin,type CharacterOriginSelection} from './character-origin';
import {monkInventory,MONK_TOOL_OPTIONS,type MonkInventoryInput} from './monk-inventory';
import {MONK_IMPLEMENTED_MAX_LEVEL,MONK_SUBCLASS,monkProgression} from './monk-progression';
import {appendLevelHitPointRoll,validateLevelHitPointRolls} from './level-hit-points';
import type {LevelDownSummary} from './level-down';
import {validateCharacterProfile,type CharacterProfile} from './character-profile';
import {validateCompanionSheets,type CompanionSheet} from './companions';
import {equippedArmor,hasEquippedShield,type InventoryState} from './inventory';
import {calculateArmorClass} from './defense';
import {collectMagicWardBonuses} from './magic-wards';
import {collectDamageDefenses} from './damage-defenses';
import {SIMPLE_WEAPON_IDS,basicEquippedWeaponProfiles,type SheetAttackProfile} from './basic-weapon-profile';
import {equippedWeaponChoices,WEAPON_STATS} from './attacks';
import type {WeaponId} from './martial';
import {resolveD20,type D20Mode,type D20Result} from './d20';
import type {IncomingDamageType} from './incoming';
import type {RuleAdvisory} from './rule-advisories';
import type {TraitCollection,CharacterTrait} from './traits';
import {BACKGROUNDS,SPECIES_NAMES} from './guided';
import {TOOL_NAMES,validateHumanOriginFeat} from './origin-feats';
import {grantsFromMagicInitiate} from './origin-magic';
import {applyFighterAbilityImprovement,type FighterAbilityImprovement} from './progression';
import {ALTERNATIVE_FEATS,ALTERNATIVE_FEAT_DESCRIPTIONS} from './feats';
import {EPIC_BOONS} from './epic-boons';
import {applyLevel19Choice,type Level19Choice} from './level19-feats';
import {WIZARD_EPIC_BOON_DESCRIPTIONS} from './wizard-epic-boons';
export const MONK_SKILL_OPTIONS=['acrobatics','athletics','history','insight','religion','stealth'] as const satisfies readonly Skill[];
export type GuidedMonkInput=CharacterOriginSelection & MonkInventoryInput & Readonly<{
 classId:'monk';level:1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20;epicBoon?:Level19Choice['epicBoon'];level19Feat?:FighterAbilityImprovement;level4Improvement?:FighterAbilityImprovement;level8Improvement?:FighterAbilityImprovement;level12Improvement?:FighterAbilityImprovement;level16Improvement?:FighterAbilityImprovement;subclass?:typeof MONK_SUBCLASS.id;levelHitPointRolls?:readonly number[];name:string;monkSkills:readonly Skill[];profile?:CharacterProfile;companions?:readonly CompanionSheet[];
}>;
export type MonkDeathMarks=Readonly<{successes:readonly [boolean,boolean,boolean];failures:readonly [boolean,boolean,boolean]}>;
export type MonkState=ExhaustionState & Readonly<{hitPointsCurrent:number;temporaryHitPoints:number;spentHitDice:number;heroicInspiration:boolean;manualDeathMarks?:MonkDeathMarks;focusRemaining?:number;uncannyMetabolismUsed?:boolean;wholenessOfBodySpent?:number;epicFateUsed?:boolean}>;
export type MonkSnapshot=Readonly<{schemaVersion:6;ruleset:'dnd-2024';input:GuidedMonkInput;monkState:MonkState}>;
const DAMAGE_NAMES:Record<IncomingDamageType,string>={acid:'Ácido',bludgeoning:'Contundente',cold:'Frío',fire:'Fuego',force:'Fuerza',lightning:'Relámpago',necrotic:'Necrótico',piercing:'Perforante',poison:'Veneno',psychic:'Psíquico',radiant:'Radiante',slashing:'Cortante',thunder:'Trueno'};
const advisory=(id:string,summary:string,explanation:string):RuleAdvisory=>({id:'monk:'+id,summary,explanation,source:'SRD 5.2.1'});
export function isMonkWeapon(id:WeaponId){const stats=WEAPON_STATS[id];return stats.kind==='melee'&&(SIMPLE_WEAPON_IDS.has(id)||stats.light===true);}
export function monkWeaponTrained(id:WeaponId){return SIMPLE_WEAPON_IDS.has(id)||WEAPON_STATS[id].light===true;}
export function monkMartialArtsEligible(inventory:InventoryState){return !equippedArmor(inventory)&&!hasEquippedShield(inventory)&&equippedWeaponChoices(inventory).every(w=>isMonkWeapon(w.weaponId));}
export function defaultMonkInput():GuidedMonkInput{return {classId:'monk',level:1,name:'',background:'criminal',species:'human',assignedAbilities:{strength:10,dexterity:15,constitution:13,intelligence:8,wisdom:14,charisma:12},abilityGenerationMethod:'standard_array',increaseMode:'two_plus_one',plusTwoAbility:'dexterity',plusOneAbility:'constitution',monkSkills:['acrobatics','insight'],monkTool:'woodcarvers_tools',equipmentChoice:'equipment',backgroundEquipment:{startingPackage:'a'},humanSize:'medium',humanSkill:'perception',humanFeat:'savage_attacker'};}
export function calculateMonk(input:GuidedMonkInput){
 if(!input||typeof input!=='object'||input.classId!=='monk'||!Number.isInteger(input.level)||input.level<1||input.level>MONK_IMPLEMENTED_MAX_LEVEL)throw new RangeError('Monje: nivel no implementado');
 validateLevelHitPointRolls(input.level,input.levelHitPointRolls,8);
 if(input.level>=2&&input.levelHitPointRolls===undefined)throw new RangeError('Faltan los dados de golpe de la progresión');
 if(input.level>=3?input.subclass!==MONK_SUBCLASS.id:input.subclass!==undefined)throw new RangeError('Subclase de Monje no válida para el nivel');
 if(input.level<4&&input.level4Improvement!==undefined)throw new RangeError('La dote de nivel 4 todavía no está disponible');
 if(input.level>=4&&!input.level4Improvement)throw new RangeError('Elige una mejora de característica o dote de nivel 4');
 if(input.level<8&&input.level8Improvement!==undefined)throw new RangeError('La dote de nivel 8 todavía no está disponible');
 if(input.level>=8&&!input.level8Improvement)throw new RangeError('Elige una mejora de característica o dote de nivel 8');
 if(input.level<12&&input.level12Improvement!==undefined)throw new RangeError('La dote de nivel 12 todavía no está disponible');
 if(input.level>=12&&!input.level12Improvement)throw new RangeError('Elige una mejora de característica o dote de nivel 12');
 if(input.level<16&&input.level16Improvement!==undefined)throw new RangeError('La dote de nivel 16 todavía no está disponible');
 if(input.level>=16&&!input.level16Improvement)throw new RangeError('Elige una mejora de característica o dote de nivel 16');
 if(input.level<19&&(input.epicBoon!==undefined||input.level19Feat!==undefined))throw new RangeError('Dote de nivel 19 no disponible');
 if(input.level>=19&&((input.epicBoon!==undefined)===(input.level19Feat!==undefined)))throw new RangeError('Elige exclusivamente un beneficio épico u otra dote de nivel 19');
 if(typeof input.name!=='string'||!input.name.trim()||input.name.length>120)throw new RangeError('Introduce un nombre válido');
 if(!Array.isArray(input.monkSkills)||input.monkSkills.length!==2||new Set(input.monkSkills).size!==2||input.monkSkills.some(s=>!SKILLS.includes(s)))throw new RangeError('Elige dos habilidades distintas');
 if(!MONK_TOOL_OPTIONS.includes(input.monkTool))throw new RangeError('Herramienta del Monje desconocida');
 if(input.profile!==undefined)validateCharacterProfile(input.profile);
 if(input.companions!==undefined)validateCompanionSheets(input.companions);
 const origin=calculateCharacterOrigin(input,input.level,input.monkSkills,[input.monkTool]);
 // El origen se calcula desde cero; las dotes posteriores nunca modifican las elecciones iniciales.
 for(const level of [4,8,12,16,19] as const){
  if(input.level<level)continue;
  const choice=(level===4?input.level4Improvement:level===8?input.level8Improvement:level===12?input.level12Improvement:level===16?input.level16Improvement:input.level19Feat);
  const humanFeat=input.species==='human'?input.humanFeat:undefined;
  const context={classId:'monk' as const,backgroundFeat:origin.backgroundFeat,humanFeat,humanMagicList:humanFeat==='magic_initiate'?input.humanFeatDetails?.magicInitiate?.list:undefined,otherFeats:[input.level4Improvement,input.level8Improvement,input.level12Improvement,input.level16Improvement].slice(0,level===19?4:level/4-1)};
  origin.scores={...(level===19?applyLevel19Choice(origin.scores,input,context):applyFighterAbilityImprovement(origin.scores,choice!,level,context))};
  if(choice?.mode==='feat'){
   if(choice.feat==='alert')origin.initiativeBonus=monkProgression(input.level).proficiencyBonus;
   if(choice.feat==='skilled'||choice.feat==='magic_initiate'){
    const selected=validateHumanOriginFeat(choice.feat,choice.details,input.level);
    for(const skill of selected.skillProficiencies){if(origin.skills.has(skill))origin.warnings.push('Competencia repetida: '+skill+'. No se suma dos veces.');origin.skills.add(skill);}
    for(const tool of selected.toolProficiencies){if(origin.tools.has(tool))origin.warnings.push('Competencia repetida: '+TOOL_NAMES[tool]+'. No se suma dos veces.');origin.tools.add(tool);}
    if(selected.magicInitiate)origin.spells.push(...grantsFromMagicInitiate(selected.magicInitiate,'level_feat').map(grant=>({...grant,sourceInstance:`nivel ${level}`})));
   }
  }
 }
 if(input.level===20)origin.scores={...origin.scores,dexterity:Math.min(25,origin.scores.dexterity+4),wisdom:Math.min(25,origin.scores.wisdom+4)};
 const progression=monkProgression(input.level),scores=origin.scores,mods=abilityModifiers(scores),pb=progression.proficiencyBonus;
 const inventory=monkInventory(input),armor=equippedArmor(inventory),shield=hasEquippedShield(inventory),martialArts=monkMartialArtsEligible(inventory);
 const magicBonuses=collectMagicWardBonuses(inventory.magicItems).filter(b=>!inventory.magicItems.some(item=>item.instanceId===b.id&&item.itemId==='shield_enhancement'));
 const magicAC=magicBonuses.reduce((sum,b)=>sum+b.armorClass,0),magicSave=magicBonuses.reduce((sum,b)=>sum+b.savingThrows,0);
 const unarmored=!armor&&!shield, useMonkFormula=unarmored&&mods.wisdom>=0;
 const ac=calculateArmorClass({strengthScore:scores.strength,dexterityScore:scores.dexterity,armor,shieldEquipped:shield,shieldTrained:false,additionalBonus:magicAC,...(useMonkFormula?{alternateFormula:{id:'monk:unarmored',base:10+mods.wisdom,addDexterity:true,dexterityCap:null}}:{})});
 const trainedSaves=new Set<Ability>(input.level>=14?ABILITIES:['strength','dexterity']);
 const savingThrowBonuses={...calculateSavingThrows(scores,input.level,{savingThrows:[...trainedSaves]})};for(const ability of ABILITIES)savingThrowBonuses[ability]+=magicSave;
 const skillBonuses=calculateSkillBonuses(scores,input.level,{skills:[...origin.skills]});
 const skillModes=Object.fromEntries(SKILLS.map(skill=>[skill,armor&&(['strength','dexterity'] as readonly Ability[]).includes(SKILL_ABILITIES[skill])||skill==='stealth'&&ac.stealthDisadvantageFromArmor?'disadvantage':'normal'])) as Record<Skill,D20Mode>;
 const saveModes=Object.fromEntries(ABILITIES.map(a=>[a,armor&&(a==='strength'||a==='dexterity')?'disadvantage':'normal'])) as Record<Ability,D20Mode>;
 const warnings:RuleAdvisory[]=origin.warnings.map((w,i)=>advisory('origin:'+i,'Competencia o dote de origen',w));
 if(input.monkSkills.some(s=>!(MONK_SKILL_OPTIONS as readonly Skill[]).includes(s)))warnings.push(advisory('skills','Habilidad fuera de la lista recomendada','El SRD recomienda dos habilidades de la lista de Monje.'));
 if(armor)warnings.push(advisory('armor','Armadura sin entrenamiento','Desventaja en pruebas de d20 de Fuerza o Destreza; no puedes lanzar conjuros.'));
 if(shield)warnings.push(advisory('shield','Escudo sin entrenamiento','No suma CA; también impide Defensa sin armadura y Artes marciales.'));
 if(!martialArts)warnings.push(advisory('martial','Artes marciales no activas por equipo','Requiere no llevar armadura ni escudo y empuñar solo armas de Monje.'));
 if(ac.heavyArmorStrengthRequirementUnmet)warnings.push(advisory('strength','Requisito de Fuerza de la armadura','Velocidad reducida 10 pies.'));
 const grants=collectDamageDefenses({species:input.species,inventory});
 const damageImmunities=[...new Set(grants.filter(g=>g.kind==='immunity').map(g=>DAMAGE_NAMES[g.damageType]))];
 const damageResistances=[...new Set(grants.filter(g=>g.kind==='resistance').map(g=>DAMAGE_NAMES[g.damageType]))].filter(name=>!damageImmunities.includes(name));
 const maximumHitPoints=Math.max(1,8+mods.constitution)+(input.levelHitPointRolls??[]).reduce((sum,roll)=>sum+Math.max(1,roll+mods.constitution),0)+origin.bonusHitPointsPerLevel*input.level;
 return {level:input.level,abilityScores:scores,abilityModifiers:mods,proficiencyBonus:pb,skillBonuses,savingThrowBonuses,trainedSkills:origin.skills,trainedSaves,skillModes,saveModes,
  initiative:mods.dexterity+origin.initiativeBonus,initiativeMode:(armor?'disadvantage':'normal') as D20Mode,armorClass:ac.value,armorDescription:(useMonkFormula?'Defensa sin armadura: 10 + DES + SAB':armor?'Armadura equipada':'10 + DES')+(magicAC?' · mejoras mágicas':''),
  maximumHitPoints,hitDice:{total:input.level,die:8 as const},speedFeet:Math.max(0,origin.speedFeet+(unarmored?progression.unarmoredMovement:0)-(ac.heavyArmorStrengthRequirementUnmet?10:0)),size:origin.size,
  inventory,martialArts,martialArtsDie:progression.martialArtsDie,focusMaximum:progression.focusMaximum,focusSaveDC:8+pb+mods.wisdom,attacksPerAction:input.level>=5?2:1,empoweredStrikes:input.level>=6,evasion:input.level>=7,acrobaticMovement:input.level>=9&&unarmored,heightenedFocus:input.level>=10,selfRestoration:input.level>=10,fleetStep:input.level>=11,deflectEnergy:input.level>=13,disciplinedSurvivor:input.level>=14,perfectFocus:input.level>=15,quiveringPalm:input.level>=17,superiorDefense:input.level>=18,bodyAndMind:input.level===20,epicBoon:input.epicBoon,truesightFeet:input.epicBoon?.id==='truesight'?60:0,flurryStrikes:input.level<2?0:input.level>=10?3:2,patientDefenseTemporaryDice:input.level>=10?2:0,wholenessOfBodyMaximum:input.level>=6?Math.max(1,mods.wisdom):0,subclass:input.subclass,slowFallReduction:input.level>=4?5*input.level:0,features:progression.features,origin,spells:origin.spells,damageImmunities,damageResistances,conditionImmunities:[] as string[],advisories:warnings,armorWorn:!!armor};
}
export type CalculatedMonk=ReturnType<typeof calculateMonk>;
/** Un golpe sin armas es un ataque virtual, no un artículo de inventario. */
export function monkAttackProfiles(sheet:CalculatedMonk):readonly SheetAttackProfile[]{
 const arts=sheet.martialArts;
 const mods=sheet.abilityModifiers,pb=sheet.proficiencyBonus,die=sheet.martialArtsDie;
 const ability=sheet.abilityScores.dexterity>=sheet.abilityScores.strength?'dexterity':'strength';
 const mode:D20Mode=sheet.armorWorn?'disadvantage':'normal';
 const profiles:SheetAttackProfile[]=basicEquippedWeaponProfiles(sheet.inventory,sheet.abilityScores,pb).map(profile=>{
  const eligible=arts&&isMonkWeapon(profile.weaponId),trained=monkWeaponTrained(profile.weaponId);
  const stat=eligible||WEAPON_STATS[profile.weaponId].finesse?ability:profile.ability,modifier=mods[stat],enchantment=profile.magicEnhancement;
  const native=profile.damageDice;
  const useDie=eligible&&(!native||die+1>=native.count*(native.sides+1));
  return {...profile,ability:stat,trained,attackBonus:modifier+(trained?pb:0)+enchantment,damageBonus:modifier+enchantment,
   damageDice:useDie?{count:1,sides:die}:native,fixedDamage:useDie?0:profile.fixedDamage,attackMode:mode,
   notes:[...(trained?[]:['Sin competencia con esta arma.']),...(enchantment?[`Mejora mágica +${enchantment}.`]:[]),...(eligible?[`Artes marciales: ${stat==='dexterity'?'DES':'FUE'}${useDie?' · d'+die:''}.`]:[])]};
 });
 const unarmedAbility=arts?ability:'strength',unarmedModifier=mods[unarmedAbility],unarmedDie=arts;
 return [{selectionId:'monk:unarmed',weaponId:'unarmed',name:'Golpe sin armas',ability:unarmedAbility,trained:true,attackBonus:unarmedModifier+pb,damageBonus:unarmedModifier,
  damageDice:unarmedDie?{count:1,sides:die}:null,fixedDamage:unarmedDie?0:1,magicEnhancement:0,attackMode:mode,
  notes:[unarmedAbility==='dexterity'?'DES':'FUE',...(arts?['Acción adicional disponible.']:[]),'Agarre o empujón: CD '+(8+pb+unarmedModifier)+'.']},...profiles];
}
const INPUT_KEYS=['classId','level','subclass','levelHitPointRolls','level4Improvement','level8Improvement','level12Improvement','level16Improvement','epicBoon','level19Feat','name','background','species','assignedAbilities','abilityGenerationMethod','increaseMode','plusTwoAbility','plusOneAbility','monkSkills','monkTool','equipmentChoice','backgroundEquipment','inventoryActions','backgroundMagicInitiate','humanSkill','humanFeat','humanFeatDetails','humanSize','elfLineage','elfSenseSkill','elfSpellAbility','profile','companions'];
function record(raw:unknown,label:string):Record<string,unknown>{if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new RangeError(label+' inválido');return raw as Record<string,unknown>;}
function onlyKeys(raw:Record<string,unknown>,keys:readonly string[],label:string){if(Object.keys(raw).some(k=>!keys.includes(k)))throw new RangeError(label+' contiene campos desconocidos');}
function integer(n:unknown,min:number,max:number,label:string):number{if(typeof n!=='number'||!Number.isSafeInteger(n)||n<min||n>max)throw new RangeError(label+' inválido');return n;}
export function initialMonkState(input:GuidedMonkInput):MonkState{return {hitPointsCurrent:calculateMonk(input).maximumHitPoints,temporaryHitPoints:0,spentHitDice:0,heroicInspiration:input.species==='human',...(input.level>=2?{focusRemaining:monkProgression(input.level).focusMaximum,uncannyMetabolismUsed:false}:{}),...(input.level>=6?{wholenessOfBodySpent:0}:{}),...(input.epicBoon?.id==='fate'?{epicFateUsed:false}:{})};}
export function validateMonkState(input:GuidedMonkInput,raw:unknown):MonkState{
 const s=record(raw,'Estado del Monje'),sheet=calculateMonk(input);
 onlyKeys(s,['exhaustion','hitPointsCurrent','temporaryHitPoints','spentHitDice','heroicInspiration','manualDeathMarks','focusRemaining','uncannyMetabolismUsed','wholenessOfBodySpent','epicFateUsed'],'Estado del Monje');optionalExhaustion(s.exhaustion);
 integer(s.hitPointsCurrent,0,sheet.maximumHitPoints,'PG actuales');integer(s.temporaryHitPoints,0,9999,'PG temporales');integer(s.spentHitDice,0,input.level,'Dados de golpe gastados');
 if(input.level>=2){integer(s.focusRemaining,0,sheet.focusMaximum,'Puntos de concentración');if(typeof s.uncannyMetabolismUsed!=='boolean')throw new RangeError('Estado de Metabolismo extraordinario inválido');}
 else if(s.focusRemaining!==undefined||s.uncannyMetabolismUsed!==undefined)throw new RangeError('Concentración no disponible en nivel 1');
 // Se guardan usos gastados, no disponibles: un cambio de SAB no repone usos.
 if(input.level>=6)integer(s.wholenessOfBodySpent,0,10,'Usos gastados de Plenitud corporal');
 else if(s.wholenessOfBodySpent!==undefined)throw new RangeError('Plenitud corporal no disponible antes de nivel 6');
 if(input.epicBoon?.id==='fate'?typeof s.epicFateUsed!=='boolean':s.epicFateUsed!==undefined)throw new RangeError('Estado de Destino inválido');
 if(typeof s.heroicInspiration!=='boolean')throw new RangeError('Inspiración heroica inválida');
 if(s.manualDeathMarks!==undefined){const marks=record(s.manualDeathMarks,'Salvaciones de muerte');onlyKeys(marks,['successes','failures'],'Salvaciones de muerte');for(const key of ['successes','failures'])if(!Array.isArray(marks[key])||(marks[key] as unknown[]).length!==3||(marks[key] as unknown[]).some(v=>typeof v!=='boolean'))throw new RangeError('Salvaciones de muerte inválidas');}
 return s as unknown as MonkState;
}
export function validateMonkSnapshot(raw:unknown):MonkSnapshot{
 const s=record(raw,'Guardado');onlyKeys(s,['schemaVersion','ruleset','input','monkState'],'Guardado');
 if(s.schemaVersion!==6||s.ruleset!=='dnd-2024')throw new RangeError('Esquema de Monje no válido');
 const input=record(s.input,'Elecciones');onlyKeys(input,INPUT_KEYS,'Elecciones del Monje');
 validateMonkState(input as unknown as GuidedMonkInput,s.monkState);
 return JSON.parse(JSON.stringify(s)) as MonkSnapshot;
}
export function makeMonkSnapshot(input:GuidedMonkInput,state:MonkState):MonkSnapshot{return validateMonkSnapshot({schemaVersion:6,ruleset:'dnd-2024',input,monkState:state});}
export function adjustMonkHealth(input:GuidedMonkInput,state:MonkState,delta:number,temporary=false):MonkState{
 const sheet=calculateMonk(input);integer(delta,-100000,100000,'Variación de PG');validateMonkState(input,state);
 if(temporary)return {...state,temporaryHitPoints:Math.max(0,Math.min(9999,state.temporaryHitPoints+delta))};
 if(delta>=0)return {...state,hitPointsCurrent:Math.min(sheet.maximumHitPoints,state.hitPointsCurrent+delta)};
 const absorbed=Math.min(-delta,state.temporaryHitPoints);
 return {...state,temporaryHitPoints:state.temporaryHitPoints-absorbed,hitPointsCurrent:Math.max(0,state.hitPointsCurrent+delta+absorbed)};
}
export function shortRestMonk(input:GuidedMonkInput,state:MonkState,rolls:readonly number[]=[]):MonkState{
 validateMonkState(input,state);ensureExhaustionRestAllowed(state);const sheet=calculateMonk(input);
 if(!Array.isArray(rolls)||rolls.length>input.level-state.spentHitDice)throw new RangeError('No hay suficientes dados de golpe');
 const healing=rolls.reduce((sum,roll)=>sum+Math.max(1,integer(roll,1,8,'Dado de golpe d8')+sheet.abilityModifiers.constitution),0);
 return {...state,spentHitDice:state.spentHitDice+rolls.length,hitPointsCurrent:Math.min(sheet.maximumHitPoints,state.hitPointsCurrent+healing),...(input.level>=2?{focusRemaining:sheet.focusMaximum}:{}),...(input.epicBoon?.id==='fate'?{epicFateUsed:false}:{})};
}
export function longRestMonk(input:GuidedMonkInput,state:MonkState):MonkState{
 validateMonkState(input,state);const {manualDeathMarks,...rest}=state;void manualDeathMarks;
 return {...rest,...exhaustionAfterRest(state),hitPointsCurrent:calculateMonk(input).maximumHitPoints,temporaryHitPoints:0,spentHitDice:0,heroicInspiration:input.species==='human'||state.heroicInspiration,...(input.level>=2?{focusRemaining:monkProgression(input.level).focusMaximum,uncannyMetabolismUsed:false}:{}),...(input.level>=6?{wholenessOfBodySpent:0}:{}),...(input.epicBoon?.id==='fate'?{epicFateUsed:false}:{})};
}
/** Los recursos se mutan exclusivamente mediante acciones explícitas y validadas. */
export function adjustMonkFocus(input:GuidedMonkInput,state:MonkState,delta:-1|1):MonkState{
 validateMonkState(input,state);
 if(input.level<2||delta!==-1&&delta!==1)throw new RangeError('Ajuste de concentración inválido');
 const remaining=state.focusRemaining!+delta;
 integer(remaining,0,monkProgression(input.level).focusMaximum,'Puntos de concentración');
 return {...state,focusRemaining:remaining};
}
/** Activación voluntaria cuando se tira iniciativa; el dado se pasa desde la interfaz. */
export function useMonkUncannyMetabolism(input:GuidedMonkInput,state:MonkState,roll:number):MonkState{
 validateMonkState(input,state);
 if(input.level<2||state.uncannyMetabolismUsed)throw new RangeError('Metabolismo extraordinario no disponible');
 const sheet=calculateMonk(input);
 const healing=input.level+integer(roll,1,sheet.martialArtsDie,'Dado de Artes marciales');
 return {...state,focusRemaining:sheet.focusMaximum,uncannyMetabolismUsed:true,hitPointsCurrent:Math.min(sheet.maximumHitPoints,state.hitPointsCurrent+healing)};
}
function preserveMissingHP(before:CalculatedMonk,after:CalculatedMonk,state:MonkState){
 // Una subida no resucita un personaje con cero PG; conserva el daño en los demás casos.
 return state.hitPointsCurrent===0?0:Math.max(0,Math.min(after.maximumHitPoints,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)));
}
/** Una edición de origen no es una curación ni una transición de nivel.
 * Conserva el daño y los recursos gastados, incluso si cambia Constitución o Sabiduría.
 */
export function reconcileMonkEditedState(input:GuidedMonkInput,next:GuidedMonkInput,state:MonkState):MonkState{
 if(input.level!==next.level)throw new RangeError('La edición no puede cambiar el nivel');
 validateMonkState(input,state);
 const out:MonkState={...state,hitPointsCurrent:preserveMissingHP(calculateMonk(input),calculateMonk(next),state)};
 validateMonkState(next,out);return out;
}
export function advanceMonkToLevelTwo(input:GuidedMonkInput,state:MonkState,hitDieRoll=5){
 if(input.level!==1)throw new RangeError('La transición es exclusivamente del nivel 1 al 2');
 validateMonkState(input,state);
 const next:GuidedMonkInput={...input,level:2,levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,8,5,hitDieRoll)};
 const before=calculateMonk(input),after=calculateMonk(next);
 const out:MonkState={...state,hitPointsCurrent:preserveMissingHP(before,after,state),focusRemaining:after.focusMaximum,uncannyMetabolismUsed:false};
 validateMonkState(next,out);return {input:next,state:out};
}
export function lowerMonkToLevelOne(input:GuidedMonkInput,state:MonkState){
 if(input.level!==2)throw new RangeError('La transición es exclusivamente del nivel 2 al 1');
 validateMonkState(input,state);
 const {levelHitPointRolls,...originInput}=input;void levelHitPointRolls;
 const next:GuidedMonkInput={...originInput,level:1};
 const before=calculateMonk(input),after=calculateMonk(next);
 const {focusRemaining,uncannyMetabolismUsed,...rest}=state;void focusRemaining;void uncannyMetabolismUsed;
 const out:MonkState={...rest,hitPointsCurrent:preserveMissingHP(before,after,state),spentHitDice:Math.min(next.level,state.spentHitDice)};
 validateMonkState(next,out);return {input:next,state:out};
}
/** Conserva los puntos gastados al añadir el nuevo punto de nivel 3. */
export function advanceMonkToLevelThree(input:GuidedMonkInput,state:MonkState,hitDieRoll=5,subclass:typeof MONK_SUBCLASS.id=MONK_SUBCLASS.id){
 if(input.level!==2)throw new RangeError('La transición es exclusivamente del nivel 2 al 3');
 validateMonkState(input,state);
 const next:GuidedMonkInput={...input,level:3,subclass,levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,8,5,hitDieRoll)};
 const before=calculateMonk(input),after=calculateMonk(next);
 const out:MonkState={...state,hitPointsCurrent:preserveMissingHP(before,after,state),focusRemaining:state.focusRemaining!+after.focusMaximum-before.focusMaximum};
 validateMonkState(next,out);return {input:next,state:out};
}
export function lowerMonkToLevelTwo(input:GuidedMonkInput,state:MonkState){
 if(input.level!==3)throw new RangeError('La transición es exclusivamente del nivel 3 al 2');
 validateMonkState(input,state);
 const {subclass,...rest}=input;void subclass;
 const next:GuidedMonkInput={...rest,level:2,levelHitPointRolls:input.levelHitPointRolls!.slice(0,1)};
 const before=calculateMonk(input),after=calculateMonk(next);
 const out:MonkState={...state,hitPointsCurrent:preserveMissingHP(before,after,state),spentHitDice:Math.min(next.level,state.spentHitDice),focusRemaining:Math.max(0,state.focusRemaining!-(before.focusMaximum-after.focusMaximum))};
 validateMonkState(next,out);return {input:next,state:out};
}
/** Nivel 4: dote registrada independientemente de las elecciones de origen. */
export function advanceMonkToLevelFour(input:GuidedMonkInput,state:MonkState,improvement:FighterAbilityImprovement,hitDieRoll=5){
 if(input.level!==3)throw new RangeError('La transición es exclusivamente del nivel 3 al 4');
 validateMonkState(input,state);
 const next:GuidedMonkInput={...input,level:4,level4Improvement:improvement,levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,8,5,hitDieRoll)};
 const before=calculateMonk(input),after=calculateMonk(next);
 const out:MonkState={...state,hitPointsCurrent:preserveMissingHP(before,after,state),focusRemaining:state.focusRemaining!+after.focusMaximum-before.focusMaximum};
 validateMonkState(next,out);return {input:next,state:out};
}
export function lowerMonkToLevelThree(input:GuidedMonkInput,state:MonkState){
 if(input.level!==4)throw new RangeError('La transición es exclusivamente del nivel 4 al 3');
 validateMonkState(input,state);
 const {level4Improvement,...rest}=input;void level4Improvement;
 const next:GuidedMonkInput={...rest,level:3,levelHitPointRolls:input.levelHitPointRolls!.slice(0,2)};
 const before=calculateMonk(input),after=calculateMonk(next);
 const out:MonkState={...state,hitPointsCurrent:preserveMissingHP(before,after,state),spentHitDice:Math.min(next.level,state.spentHitDice),focusRemaining:Math.max(0,state.focusRemaining!-(before.focusMaximum-after.focusMaximum))};
 validateMonkState(next,out);return {input:next,state:out};
}
/** Progresión de niveles sin elecciones adicionales. Conserva los usos y el daño. */
function advanceMonkWithoutChoice(input:GuidedMonkInput,state:MonkState,target:5|6|7|9|10|11|13|14|15|17|18|20,hitDieRoll:number){
 if(input.level!==target-1)throw new RangeError(`La transición es exclusivamente del nivel ${target-1} al ${target}`);
 validateMonkState(input,state);
 const next:GuidedMonkInput={...input,level:target,levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,8,5,hitDieRoll)};
 const before=calculateMonk(input),after=calculateMonk(next);
 const out:MonkState={...state,hitPointsCurrent:preserveMissingHP(before,after,state),focusRemaining:state.focusRemaining!+after.focusMaximum-before.focusMaximum,...(target===6?{wholenessOfBodySpent:0}:{})};
 validateMonkState(next,out);return {input:next,state:out};
}
export function advanceMonkToLevelFive(input:GuidedMonkInput,state:MonkState,hitDieRoll=5){return advanceMonkWithoutChoice(input,state,5,hitDieRoll);}
export function advanceMonkToLevelSix(input:GuidedMonkInput,state:MonkState,hitDieRoll=5){return advanceMonkWithoutChoice(input,state,6,hitDieRoll);}
function lowerMonkWithoutChoice(input:GuidedMonkInput,state:MonkState,target:4|5|6|8|9|10|12|13|14|16|17|19){
 if(input.level!==target+1)throw new RangeError(`La transición es exclusivamente del nivel ${target+1} al ${target}`);
 validateMonkState(input,state);
 const next:GuidedMonkInput={...input,level:target,levelHitPointRolls:input.levelHitPointRolls!.slice(0,target-1)};
 const before=calculateMonk(input),after=calculateMonk(next);
 const {wholenessOfBodySpent,...rest}=state;void wholenessOfBodySpent;
 const out:MonkState={...rest,...(target>=6?{wholenessOfBodySpent}:{}),hitPointsCurrent:preserveMissingHP(before,after,state),spentHitDice:Math.min(target,state.spentHitDice),focusRemaining:Math.max(0,state.focusRemaining!-(before.focusMaximum-after.focusMaximum))};
 validateMonkState(next,out);return {input:next,state:out};
}
export function lowerMonkToLevelFour(input:GuidedMonkInput,state:MonkState){return lowerMonkWithoutChoice(input,state,4);}
export function lowerMonkToLevelFive(input:GuidedMonkInput,state:MonkState){return lowerMonkWithoutChoice(input,state,5);}
export function advanceMonkToLevelSeven(input:GuidedMonkInput,state:MonkState,hitDieRoll=5){return advanceMonkWithoutChoice(input,state,7,hitDieRoll);}
export function lowerMonkToLevelSix(input:GuidedMonkInput,state:MonkState){return lowerMonkWithoutChoice(input,state,6);}
export function advanceMonkToLevelEight(input:GuidedMonkInput,state:MonkState,improvement:FighterAbilityImprovement,hitDieRoll=5){
 if(input.level!==7)throw new RangeError('La transición es exclusivamente del nivel 7 al 8');
 validateMonkState(input,state);
 const next:GuidedMonkInput={...input,level:8,level8Improvement:improvement,levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,8,5,hitDieRoll)};
 const before=calculateMonk(input),after=calculateMonk(next);
 const out:MonkState={...state,hitPointsCurrent:preserveMissingHP(before,after,state),focusRemaining:state.focusRemaining!+after.focusMaximum-before.focusMaximum};
 validateMonkState(next,out);return {input:next,state:out};
}
export function lowerMonkToLevelSeven(input:GuidedMonkInput,state:MonkState){
 if(input.level!==8)throw new RangeError('La transición es exclusivamente del nivel 8 al 7');
 validateMonkState(input,state);
 const {level8Improvement,...rest}=input;void level8Improvement;
 const next:GuidedMonkInput={...rest,level:7,levelHitPointRolls:input.levelHitPointRolls!.slice(0,6)};
 const before=calculateMonk(input),after=calculateMonk(next);
 const out:MonkState={...state,hitPointsCurrent:preserveMissingHP(before,after,state),spentHitDice:Math.min(next.level,state.spentHitDice),focusRemaining:Math.max(0,state.focusRemaining!-(before.focusMaximum-after.focusMaximum))};
 validateMonkState(next,out);return {input:next,state:out};
}
export function advanceMonkToLevelNine(input:GuidedMonkInput,state:MonkState,hitDieRoll=5){return advanceMonkWithoutChoice(input,state,9,hitDieRoll);}
export function advanceMonkToLevelTen(input:GuidedMonkInput,state:MonkState,hitDieRoll=5){return advanceMonkWithoutChoice(input,state,10,hitDieRoll);}
export function lowerMonkToLevelEight(input:GuidedMonkInput,state:MonkState){return lowerMonkWithoutChoice(input,state,8);}
export function lowerMonkToLevelNine(input:GuidedMonkInput,state:MonkState){return lowerMonkWithoutChoice(input,state,9);}
export function advanceMonkToLevelTwelve(input:GuidedMonkInput,state:MonkState,improvement:FighterAbilityImprovement,hitDieRoll=5){
 if(input.level!==11)throw new RangeError('La transición es exclusivamente del nivel 11 al 12');
 validateMonkState(input,state);
 const next:GuidedMonkInput={...input,level:12,level12Improvement:improvement,levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,8,5,hitDieRoll)};
 const before=calculateMonk(input),after=calculateMonk(next);
 const out:MonkState={...state,hitPointsCurrent:preserveMissingHP(before,after,state),focusRemaining:state.focusRemaining!+after.focusMaximum-before.focusMaximum};
 validateMonkState(next,out);return {input:next,state:out};
}
export function lowerMonkToLevelEleven(input:GuidedMonkInput,state:MonkState){
 if(input.level!==12)throw new RangeError('La transición es exclusivamente del nivel 12 al 11');
 validateMonkState(input,state);
 const {level12Improvement,...rest}=input;void level12Improvement;
 const next:GuidedMonkInput={...rest,level:11,levelHitPointRolls:input.levelHitPointRolls!.slice(0,10)};
 const before=calculateMonk(input),after=calculateMonk(next);
 const out:MonkState={...state,hitPointsCurrent:preserveMissingHP(before,after,state),spentHitDice:Math.min(next.level,state.spentHitDice),focusRemaining:Math.max(0,state.focusRemaining!-(before.focusMaximum-after.focusMaximum))};
 validateMonkState(next,out);return {input:next,state:out};
}
export function advanceMonkToLevelEleven(input:GuidedMonkInput,state:MonkState,hitDieRoll=5){return advanceMonkWithoutChoice(input,state,11,hitDieRoll);}
export function lowerMonkToLevelTen(input:GuidedMonkInput,state:MonkState){return lowerMonkWithoutChoice(input,state,10);}
export function advanceMonkToLevelThirteen(input:GuidedMonkInput,state:MonkState,hitDieRoll=5){return advanceMonkWithoutChoice(input,state,13,hitDieRoll);}
export function advanceMonkToLevelFourteen(input:GuidedMonkInput,state:MonkState,hitDieRoll=5){return advanceMonkWithoutChoice(input,state,14,hitDieRoll);}
export function lowerMonkToLevelTwelve(input:GuidedMonkInput,state:MonkState){return lowerMonkWithoutChoice(input,state,12);}
export function lowerMonkToLevelThirteen(input:GuidedMonkInput,state:MonkState){return lowerMonkWithoutChoice(input,state,13);}
export function advanceMonkToLevelFifteen(input:GuidedMonkInput,state:MonkState,hitDieRoll=5){return advanceMonkWithoutChoice(input,state,15,hitDieRoll);}
export function lowerMonkToLevelFourteen(input:GuidedMonkInput,state:MonkState){return lowerMonkWithoutChoice(input,state,14);}
export function advanceMonkToLevelSixteen(input:GuidedMonkInput,state:MonkState,improvement:FighterAbilityImprovement,hitDieRoll=5){
 if(input.level!==15)throw new RangeError('La transición es exclusivamente del nivel 15 al 16');
 validateMonkState(input,state);
 const next:GuidedMonkInput={...input,level:16,level16Improvement:improvement,levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,8,5,hitDieRoll)};
 const before=calculateMonk(input),after=calculateMonk(next);
 const out:MonkState={...state,hitPointsCurrent:preserveMissingHP(before,after,state),focusRemaining:state.focusRemaining!+after.focusMaximum-before.focusMaximum};
 validateMonkState(next,out);return {input:next,state:out};
}
export function lowerMonkToLevelFifteen(input:GuidedMonkInput,state:MonkState){
 if(input.level!==16)throw new RangeError('La transición es exclusivamente del nivel 16 al 15');
 validateMonkState(input,state);
 const {level16Improvement,...rest}=input;void level16Improvement;
 const next:GuidedMonkInput={...rest,level:15,levelHitPointRolls:input.levelHitPointRolls!.slice(0,14)};
 const before=calculateMonk(input),after=calculateMonk(next);
 const out:MonkState={...state,hitPointsCurrent:preserveMissingHP(before,after,state),spentHitDice:Math.min(next.level,state.spentHitDice),focusRemaining:Math.max(0,state.focusRemaining!-(before.focusMaximum-after.focusMaximum))};
 validateMonkState(next,out);return {input:next,state:out};
}
export function advanceMonkToLevelSeventeen(input:GuidedMonkInput,state:MonkState,hitDieRoll=5){return advanceMonkWithoutChoice(input,state,17,hitDieRoll);}
export function advanceMonkToLevelEighteen(input:GuidedMonkInput,state:MonkState,hitDieRoll=5){return advanceMonkWithoutChoice(input,state,18,hitDieRoll);}
export function lowerMonkToLevelSixteen(input:GuidedMonkInput,state:MonkState){return lowerMonkWithoutChoice(input,state,16);}
export function lowerMonkToLevelSeventeen(input:GuidedMonkInput,state:MonkState){return lowerMonkWithoutChoice(input,state,17);}
export function advanceMonkToLevelNineteen(input:GuidedMonkInput,state:MonkState,choice:Level19Choice,hitDieRoll=5){
 if(input.level!==18)throw new RangeError('La transición es exclusivamente del nivel 18 al 19');
 validateMonkState(input,state);
 const next:GuidedMonkInput={...input,level:19,...(choice.epicBoon!==undefined?{epicBoon:choice.epicBoon}:{}),...(choice.level19Feat!==undefined?{level19Feat:choice.level19Feat}:{}),levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,8,5,hitDieRoll)};
 const before=calculateMonk(input),after=calculateMonk(next);
 const out:MonkState={...state,hitPointsCurrent:preserveMissingHP(before,after,state),focusRemaining:state.focusRemaining!+1,...(next.epicBoon?.id==='fate'?{epicFateUsed:false}:{})};
 validateMonkState(next,out);return {input:next,state:out};
}
export function advanceMonkToLevelTwenty(input:GuidedMonkInput,state:MonkState,hitDieRoll=5){return advanceMonkWithoutChoice(input,state,20,hitDieRoll);}
export function lowerMonkToLevelNineteen(input:GuidedMonkInput,state:MonkState){return lowerMonkWithoutChoice(input,state,19);}
export function lowerMonkToLevelEighteen(input:GuidedMonkInput,state:MonkState){
 if(input.level!==19)throw new RangeError('La transición es exclusivamente del nivel 19 al 18');
 validateMonkState(input,state);
 const {epicBoon,level19Feat,...rest}=input;void epicBoon;void level19Feat;
 const next:GuidedMonkInput={...rest,level:18,levelHitPointRolls:input.levelHitPointRolls!.slice(0,17)};
 const {epicFateUsed,...saved}=state;void epicFateUsed;
 const out:MonkState={...saved,hitPointsCurrent:preserveMissingHP(calculateMonk(input),calculateMonk(next),state),spentHitDice:Math.min(18,state.spentHitDice),focusRemaining:Math.max(0,state.focusRemaining!-1)};
 validateMonkState(next,out);return {input:next,state:out};
}
export function rollMonkEpicFate(input:GuidedMonkInput,state:MonkState,rolls:readonly number[]){
 validateMonkState(input,state);
 if(input.epicBoon?.id!=='fate'||state.epicFateUsed)throw new RangeError('Destino no disponible');
 if(!Array.isArray(rolls)||rolls.length!==2)throw new RangeError('Se requieren dos d4');
 const dice=rolls.map(d=>integer(d,1,4,'Dado de Destino'));
 return {state:{...state,epicFateUsed:true},dice,bonus:0,total:dice.reduce((a,b)=>a+b,0)};
}
export function monkEpicDamageResistances(sheet:CalculatedMonk,dimLight:boolean){
 return sheet.epicBoon?.id==='night_spirit'&&dimLight?[...new Set([...sheet.damageResistances,...Object.entries(DAMAGE_NAMES).filter(([id,name])=>id!=='psychic'&&id!=='radiant'&&!sheet.damageImmunities.includes(name)).map(([,name])=>name)])]:sheet.damageResistances;
}
/** Declaración de impacto sin armas: coste inicial, sin asociar ni almacenar objetivos. */
export function beginMonkQuiveringPalm(input:GuidedMonkInput,state:MonkState):MonkState{
 validateMonkState(input,state);
 if(input.level<17)throw new RangeError('Palma vibrante no disponible');
 const remaining=integer((state.focusRemaining??0)-4,0,monkProgression(input.level).focusMaximum,'Puntos de concentración');
 return {...state,focusRemaining:remaining};
}
/** La detonación es una acción distinta del impacto; no vuelve a gastar puntos. */
export function resolveMonkQuiveringPalm(input:GuidedMonkInput,rolls:readonly number[]){
 const sheet=calculateMonk(input);
 if(!sheet.quiveringPalm)throw new RangeError('Palma vibrante no disponible');
 if(!Array.isArray(rolls)||rolls.length!==10)throw new RangeError('Se requieren diez d12');
 const dice=rolls.map(d=>integer(d,1,12,'Dado de Palma vibrante'));
 const total=dice.reduce((sum,d)=>sum+d,0);
 return {dice,bonus:0,total,halfDamage:Math.floor(total/2),saveDC:sheet.focusSaveDC};
}
/** Resuelve las alternativas de iniciativa sin acumular sus efectos. El dado se aporta solo si se elige Metabolismo extraordinario. */
export function resolveMonkInitiativeFocus(input:GuidedMonkInput,state:MonkState,metabolismRoll?:number):MonkState{
 validateMonkState(input,state);
 const ready=input.epicBoon?.id==='fate'?{...state,epicFateUsed:false}:state;
 if(metabolismRoll!==undefined)return useMonkUncannyMetabolism(input,ready,metabolismRoll);
 if(input.level<15||(ready.focusRemaining??0)>=4)return ready;
 return {...ready,focusRemaining:4};
}
/** Superviviente disciplinado: repetición explícita de una salvación fallida.
 * Conserva el modificador y circunstancias de la tirada original; sustituye un dado.
 * No determina la CD ni adjudica el éxito. El recurso se consume solo si la tirada es válida.
 */
export function rerollMonkSavingThrow(input:GuidedMonkInput,state:MonkState,previous:D20Result,dieIndex:number,roll:number){
 validateMonkState(input,state);
 if(input.level<14)throw new RangeError('Superviviente disciplinado no disponible');
 const original=resolveD20(previous.modifier,previous.sheetMode,previous.circumstanceMode,previous.dice);
 const index=integer(dieIndex,0,original.dice.length-1,'Índice de dado');
 const die=integer(roll,1,20,'Dado de salvación');
 const dice=original.dice.map((value,i)=>i===index?die:value);
 const result=resolveD20(original.modifier,original.sheetMode,original.circumstanceMode,dice);
 return {state:adjustMonkFocus(input,state,-1),result};
}
/** Defensa paciente intensificada: un punto de concentración y dos dados marciales.
 * Los PG temporales no se acumulan; se conserva el mayor valor, sin curar PG actuales.
 */
export function activateMonkPatientDefense(input:GuidedMonkInput,state:MonkState,rolls:readonly number[]){
 validateMonkState(input,state);
 const sheet=calculateMonk(input);
 if(!sheet.heightenedFocus)throw new RangeError('Defensa paciente intensificada no disponible');
 if(!Array.isArray(rolls)||rolls.length!==sheet.patientDefenseTemporaryDice)throw new RangeError('Se requieren dos dados de Artes marciales');
 const dice=rolls.map(roll=>integer(roll,1,sheet.martialArtsDie,'Dado de Artes marciales'));
 const total=dice.reduce((sum,n)=>sum+n,0),next=adjustMonkFocus(input,state,-1);
 return {state:{...next,temporaryHitPoints:Math.max(state.temporaryHitPoints,total)},dice,bonus:0,total};
}
/** Golpes potenciados: el tipo puede cambiar incluso si el equipo desactiva Artes marciales. */
export function monkUnarmedDamageType(sheet:CalculatedMonk,force:boolean):'Contundente'|'Fuerza'{return sheet.empoweredStrikes&&force?'Fuerza':'Contundente';}
export function monkWholenessRemaining(sheet:CalculatedMonk,state:MonkState){return Math.max(0,sheet.wholenessOfBodyMaximum-(state.wholenessOfBodySpent??0));}
/** Ajuste explícito del recurso propio, independiente de concentración. */
export function adjustMonkWholeness(input:GuidedMonkInput,state:MonkState,delta:-1|1):MonkState{
 validateMonkState(input,state);
 if(input.level<6||delta!==-1&&delta!==1)throw new RangeError('Ajuste de Plenitud corporal inválido');
 const sheet=calculateMonk(input),spent=state.wholenessOfBodySpent!;
 if(delta===-1&&monkWholenessRemaining(sheet,state)===0||delta===1&&spent===0)throw new RangeError('No se puede ajustar ese uso de Plenitud corporal');
 return {...state,wholenessOfBodySpent:spent-delta};
}
/** Acción adicional de Mano Abierta; el dado se suministra para permitir pruebas deterministas. */
export function healMonkWholeness(input:GuidedMonkInput,state:MonkState,roll:number){
 validateMonkState(input,state);
 if(input.level<6)throw new RangeError('Plenitud corporal no disponible');
 const sheet=calculateMonk(input),die=integer(roll,1,sheet.martialArtsDie,'Dado de Artes marciales'),bonus=sheet.abilityModifiers.wisdom;
 const total=Math.max(1,die+bonus),next=adjustMonkWholeness(input,state,-1);
 const hitPointsCurrent=Math.min(sheet.maximumHitPoints,state.hitPointsCurrent+total);
 return {state:{...next,hitPointsCurrent},dice:[die],bonus,total,healed:hitPointsCurrent-state.hitPointsCurrent};
}
/** Tirada de reacción: no aplica daño, no consume concentración ni controla turnos. */
export function monkDeflectReduction(input:GuidedMonkInput,roll:number){
 const sheet=calculateMonk(input);
 if(input.level<3)throw new RangeError('Desviar ataques no disponible');
 const die=integer(roll,1,10,'Dado de Desviar ataques'),bonus=sheet.abilityModifiers.dexterity+input.level;
 return {dice:[die],bonus,total:Math.max(0,die+bonus)};
}
/** Declaración explícita de redirección después de anular el daño. No requiere tirada de ataque. */
export function redirectMonkAttack(input:GuidedMonkInput,state:MonkState,rolls:readonly number[]){
 validateMonkState(input,state);
 if(input.level<3)throw new RangeError('Desviar ataques no disponible');
 const sheet=calculateMonk(input);
 if(!Array.isArray(rolls)||rolls.length!==2)throw new RangeError('Se requieren dos dados de Artes marciales');
 const dice=rolls.map(roll=>integer(roll,1,sheet.martialArtsDie,'Dado de Artes marciales'));
 const bonus=sheet.abilityModifiers.dexterity;
 return {state:adjustMonkFocus(input,state,-1),dice,bonus,total:Math.max(0,dice.reduce((sum,n)=>sum+n,bonus)),saveDC:sheet.focusSaveDC};
}
export function previewMonkLevelDown(input:GuidedMonkInput,state:MonkState):LevelDownSummary{
 if(input.level===19||input.level===20){
  const next=input.level===20?lowerMonkToLevelNineteen(input,state):lowerMonkToLevelEighteen(input,state),before=calculateMonk(input),after=calculateMonk(next.input);
  return {className:'Monje',fromLevel:input.level,toLevel:next.input.level,
   lost:[{title:input.level===20?'Cuerpo y mente':input.epicBoon?EPIC_BOONS[input.epicBoon.id]:'Dote de nivel 19',description:input.level===20?'Se retira el incremento de Destreza y Sabiduría.':'Se retira únicamente la elección de nivel 19 y sus efectos.'}],
   changes:[{title:'Puntos de golpe',description:`Máximos ${before.maximumHitPoints} → ${after.maximumHitPoints}; actuales ${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}.`},{title:'Concentración',description:`${state.focusRemaining}/${before.focusMaximum} → ${next.state.focusRemaining}/${after.focusMaximum}.`},{title:'Características',description:ABILITIES.filter(a=>before.abilityScores[a]!==after.abilityScores[a]).map(a=>`${a}: ${before.abilityScores[a]} → ${after.abilityScores[a]}`).join('; ')||'Sin cambios'},{title:'CA y CD',description:`CA ${before.armorClass} → ${after.armorClass}; CD ${before.focusSaveDC} → ${after.focusSaveDC}.`},{title:'Plenitud corporal',description:`Máximo ${before.wholenessOfBodyMaximum} → ${after.wholenessOfBodyMaximum}; usos gastados conservados.`}],preserved:['Origen, subclase, dotes anteriores, inventario, perfil, compañeros y recursos compatibles.']};
 }
 if(input.level===17||input.level===18){
  const next=input.level===18?lowerMonkToLevelSeventeen(input,state):lowerMonkToLevelSixteen(input,state),before=calculateMonk(input),after=calculateMonk(next.input);
  return {className:'Monje',fromLevel:input.level,toLevel:next.input.level,
   lost:input.level===18?[{title:'Defensa superior',description:'Se retira la capacidad temporal de resistencia al daño.'}]:[{title:'Palma vibrante',description:'Se retira la capacidad de iniciar y detonar vibraciones.'}],
   changes:[{title:'Puntos de golpe',description:`Máximos ${before.maximumHitPoints} → ${after.maximumHitPoints}; actuales ${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}.`},{title:'Dados de golpe',description:`Total ${input.level} → ${next.input.level}.`},{title:'Concentración',description:`${state.focusRemaining}/${before.focusMaximum} → ${next.state.focusRemaining}/${after.focusMaximum}.`},{title:'Artes marciales y competencia',description:`d${before.martialArtsDie} → d${after.martialArtsDie}; competencia +${before.proficiencyBonus} → +${after.proficiencyBonus}.`},{title:'CD y velocidad',description:`CD ${before.focusSaveDC} → ${after.focusSaveDC}; velocidad ${before.speedFeet} → ${after.speedFeet} pies.`},{title:'Caída lenta',description:`${before.slowFallReduction} → ${after.slowFallReduction} puntos.`}],
   preserved:['Origen, subclase, cuatro dotes, equipo, perfil y compañeros.','Metabolismo extraordinario, usos gastados de Plenitud corporal, PG temporales, inspiración y marcadores de salvación de muerte.']};
 }
 if(input.level===15||input.level===16){
  const next=input.level===16?lowerMonkToLevelFifteen(input,state):lowerMonkToLevelFourteen(input,state),before=calculateMonk(input),after=calculateMonk(next.input);
  const choice=input.level16Improvement;
  return {className:'Monje',fromLevel:input.level,toLevel:next.input.level,
   lost:input.level===16?[{title:choice?.mode==='feat'?ALTERNATIVE_FEATS[choice.feat!]:'Mejora de característica',description:'Se retira exclusivamente la elección de nivel 16 y sus efectos.'}]:[{title:'Concentración perfecta',description:'Se retira la recuperación hasta 4 puntos al tirar iniciativa.'}],
   changes:[{title:'Puntos de golpe',description:`Máximos ${before.maximumHitPoints} → ${after.maximumHitPoints}; actuales ${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}.`},{title:'Dados de golpe',description:`Total ${input.level} → ${next.input.level}.`},{title:'Concentración',description:`${state.focusRemaining}/${before.focusMaximum} → ${next.state.focusRemaining}/${after.focusMaximum}.`},{title:'CA y CD',description:`CA ${before.armorClass} → ${after.armorClass}; CD ${before.focusSaveDC} → ${after.focusSaveDC}.`},{title:'Plenitud corporal',description:`Máximo de usos ${before.wholenessOfBodyMaximum} → ${after.wholenessOfBodyMaximum}; usos gastados conservados.`},{title:'Caída lenta',description:`${before.slowFallReduction} → ${after.slowFallReduction} puntos.`},...ABILITIES.filter(a=>before.abilityScores[a]!==after.abilityScores[a]).map(a=>({title:a,description:`${before.abilityScores[a]} → ${after.abilityScores[a]}.`}))],
   preserved:['Origen, subclase, dotes de niveles 4, 8 y 12, equipo, perfil y compañeros.','Metabolismo extraordinario, usos gastados de Plenitud corporal, PG temporales, inspiración y marcadores de salvación de muerte.']};
 }
 if(input.level===13||input.level===14){
  const next=input.level===14?lowerMonkToLevelThirteen(input,state):lowerMonkToLevelTwelve(input,state),before=calculateMonk(input),after=calculateMonk(next.input);
  return {className:'Monje',fromLevel:input.level,toLevel:next.input.level,
   lost:input.level===14?[{title:'Superviviente disciplinado',description:'Se retira la competencia adicional en salvaciones y su repetición mediante concentración.'},{title:'Movimiento sin armadura',description:'El incremento pasa de 25 a 20 pies.'}]:[{title:'Desviar energía',description:'Desviar ataques vuelve a requerir daño contundente, perforante o cortante.'}],
   changes:[{title:'Puntos de golpe',description:`Máximos ${before.maximumHitPoints} → ${after.maximumHitPoints}; actuales ${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}.`},{title:'Dados de golpe',description:`Total ${input.level} → ${next.input.level}.`},{title:'Concentración',description:`${state.focusRemaining}/${before.focusMaximum} → ${next.state.focusRemaining}/${after.focusMaximum}.`},{title:'Competencia y CD',description:`Competencia +${before.proficiencyBonus} → +${after.proficiencyBonus}; CD ${before.focusSaveDC} → ${after.focusSaveDC}.`},{title:'Velocidad',description:`${before.speedFeet} → ${after.speedFeet} pies.`},{title:'Caída lenta',description:`${before.slowFallReduction} → ${after.slowFallReduction} puntos.`},...ABILITIES.filter(a=>before.savingThrowBonuses[a]!==after.savingThrowBonuses[a]).map(a=>({title:`Salvación: ${a}`,description:`${before.savingThrowBonuses[a]} → ${after.savingThrowBonuses[a]}.`}))],
   preserved:['Origen, subclase, dotes de niveles 4, 8 y 12, equipo, perfil y compañeros.','Metabolismo extraordinario, usos gastados de Plenitud corporal, PG temporales, inspiración y marcadores de salvación de muerte.']};
 }
 if(input.level===11||input.level===12){
  const next=input.level===12?lowerMonkToLevelEleven(input,state):lowerMonkToLevelTen(input,state),before=calculateMonk(input),after=calculateMonk(next.input);
  const choice=input.level12Improvement;
  return {className:'Monje',fromLevel:input.level,toLevel:next.input.level,
   lost:input.level===12?[{title:choice?.mode==='feat'?ALTERNATIVE_FEATS[choice.feat!]:'Mejora de característica',description:'Se retira exclusivamente la elección de nivel 12 y sus efectos.'}]:[{title:'Paso veloz',description:'Se retira la capacidad de utilizar Paso del viento inmediatamente después de otra acción adicional.'}],
   changes:[{title:'Puntos de golpe',description:`Máximos ${before.maximumHitPoints} → ${after.maximumHitPoints}; actuales ${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}.`},{title:'Dados de golpe',description:`Total ${input.level} → ${next.input.level}.`},{title:'Concentración',description:`${state.focusRemaining}/${before.focusMaximum} → ${next.state.focusRemaining}/${after.focusMaximum}.`},{title:'Artes marciales',description:`d${before.martialArtsDie} → d${after.martialArtsDie}.`},{title:'CA y CD',description:`CA ${before.armorClass} → ${after.armorClass}; CD ${before.focusSaveDC} → ${after.focusSaveDC}.`},{title:'Plenitud corporal',description:`Máximo de usos ${before.wholenessOfBodyMaximum} → ${after.wholenessOfBodyMaximum}; usos gastados conservados.`},{title:'Caída lenta',description:`${before.slowFallReduction} → ${after.slowFallReduction} puntos.`},...ABILITIES.filter(a=>before.abilityScores[a]!==after.abilityScores[a]).map(a=>({title:a,description:`${before.abilityScores[a]} → ${after.abilityScores[a]}.`}))],
   preserved:['Origen, subclase, dotes de niveles 4 y 8, equipo, perfil y compañeros.','Metabolismo extraordinario, usos gastados de Plenitud corporal, PG temporales, inspiración y marcadores de salvación de muerte.']};
 }
 if(input.level===9||input.level===10){
  const next=input.level===10?lowerMonkToLevelNine(input,state):lowerMonkToLevelEight(input,state),before=calculateMonk(input),after=calculateMonk(next.input);
  return {className:'Monje',fromLevel:input.level,toLevel:next.input.level,
   lost:input.level===10?[{title:'Concentración intensificada',description:'Ráfaga vuelve a dos golpes; Defensa paciente pierde los PG temporales adicionales y Paso del viento deja de trasladar a un aliado.'},{title:'Autorrestauración',description:'Se retira la capacidad de finalizar una condición y evitar Agotamiento por falta de comida o bebida.'}]:[{title:'Movimiento acrobático',description:'Se retira el desplazamiento sobre superficies verticales y líquidos.'}],
   changes:[{title:'Puntos de golpe',description:`Máximos ${before.maximumHitPoints} → ${after.maximumHitPoints}; actuales ${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}.`},{title:'Dados de golpe',description:`Total ${input.level} → ${next.input.level}.`},{title:'Concentración',description:`${state.focusRemaining}/${before.focusMaximum} → ${next.state.focusRemaining}/${after.focusMaximum}.`},{title:'Competencia y CD',description:`+${before.proficiencyBonus} → +${after.proficiencyBonus}; CD ${before.focusSaveDC} → ${after.focusSaveDC}.`},{title:'Velocidad',description:`${before.speedFeet} → ${after.speedFeet} pies.`},{title:'Caída lenta',description:`${before.slowFallReduction} → ${after.slowFallReduction} puntos.`}],
   preserved:['Origen, subclase, dotes de niveles 4 y 8, equipo, perfil y compañeros.','Metabolismo extraordinario, usos gastados de Plenitud corporal, PG temporales, inspiración y marcadores de salvación de muerte.']};
 }
 if(input.level===7||input.level===8){
  const next=input.level===8?lowerMonkToLevelSeven(input,state):lowerMonkToLevelSix(input,state),before=calculateMonk(input),after=calculateMonk(next.input);
  const choice=input.level8Improvement;
  return {className:'Monje',fromLevel:input.level,toLevel:next.input.level,
   lost:input.level===8?[{title:choice?.mode==='feat'?ALTERNATIVE_FEATS[choice.feat!]:'Mejora de característica',description:'Se retira exclusivamente la elección de nivel 8 y sus efectos.'}]:[{title:'Evasión',description:'Se retira la reducción de daño por salvaciones de Destreza.'}],
   changes:[{title:'Puntos de golpe',description:`Máximos ${before.maximumHitPoints} → ${after.maximumHitPoints}; actuales ${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}.`},{title:'Dados de golpe',description:`Total ${input.level} → ${next.input.level}.`},{title:'Concentración',description:`${state.focusRemaining}/${before.focusMaximum} → ${next.state.focusRemaining}/${after.focusMaximum}.`},{title:'CA y CD',description:`CA ${before.armorClass} → ${after.armorClass}; CD ${before.focusSaveDC} → ${after.focusSaveDC}.`},{title:'Plenitud corporal',description:`Máximo de usos ${before.wholenessOfBodyMaximum} → ${after.wholenessOfBodyMaximum}; usos gastados conservados.`},{title:'Caída lenta',description:`${before.slowFallReduction} → ${after.slowFallReduction} puntos.`},...ABILITIES.filter(a=>before.abilityScores[a]!==after.abilityScores[a]).map(a=>({title:a,description:`${before.abilityScores[a]} → ${after.abilityScores[a]}.`}))],
   preserved:['Origen, subclase, dote de nivel 4, equipo, perfil y compañeros.','Metabolismo extraordinario, usos gastados de Plenitud corporal, PG temporales, inspiración y marcadores de salvación de muerte.']};
 }
 if(input.level===5||input.level===6){
  const next=input.level===6?lowerMonkToLevelFive(input,state):lowerMonkToLevelFour(input,state),before=calculateMonk(input),after=calculateMonk(next.input);
  return {className:'Monje',fromLevel:input.level,toLevel:next.input.level,
   lost:input.level===6?[{title:'Golpes potenciados',description:'Se retira la opción de daño de fuerza en golpes sin armas.'},{title:'Plenitud corporal',description:'Se retiran su curación y usos propios.'}]:[{title:'Ataque adicional',description:'Un ataque por acción de Ataque.'},{title:'Golpe aturdidor',description:'Se retira la técnica de concentración.'}],
   changes:[{title:'Puntos de golpe',description:`Máximos ${before.maximumHitPoints} → ${after.maximumHitPoints}; actuales ${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}.`},{title:'Dados de golpe',description:`Total ${input.level} → ${next.input.level}.`},{title:'Concentración',description:`${state.focusRemaining}/${before.focusMaximum} → ${next.state.focusRemaining}/${after.focusMaximum}.`},{title:'Artes marciales y competencia',description:`d${before.martialArtsDie} → d${after.martialArtsDie}; +${before.proficiencyBonus} → +${after.proficiencyBonus}.`},{title:'Velocidad y CD',description:`${before.speedFeet} → ${after.speedFeet} pies; CD ${before.focusSaveDC} → ${after.focusSaveDC}.`},{title:'Caída lenta',description:`${before.slowFallReduction} → ${after.slowFallReduction} puntos.`}],
   preserved:['Origen, subclase, dote de nivel 4, equipo, perfil y compañeros.','Metabolismo extraordinario, PG temporales, inspiración y marcadores de salvación de muerte.']};
 }
 if(input.level===4){
  const next=lowerMonkToLevelThree(input,state),before=calculateMonk(input),after=calculateMonk(next.input);
  const choice=input.level4Improvement!;
  const changed=ABILITIES.filter(a=>before.abilityScores[a]!==after.abilityScores[a]);
  return {className:'Monje',fromLevel:4,toLevel:3,lost:[{title:'Caída lenta',description:'Se retira la reducción de daño por caída.'},{title:choice.mode==='feat'?ALTERNATIVE_FEATS[choice.feat!]:'Mejora de característica',description:'Se retiran la elección de nivel 4 y los efectos que concede.'}],changes:[{title:'Puntos de golpe',description:`Máximos ${before.maximumHitPoints} → ${after.maximumHitPoints}; actuales ${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}.`},{title:'Dados de golpe',description:'Total 4 → 3.'},{title:'Concentración',description:`${state.focusRemaining}/${before.focusMaximum} → ${next.state.focusRemaining}/${after.focusMaximum}.`},{title:'CA y CD',description:`CA ${before.armorClass} → ${after.armorClass}; CD ${before.focusSaveDC} → ${after.focusSaveDC}.`},...changed.map(a=>({title:a,description:`${before.abilityScores[a]} → ${after.abilityScores[a]}.`}))],preserved:['Origen, subclase, equipo, perfil y compañeros.','Metabolismo extraordinario, PG temporales, inspiración y marcadores de salvación de muerte.']};
 }
 if(input.level===3){
  const next=lowerMonkToLevelTwo(input,state),before=calculateMonk(input),after=calculateMonk(next.input);
  return {className:'Monje',fromLevel:3,toLevel:2,lost:[{title:'Desviar ataques',description:'Se retiran la reacción de reducción y la redirección.'},{title:MONK_SUBCLASS.name,description:'Se retira Técnica de la Mano Abierta y la subclase.'}],changes:[{title:'Puntos de golpe',description:`Máximos ${before.maximumHitPoints} → ${after.maximumHitPoints}; actuales ${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}.`},{title:'Dados de golpe',description:'Total 3 → 2.'},{title:'Concentración',description:`${state.focusRemaining}/${before.focusMaximum} → ${next.state.focusRemaining}/${after.focusMaximum}.`}],preserved:['Origen, competencias, inventario, perfil y compañeros.','Metabolismo extraordinario, PG temporales, inspiración y marcadores de salvación de muerte.']};
 }
 const next=lowerMonkToLevelOne(input,state),before=calculateMonk(input),after=calculateMonk(next.input);
 return {className:'Monje',fromLevel:2,toLevel:1,lost:[{title:'Concentración del Monje',description:'Se retiran los puntos de concentración y sus tres técnicas.'},{title:'Movimiento sin armadura',description:'Se retira el incremento de velocidad de 10 pies.'},{title:'Metabolismo extraordinario',description:'Se elimina su uso por descanso largo.'}],changes:[{title:'Puntos de golpe',description:`Máximos ${before.maximumHitPoints} → ${after.maximumHitPoints}; actuales ${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}.`},{title:'Dados de golpe',description:'Total 2 → 1.'},{title:'Velocidad',description:`${before.speedFeet} → ${after.speedFeet} pies.`}],preserved:['Origen, competencias, inventario, perfil y compañeros.','PG temporales, inspiración y marcadores de salvación de muerte.']};
}
export function monkTraits(input:GuidedMonkInput,sheet:CalculatedMonk):TraitCollection{
 const trait=(id:string,title:string,summary:string,details:readonly string[],automation:CharacterTrait['automation']='manual',group:CharacterTrait['group']='class',source='Monje'):CharacterTrait=>({id,title,summary,details,automation,group,source,...(group==='class'||group==='subclass'?{level:id.startsWith('monk:level18:')?18:id.startsWith('monk:level17:')?17:id.startsWith('monk:level15:')?15:id.startsWith('monk:level14:')?14:id.startsWith('monk:level13:')?13:id.startsWith('monk:level11:')?11:id.startsWith('monk:level10:')?10:id.startsWith('monk:level9:')?9:id.startsWith('monk:level7:')?7:id.startsWith('monk:level6:')?6:id.startsWith('monk:level5:')?5:id.startsWith('monk:level4:')?4:id.startsWith('monk:level3:')?3:id.startsWith('monk:level2:')?2:1}:{})});
 const traits:CharacterTrait[]=[trait('monk:martial_arts','Artes marciales','Golpe sin armas adicional y ataques con armas de Monje usando el dado marcial.',[`Dado de Artes marciales: d${sheet.martialArtsDie}. Armas: sencillas cuerpo a cuerpo y marciales cuerpo a cuerpo ligeras. ${sheet.martialArts?"Activo con el equipo actual.":"Inactivo con el equipo actual."}`,'Sin armadura, escudo ni armas incompatibles, puedes usar Destreza en lugar de Fuerza en ataque, daño y CD de agarre/empujón. Puedes hacer un golpe sin armas con tu acción adicional.'],'partial'),trait('monk:unarmored_defense','Defensa sin armadura','CA de base 10 + Destreza + Sabiduría sin armadura ni escudo.',['Se recalcula al modificar atributos o equipo. No se acumulan fórmulas base de CA.'],'calculated'),trait('monk:training','Competencias',sheet.disciplinedSurvivor?'Armas sencillas y marciales ligeras; competencia en todas las salvaciones.':'Armas sencillas y marciales ligeras; salvaciones de Fuerza y Destreza.',['No tienes entrenamiento con armaduras ni escudos.',...Array.from(sheet.origin.tools).map(t=>TOOL_NAMES[t])],'calculated')];
 if(input.level>=2)traits.push(
  trait('monk:level2:focus','Concentración del Monje',`${sheet.focusMaximum} puntos de concentración · CD ${sheet.focusSaveDC}.`,['Recuperas todos los puntos al finalizar un descanso corto o largo.','CD de salvación: 8 + competencia + Sabiduría.'],'calculated'),
  trait('monk:level2:flurry','Ráfaga de golpes',`1 punto · Acción adicional: ${sheet.flurryStrikes===3?'tres':'dos'} golpes sin armas.`,['Utiliza el ataque sin armas para cada golpe.'],'manual'),
  trait('monk:level2:patient','Defensa paciente','Acción adicional: Destrabarse.',['Por 1 punto de concentración, Destrabarse y Esquivar como una misma acción adicional.',...(sheet.heightenedFocus?[`Además, obtienes 2d${sheet.martialArtsDie} PG temporales.`]:[])],sheet.heightenedFocus?'partial':'manual'),
  trait('monk:level2:wind','Paso del viento','Acción adicional: Correr.',['Por 1 punto de concentración, Destrabarse y Correr como una misma acción adicional; distancia de salto duplicada durante el turno.',...(sheet.heightenedFocus?['Al gastar ese punto, puedes trasladar contigo a una criatura voluntaria de tamaño Grande o menor que esté a 5 pies de ti, hasta el final de tu turno. Su movimiento no provoca ataques de oportunidad.']:[])],'manual'),
  trait('monk:level2:movement','Movimiento sin armadura',`+${monkProgression(input.level).unarmoredMovement} pies a la velocidad sin armadura ni escudo.`,[],'calculated'),
  trait('monk:level2:metabolism','Metabolismo extraordinario','Al tirar iniciativa, recupera todos los puntos de concentración y PG iguales a nivel de Monje + dado de Artes marciales.',['Un uso por descanso largo.'],'partial')
 );
 if(input.level>=3)traits.push(
  trait('monk:level3:deflect','Desviar ataques',sheet.deflectEnergy?'Reacción: reduce el daño total al recibir un impacto de una tirada de ataque de cualquier tipo de daño en 1d10 + DES + nivel de Monje.':'Reacción: reduce el daño total al recibir un impacto de una tirada de ataque que incluya daño contundente, perforante o cortante en 1d10 + DES + nivel de Monje.',['Si el daño queda en 0, puedes gastar 1 punto de concentración para redirigirlo.','Objetivo visible a 5 pies si el ataque era cuerpo a cuerpo; a 60 pies y sin cobertura total si era a distancia.',`Salvación de Destreza CD ${sheet.focusSaveDC}; al fallar, 2d${sheet.martialArtsDie} + DES de daño del mismo tipo que el ataque. Al superar, no recibe daño.`],'partial'),
  trait('monk:level3:open_hand','Técnica de la Mano Abierta','Al impactar con cada ataque de Ráfaga de golpes, puedes elegir uno de estos efectos.',['Desconcertar: impide ataques de oportunidad hasta el comienzo del siguiente turno del objetivo.',`Empujar: salvación de Fuerza CD ${sheet.focusSaveDC} o empujón de hasta 15 pies.`,`Derribar: salvación de Destreza CD ${sheet.focusSaveDC} o queda Derribado.`],'manual','subclass',MONK_SUBCLASS.name)
 );
 if(input.level>=4)traits.push(trait('monk:level4:slow_fall','Caída lenta',`Reacción: reduce hasta ${sheet.slowFallReduction} puntos de daño de caída.`,['Reducción: 5 × nivel de Monje.'],'calculated'));
 for(const level of [4,8,12,16,19] as const){
  if(input.level<level)continue;
  const choice=(level===4?input.level4Improvement:level===8?input.level8Improvement:level===12?input.level12Improvement:level===16?input.level16Improvement:input.level19Feat);
  if(!choice)continue;
  const label=choice.mode==='feat'?ALTERNATIVE_FEATS[choice.feat!]:'Mejora de característica';
  const names:Record<Ability,string>={strength:'Fuerza',dexterity:'Destreza',constitution:'Constitución',intelligence:'Inteligencia',wisdom:'Sabiduría',charisma:'Carisma'};
  const summary=choice.mode==='feat'?ALTERNATIVE_FEAT_DESCRIPTIONS[choice.feat!]:choice.mode==='plus_two'?`+2 ${names[choice.first]}`:`+1 ${names[choice.first]} y +1 ${names[choice.second!]}`;
  traits.push({...trait(`monk:level${level}:improvement`,label,summary,choice.mode==='feat'&&choice.feat==='grappler'?[`+1 ${names[choice.first]}.`]:[],choice.mode==='feat'&&(choice.feat==='grappler'||choice.feat==='savage_attacker'||choice.feat==='magic_initiate')?'partial':'calculated','feats',`Monje · nivel ${level}`),level});
 }
 if(input.level>=5)traits.push(
  trait('monk:level5:extra_attack','Ataque adicional','Dos ataques cuando realizas la acción de Ataque en tu turno.',[],'manual'),
  trait('monk:level5:stunning_strike','Golpe aturdidor',`1 punto de concentración · Salvación de Constitución CD ${sheet.focusSaveDC}.`,['Una vez por turno, al impactar con un arma de Monje o golpe sin armas.','Fallo: Aturdido hasta el inicio de tu siguiente turno. Éxito: velocidad a la mitad hasta entonces y ventaja en la siguiente tirada de ataque contra el objetivo durante ese plazo.'],'manual')
 );
 if(input.level>=6)traits.push(
  trait('monk:level6:empowered_strikes','Golpes potenciados','Los golpes sin armas pueden causar daño de fuerza o su tipo habitual.',[],'partial'),
  trait('monk:level6:wholeness','Plenitud corporal',`Acción adicional: recupera 1d${sheet.martialArtsDie} + SAB PG (mínimo 1).`,[`${sheet.wholenessOfBodyMaximum} usos por descanso largo (modificador de Sabiduría, mínimo 1).`],'partial','subclass',MONK_SUBCLASS.name)
 );
 if(sheet.evasion)traits.push(trait('monk:level7:evasion','Evasión','Si una salvación de Destreza permite recibir la mitad del daño, recibes 0 si tienes éxito y la mitad si fallas.',['No se aplica mientras estés Incapacitado.'],'manual'));
 if(input.level>=9)traits.push(trait('monk:level9:acrobatic_movement','Movimiento acrobático','Sin armadura ni escudo, puedes desplazarte por superficies verticales y sobre líquidos durante tu turno sin caer mientras te mueves.',[sheet.acrobaticMovement?'Activo con el equipo actual.':'No disponible con armadura o escudo.'],'partial'));
 if(sheet.heightenedFocus)traits.push(
  trait('monk:level10:heightened_focus','Concentración intensificada','Mejora Ráfaga de golpes, Defensa paciente y Paso del viento.',[`Ráfaga: ${sheet.flurryStrikes} golpes sin armas por 1 punto.`,`Defensa paciente: 2d${sheet.martialArtsDie} PG temporales al gastar 1 punto.`,`Paso del viento: al gastar 1 punto, puedes trasladar a una criatura voluntaria Grande o menor sin provocar ataques de oportunidad con su movimiento.`],'partial'),
  trait('monk:level10:self_restoration','Autorrestauración','Al final de cada turno puedes eliminar de ti una condición: Hechizado, Asustado o Envenenado.',['No obtienes niveles de Agotamiento por prescindir de comida o bebida.'],'manual')
 );
 if(sheet.fleetStep)traits.push(trait('monk:level11:fleet_step','Paso veloz','Inmediatamente después de realizar una acción adicional distinta de Paso del viento, puedes utilizar también Paso del viento.',['Conserva las opciones y el coste habitual de Paso del viento.'],'manual','subclass',MONK_SUBCLASS.name));
 if(sheet.deflectEnergy)traits.push(trait('monk:level13:deflect_energy','Desviar energía','Desviar ataques se aplica a impactos de cualquier tipo de daño.',['Conserva la reducción 1d10 + DES + nivel y la redirección por 1 punto de concentración.'],'partial'));
 if(sheet.disciplinedSurvivor)traits.push(trait('monk:level14:disciplined_survivor','Superviviente disciplinado','Competencia en todas las tiradas de salvación.',['Al fallar una salvación, puedes gastar 1 punto de concentración para repetirla; debes usar la nueva tirada.'],'partial'));
 if(sheet.perfectFocus)traits.push(trait('monk:level15:perfect_focus','Concentración perfecta','Al tirar iniciativa sin usar Metabolismo extraordinario, recuperas puntos de concentración hasta tener 4 si tienes 3 o menos.',['No consume usos ni reduce los puntos que ya tengas.'],'calculated'));
 if(sheet.quiveringPalm)traits.push(trait('monk:level17:quivering_palm','Palma vibrante',`Al impactar sin armas, 4 puntos de concentración inician vibraciones durante ${input.level} días.`,['Solo una criatura puede estar afectada a la vez; puedes terminar las vibraciones sin daño en cualquier momento.','Para detonarlas, debes estar en el mismo plano que el objetivo y gastar una acción o sustituir uno de los ataques de tu acción de Ataque.',`Salvación de Constitución CD ${sheet.focusSaveDC}: 10d12 de fuerza si falla; mitad si supera.`],'partial','subclass',MONK_SUBCLASS.name));
 if(sheet.superiorDefense)traits.push(trait('monk:level18:superior_defense','Defensa superior','Al comienzo de tu turno, gasta 3 puntos de concentración para resistir todos los tipos de daño excepto fuerza.',['Dura 1 minuto o hasta que quedes Incapacitado.'],'manual'));
 if(input.epicBoon)traits.push({...trait('monk:level19:epic_boon',EPIC_BOONS[input.epicBoon.id],WIZARD_EPIC_BOON_DESCRIPTIONS[input.epicBoon.id],input.epicBoon.id==='irresistible_offense'?[`Daño adicional con 20 natural: ${sheet.abilityScores[input.epicBoon.ability]}.`]:[],input.epicBoon.id==='truesight'?'calculated':'partial','feats','Monje · nivel 19'),level:19});
 if(sheet.bodyAndMind)traits.push({...trait('monk:level20:body_mind','Cuerpo y mente','Destreza y Sabiduría aumentan 4 puntos cada una, hasta un máximo de 25.',[`DES ${sheet.abilityScores.dexterity} · SAB ${sheet.abilityScores.wisdom}.`],'calculated'),level:20});
 const species=input.species,source=SPECIES_NAMES[species];
 if(species==='human')traits.push(trait('species:human','Versatilidad humana','Habilidad y dote de origen adicionales; inspiración al terminar descanso largo.',[sheet.origin.humanFeat??'Dote elegida'],'partial','species',source));
 if(species==='dwarf')traits.push(trait('species:dwarf','Resistencia enana','PG máximos +1 por nivel y resistencia al veneno.',['Visión en la oscuridad 120 pies; ventaja situacional para evitar o terminar Envenenado; Sentido de la piedra.'],'partial','species',source));
 if(species==='elf')traits.push(trait('species:elf','Linaje y sentidos élficos','Sentidos agudos, magia del linaje y velocidad de 35 pies en elfo de los bosques.',['Ascendencia feérica y trance; consulta los conjuros concedidos.'],'partial','species',source));
 if(species==='halfling')traits.push(trait('species:halfling','Suerte y agilidad de mediano','Tamaño pequeño, velocidad 30 pies.',['Puedes repetir un 1 en una prueba de d20, usando la nueva tirada. Ventaja para evitar o terminar Asustado; Sigilo natural.'],'partial','species',source));
 traits.push(trait('origin:background','Trasfondo: '+BACKGROUNDS[input.background].name,'Dote de origen y competencias del trasfondo.',[BACKGROUNDS[input.background].feat==='alert'?'Alerta: añade competencia a iniciativa; intercambio de iniciativa manual.':BACKGROUNDS[input.background].feat==='savage_attacker'?'Ataque salvaje: repite los dados de daño de arma cuando corresponda; elección manual.':'Iniciado en la Magia: conjuros concedidos en Hechizos; uso gratuito manual.'],'partial','feats','Trasfondo'));
 if(species==='human')traits.push(trait('origin:human',sheet.origin.humanFeat??'Dote adicional humana','Dote seleccionada al crear el personaje.',['Alerta añade competencia a iniciativa; Competente añade las competencias elegidas; magia y efectos situacionales se consultan y gestionan manualmente.'],'partial','feats','Humano'));
 return {traits,pendingAutomation:[]};
}
