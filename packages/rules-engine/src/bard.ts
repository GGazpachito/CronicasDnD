/** Paso 190 · Bardo nivel 1. SRD 5.2.1 pp. 31–35. */
import {ABILITIES,abilityModifiers,type Ability} from './abilities';
import {SKILLS,SKILL_ABILITIES,calculateSkillBonuses,calculateSavingThrows,type Skill} from './proficiencies';
import {calculateCharacterOrigin,type CharacterOriginSelection} from './character-origin';
import {bardInventory,type BardInventoryInput,type BardInstrument} from './bard-inventory';
import {BARD_CANTRIP_IDS,BARD_LEVEL_ONE_IDS} from './bard-spells';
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
import {combineD20Sources,type D20Mode} from './d20';
import {rollDie} from './dice';
import type {IncomingDamageType} from './incoming';
import type {RuleAdvisory} from './rule-advisories';
import type {TraitCollection,CharacterTrait} from './traits';
import {BACKGROUNDS,SPECIES_NAMES} from './guided';
import {MUSICAL_INSTRUMENTS,TOOL_NAMES} from './origin-feats';
import {optionalExhaustion,exhaustionAfterRest,ensureExhaustionRestAllowed,type ExhaustionState} from './exhaustion';
export const BARD_IMPLEMENTED_MAX_LEVEL=1;
export const BARD_SKILL_OPTIONS=SKILLS;
export const BARD_SUBCLASS={id:'lore',name:'Colegio del Saber'} as const;
export type GuidedBardInput=CharacterOriginSelection & BardInventoryInput & Readonly<{classId:'bard';level:1;name:string;standardLanguages:readonly RangerStandardLanguage[];bardSkills:readonly Skill[];bardInstruments:readonly BardInstrument[];cantripIds:readonly string[];preparedIds:readonly string[];profile?:CharacterProfile;companions?:readonly CompanionSheet[]}>;
export type BardDeathMarks=Readonly<{successes:readonly [boolean,boolean,boolean];failures:readonly [boolean,boolean,boolean]}>;
export type BardState=ExhaustionState & Readonly<{hitPointsCurrent:number;temporaryHitPoints:number;heroicInspiration:boolean;manualDeathMarks?:BardDeathMarks;spellSlotsRemaining:number;bardicInspirationRemaining:number}>;
export type BardSnapshot=Readonly<{schemaVersion:12;ruleset:'dnd-2024';input:GuidedBardInput;bardState:BardState}>;
export function defaultBardInput():GuidedBardInput{return {classId:'bard',level:1,name:'',standardLanguages:['elvish','dwarvish'],background:'acolyte',species:'human',assignedAbilities:{strength:8,dexterity:14,constitution:13,intelligence:12,wisdom:10,charisma:15},abilityGenerationMethod:'standard_array',increaseMode:'two_plus_one',plusTwoAbility:'charisma',plusOneAbility:'intelligence',bardSkills:['acrobatics','performance','persuasion'],bardInstruments:['lute','flute','drum'],cantripIds:['dancing_lights','vicious_mockery'],preparedIds:['charm_person','color_spray','dissonant_whispers','healing_word'],equipmentChoice:'equipment',startingInstrument:'lute',backgroundEquipment:{startingPackage:'a'},backgroundMagicInitiate:{list:'cleric',spellcastingAbility:'wisdom',cantrips:['light','spare_the_dying'],level1Spell:'healing_word'},humanSize:'medium',humanSkill:'perception',humanFeat:'savage_attacker'};}
const DAMAGE_NAMES:Record<IncomingDamageType,string>={acid:'Ácido',bludgeoning:'Contundente',cold:'Frío',fire:'Fuego',force:'Fuerza',lightning:'Relámpago',necrotic:'Necrótico',piercing:'Perforante',poison:'Veneno',psychic:'Psíquico',radiant:'Radiante',slashing:'Cortante',thunder:'Trueno'};
const advisory=(id:string,summary:string,explanation:string):RuleAdvisory=>({id:'bard:'+id,summary,explanation,source:'SRD 5.2.1'});
function choices(raw:unknown,allowed:readonly string[],label:string,count?:number){if(!Array.isArray(raw)||(count!==undefined&&raw.length!==count)||new Set(raw).size!==raw.length||raw.some(v=>!allowed.includes(v)))throw new RangeError(label);}
export function calculateBard(input:GuidedBardInput){
 if(!input||typeof input!=='object'||input.classId!=='bard'||input.level!==1)throw new RangeError('Bardo: solo está implementado el nivel 1');
 if(typeof input.name!=='string'||!input.name.trim()||input.name.length>120)throw new RangeError('Introduce un nombre válido');
 choices(input.bardSkills,SKILLS,'Elige tres habilidades distintas',3);choices(input.bardInstruments,MUSICAL_INSTRUMENTS,'Elige tres instrumentos distintos',3);choices(input.cantripIds,BARD_CANTRIP_IDS,'Trucos de Bardo inválidos');choices(input.preparedIds,BARD_LEVEL_ONE_IDS,'Preparados de Bardo inválidos');
 if(input.profile!==undefined)validateCharacterProfile(input.profile);if(input.companions!==undefined)validateCompanionSheets(input.companions);
 if(!input.standardLanguages)throw new RangeError('Elige dos idiomas estándar');validateRangerLanguages(input.standardLanguages,undefined,1);
 const origin=calculateCharacterOrigin(input,1,input.bardSkills,input.bardInstruments),scores=origin.scores,mods=abilityModifiers(scores),pb=2;
 const cantripMaximum=2,preparedMaximum=4,slotMaximum=2,bardicInspirationMaximum=Math.max(1,mods.charisma);
 const inventory=bardInventory(input),armor=equippedArmor(inventory),shield=hasEquippedShield(inventory),untrainedArmor=armor!==null&&ARMORS[armor].type!=='light';
 const magic=collectMagicWardBonuses(inventory.magicItems),magicAC=magic.reduce((n,b)=>n+b.armorClass,0),magicSave=magic.reduce((n,b)=>n+b.savingThrows,0);
 const ac=calculateArmorClass({strengthScore:scores.strength,dexterityScore:scores.dexterity,armor,shieldEquipped:shield,shieldTrained:false,additionalBonus:magicAC});
 const trainedSaves=new Set<Ability>(['dexterity','charisma']),savingThrowBonuses={...calculateSavingThrows(scores,1,{savingThrows:[...trainedSaves]})};for(const ability of ABILITIES)savingThrowBonuses[ability]+=magicSave;
 const skillBonuses={...calculateSkillBonuses(scores,1,{skills:[...origin.skills]})};
 const abilityCheckModes=Object.fromEntries(ABILITIES.map(a=>[a,untrainedArmor&&(a==='strength'||a==='dexterity')?'disadvantage':'normal'])) as Record<Ability,D20Mode>;
 const skillModes=Object.fromEntries(SKILLS.map(s=>[s,s==='stealth'&&ac.stealthDisadvantageFromArmor?'disadvantage':abilityCheckModes[SKILL_ABILITIES[s]]])) as Record<Skill,D20Mode>;
 const advisories=origin.warnings.map((w,i)=>advisory('origin:'+i,'Competencia o dote de origen',w));
 if(input.cantripIds.length!==cantripMaximum)advisories.push(advisory('cantrips','Cantidad de trucos',`Referencia SRD: ${cantripMaximum} trucos de clase; los de origen no cuentan.`));
 if(input.preparedIds.length!==preparedMaximum)advisories.push(advisory('prepared','Cantidad de conjuros preparados','Referencia SRD: 4 preparados de clase; los de origen no cuentan.'));
 if(untrainedArmor)advisories.push(advisory('armor','Armadura sin entrenamiento','Desventaja en pruebas, salvaciones y ataques con Fuerza o Destreza. No puedes lanzar conjuros.'));
 if(shield)advisories.push(advisory('shield','Escudo sin entrenamiento','No añade su bonificador a la CA.'));
 if(ac.heavyArmorStrengthRequirementUnmet)advisories.push(advisory('strength','Requisito de Fuerza','Velocidad reducida 10 pies.'));
 const grants=collectDamageDefenses({species:input.species,inventory}),damageImmunities=[...new Set(grants.filter(g=>g.kind==='immunity').map(g=>DAMAGE_NAMES[g.damageType]))],damageResistances=[...new Set(grants.filter(g=>g.kind==='resistance').map(g=>DAMAGE_NAMES[g.damageType]))].filter(n=>!damageImmunities.includes(n));
 return {level:1 as const,bardicInspirationMaximum,bardicInspirationDie:6 as const,abilityScores:scores,abilityModifiers:mods,proficiencyBonus:pb,trainedSkills:origin.skills,trainedSaves,skillBonuses,savingThrowBonuses,abilityCheckModes,skillModes,saveModes:abilityCheckModes,initiative:mods.dexterity+origin.initiativeBonus,initiativeMode:abilityCheckModes.dexterity,armorClass:ac.value,armorDescription:(armor?'Armadura equipada':'10 + DES')+(shield?' · escudo sin entrenamiento':'')+(magicAC?' · mejoras mágicas':''),untrainedArmor,spellcastingBlocked:untrainedArmor,maximumHitPoints:Math.max(1,8+mods.constitution)+origin.bonusHitPointsPerLevel,hitDice:{total:1,die:8 as const},speedFeet:Math.max(0,origin.speedFeet-(ac.heavyArmorStrengthRequirementUnmet?10:0)),size:origin.size,languages:['Común',...input.standardLanguages.map(id=>RANGER_STANDARD_LANGUAGES[id])],inventory,origin,spells:origin.spells,damageImmunities,damageResistances,conditionImmunities:[] as string[],advisories,attunementMaximum:3 as const,spellAttackBonus:mods.charisma+pb,spellSaveDC:8+mods.charisma+pb,cantripMaximum,preparedMaximum,slotMaximum};
}
export type CalculatedBard=ReturnType<typeof calculateBard>;
/** La desventaja de armadura depende de la característica efectiva del ataque. */
export function bardWeaponAttackMode(sheet:CalculatedBard,weaponId:SheetAttackProfile['weaponId'],ability:Ability,circumstance:D20Mode='normal'):D20Mode{
 const stats=weaponId==='unarmed'?undefined:WEAPON_STATS[weaponId];
 const heavy=!!stats?.heavy&&sheet.abilityScores[stats.kind==='melee'?'strength':'dexterity']<13;
 return combineD20Sources(heavy||sheet.untrainedArmor&&(ability==='strength'||ability==='dexterity')?'disadvantage':'normal',circumstance);
}
export function bardAttackProfiles(sheet:CalculatedBard):readonly SheetAttackProfile[]{
 const mods=sheet.abilityModifiers,pb=sheet.proficiencyBonus;
 return [...basicEquippedWeaponProfiles(sheet.inventory,sheet.abilityScores,pb).map(p=>{const stats=WEAPON_STATS[p.weaponId],heavy=!!stats.heavy&&sheet.abilityScores[stats.kind==='melee'?'strength':'dexterity']<13;return {...p,attackMode:bardWeaponAttackMode(sheet,p.weaponId,p.ability),notes:[...p.notes,...(heavy?['Arma pesada: desventaja por no alcanzar 13.']:[])]};}),{selectionId:'unarmed',weaponId:'unarmed',name:'Golpe sin armas',ability:'strength',trained:true,attackMode:bardWeaponAttackMode(sheet,'unarmed','strength'),attackBonus:mods.strength+pb,damageBonus:mods.strength,damageDice:null,fixedDamage:1,magicEnhancement:0,notes:[]}];
}
export function bardTrueStrikeAbility(input:GuidedBardInput,sheet:CalculatedBard){
 if(sheet.spellcastingBlocked)return undefined;
 return input.cantripIds.includes('true_strike')?'charisma' as const:sheet.spells.find(g=>g.id==='true_strike'&&g.level===0)?.spellcastingAbility;
}
/** La tirada se hace cuando el receptor falla una prueba; el uso se marca al conceder el dado. */
export function rollBardicInspiration(sheet:CalculatedBard,draw?:()=>number){return rollDie(sheet.bardicInspirationDie,draw);}
const INPUT_KEYS=['classId','level','name','background','species','assignedAbilities','abilityGenerationMethod','increaseMode','plusTwoAbility','plusOneAbility','backgroundEquipment','backgroundMagicInitiate','humanSkill','humanFeat','humanFeatDetails','humanSize','elfLineage','elfSenseSkill','elfSpellAbility','equipmentChoice','inventoryActions','bardSkills','bardInstruments','startingInstrument','cantripIds','preparedIds','profile','companions','standardLanguages'];
function record(raw:unknown,label:string):Record<string,unknown>{if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new RangeError(label+' inválido');return raw as Record<string,unknown>;}
function onlyKeys(raw:Record<string,unknown>,keys:readonly string[],label:string){if(Object.keys(raw).some(k=>!keys.includes(k)))throw new RangeError(label+' contiene campos desconocidos');}
function integer(n:unknown,min:number,max:number,label:string):number{if(typeof n!=='number'||!Number.isSafeInteger(n)||n<min||n>max)throw new RangeError(label+' inválido');return n;}
export function initialBardState(input:GuidedBardInput):BardState{const s=calculateBard(input);return {hitPointsCurrent:s.maximumHitPoints,temporaryHitPoints:0,heroicInspiration:input.species==='human',spellSlotsRemaining:s.slotMaximum,bardicInspirationRemaining:s.bardicInspirationMaximum};}
export function validateBardState(input:GuidedBardInput,raw:unknown):BardState{const s=record(raw,'Estado del Bardo'),sheet=calculateBard(input);onlyKeys(s,['hitPointsCurrent','temporaryHitPoints','heroicInspiration','manualDeathMarks','spellSlotsRemaining','bardicInspirationRemaining','exhaustion'],'Estado del Bardo');integer(s.hitPointsCurrent,0,sheet.maximumHitPoints,'PG actuales');integer(s.temporaryHitPoints,0,9999,'PG temporales');integer(s.spellSlotsRemaining,0,sheet.slotMaximum,'Espacios');integer(s.bardicInspirationRemaining,0,sheet.bardicInspirationMaximum,'Inspiración bárdica');optionalExhaustion(s.exhaustion);if(typeof s.heroicInspiration!=='boolean')throw new RangeError('Inspiración inválida');if(s.manualDeathMarks!==undefined){const m=record(s.manualDeathMarks,'Salvaciones de muerte');onlyKeys(m,['successes','failures'],'Salvaciones de muerte');for(const key of ['successes','failures'])if(!Array.isArray(m[key])||(m[key] as unknown[]).length!==3||(m[key] as unknown[]).some(v=>typeof v!=='boolean'))throw new RangeError('Salvaciones de muerte inválidas');}return s as unknown as BardState;}
export function validateBardSnapshot(raw:unknown):BardSnapshot{const s=record(raw,'Guardado');onlyKeys(s,['schemaVersion','ruleset','input','bardState'],'Guardado');if(s.schemaVersion!==12||s.ruleset!=='dnd-2024')throw new RangeError('Esquema de Bardo no válido');const input=record(s.input,'Elecciones');onlyKeys(input,INPUT_KEYS,'Elecciones del Bardo');validateBardState(input as unknown as GuidedBardInput,s.bardState);return JSON.parse(JSON.stringify(s)) as BardSnapshot;}
export function makeBardSnapshot(input:GuidedBardInput,state:BardState):BardSnapshot{return validateBardSnapshot({schemaVersion:12,ruleset:'dnd-2024',input,bardState:state});}
function withoutDeathMarks(state:BardState){const {manualDeathMarks,...remaining}=state;void manualDeathMarks;return remaining;}
export function adjustBardHealth(input:GuidedBardInput,state:BardState,delta:number,temporary=false):BardState{validateBardState(input,state);integer(delta,-100000,100000,'Variación de PG');if(temporary)return {...state,temporaryHitPoints:Math.max(0,Math.min(9999,state.temporaryHitPoints+delta))};if(delta>=0){const hp=Math.min(calculateBard(input).maximumHitPoints,state.hitPointsCurrent+delta);return {...(hp>state.hitPointsCurrent?withoutDeathMarks(state):state),hitPointsCurrent:hp};}const absorbed=Math.min(-delta,state.temporaryHitPoints);return {...state,temporaryHitPoints:state.temporaryHitPoints-absorbed,hitPointsCurrent:Math.max(0,state.hitPointsCurrent+delta+absorbed)};}
export function adjustBardResource(input:GuidedBardInput,state:BardState,delta:-1|1,key:'spellSlotsRemaining'|'bardicInspirationRemaining'='spellSlotsRemaining'){validateBardState(input,state);if((delta!==-1&&delta!==1)||!['spellSlotsRemaining','bardicInspirationRemaining'].includes(key))throw new RangeError('Recurso inválido');return validateBardState(input,{...state,[key]:state[key]+delta});}
export function shortRestBard(input:GuidedBardInput,state:BardState):BardState{validateBardState(input,state);ensureExhaustionRestAllowed(state);if(state.hitPointsCurrent===0)throw new RangeError('El descanso corto requiere al menos 1 PG al comenzar');return {...state};}
export function longRestBard(input:GuidedBardInput,state:BardState){validateBardState(input,state);ensureExhaustionRestAllowed(state);if(state.hitPointsCurrent===0)throw new RangeError('El descanso largo requiere al menos 1 PG al comenzar');const sheet=calculateBard(input);return {input,state:{...withoutDeathMarks(state),hitPointsCurrent:sheet.maximumHitPoints,temporaryHitPoints:0,heroicInspiration:input.species==='human'||state.heroicInspiration,spellSlotsRemaining:sheet.slotMaximum,bardicInspirationRemaining:sheet.bardicInspirationMaximum,...exhaustionAfterRest(state)}};}
export function reconcileBardEditedState(oldInput:GuidedBardInput,newInput:GuidedBardInput,state:BardState){validateBardState(oldInput,state);const before=calculateBard(oldInput),after=calculateBard(newInput),oldMax=before.maximumHitPoints,newMax=after.maximumHitPoints;return validateBardState(newInput,{...state,bardicInspirationRemaining:Math.max(0,after.bardicInspirationMaximum-(before.bardicInspirationMaximum-state.bardicInspirationRemaining)),hitPointsCurrent:state.hitPointsCurrent===0?0:Math.min(newMax,Math.max(1,state.hitPointsCurrent+newMax-oldMax))});}
export function bardTraits(input:GuidedBardInput,sheet:CalculatedBard):TraitCollection{
 const trait=(id:string,title:string,summary:string,details:readonly string[],automation:CharacterTrait['automation']='manual',group:CharacterTrait['group']='class',source='Bardo'):CharacterTrait=>({id,title,summary,details,automation,group,source,...(group==='class'?{level:1}:{})});const bg=BACKGROUNDS[input.background];
 const traits=[trait('bard:spellcasting','Lanzamiento de conjuros',`Carisma · CD ${sheet.spellSaveDC} · ataque ${sheet.spellAttackBonus>=0?'+':''}${sheet.spellAttackBonus}.`,['2 trucos, 4 preparados de nivel 1, 2 espacios de nivel 1. Al subir de nivel puedes sustituir un truco y un preparado; los espacios se recuperan con descanso largo. Instrumento musical como foco; rituales si están preparados.'],'partial'),trait('bard:inspiration','Inspiración bárdica',`${sheet.bardicInspirationMaximum} usos · d6 · descanso largo.`,['Como acción adicional, concede un dado a otra criatura a 60 pies que pueda verte u oírte. Solo puede tener un dado a la vez. Durante una hora, cuando falle una prueba de d20, puede tirar el dado y sumar el resultado; el dado se pierde al tirarlo. Marca el uso al concederlo, no al tirar el dado.'],'partial'),trait('bard:training','Competencias','Salvaciones DES y CAR; armas sencillas; armaduras ligeras; tres habilidades y tres instrumentos a elegir.',[...sheet.origin.tools].map(t=>TOOL_NAMES[t]),'calculated'),trait('bard:species',SPECIES_NAMES[input.species],SPECIES_TRAIT_EXPLANATIONS[input.species]??'Rasgos de especie.',[],'partial','species',SPECIES_NAMES[input.species]),trait('bard:origin:background','Dote de trasfondo',ORIGIN_FEAT_EXPLANATIONS[bg.feat]??bg.feat,[],'partial','feats',bg.name)];
 if(sheet.origin.humanFeat)traits.push(trait('bard:origin:human',sheet.origin.humanFeat,ORIGIN_FEAT_EXPLANATIONS[input.humanFeat!]??'Dote de origen.',[],'partial','feats','Humano'));
 return {traits,pendingAutomation:['Turnos, objetivos, concentración, duración y efectos se resuelven en mesa.']};
}
