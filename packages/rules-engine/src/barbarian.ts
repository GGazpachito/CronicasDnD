/** Paso 152 · Bárbaro nivel 1. SRD 5.2.1, pp. 28–29. */
import {ABILITIES,abilityModifiers,type Ability} from './abilities';
import {SKILLS,SKILL_ABILITIES,calculateSkillBonuses,calculateSavingThrows,type Skill} from './proficiencies';
import {calculateCharacterOrigin,type CharacterOriginSelection} from './character-origin';
import {barbarianInventory,type BarbarianInventoryInput} from './barbarian-inventory';
import {barbarianProgression} from './barbarian-progression';
import {validateCharacterProfile,type CharacterProfile} from './character-profile';
import {validateCompanionSheets,type CompanionSheet} from './companions';
import {equippedArmor,hasEquippedShield} from './inventory';
import {ARMORS,calculateArmorClass} from './defense';
import {collectMagicWardBonuses} from './magic-wards';
import {collectDamageDefenses} from './damage-defenses';
import {basicEquippedWeaponProfiles,type SheetAttackProfile} from './basic-weapon-profile';
import {WEAPON_STATS} from './attacks';
import {WEAPONS,type WeaponId} from './martial';
import {MASTERY_EXPLANATIONS} from './rules-explanations';
import {type D20Mode} from './d20';
import type {IncomingDamageType} from './incoming';
import type {RuleAdvisory} from './rule-advisories';
import type {TraitCollection,CharacterTrait} from './traits';
import {BACKGROUNDS,SPECIES_NAMES} from './guided';
import {TOOL_NAMES} from './origin-feats';
export const BARBARIAN_SKILL_OPTIONS=['animal_handling','athletics','intimidation','nature','perception','survival'] as const satisfies readonly Skill[];
export const BARBARIAN_MASTERY_OPTIONS=(Object.keys(WEAPONS) as WeaponId[]).filter(id=>WEAPON_STATS[id].kind==='melee');
export type GuidedBarbarianInput=CharacterOriginSelection & BarbarianInventoryInput & Readonly<{
 classId:'barbarian';level:1;name:string;barbarianSkills:readonly Skill[];weaponMasteries:readonly WeaponId[];profile?:CharacterProfile;companions?:readonly CompanionSheet[];
}>;
export type BarbarianDeathMarks=Readonly<{successes:readonly [boolean,boolean,boolean];failures:readonly [boolean,boolean,boolean]}>;
export type BarbarianState=Readonly<{hitPointsCurrent:number;temporaryHitPoints:number;spentHitDice:number;heroicInspiration:boolean;manualDeathMarks?:BarbarianDeathMarks;rageRemaining:number;rageActive:boolean;incapacitated:boolean}>;
export type BarbarianSnapshot=Readonly<{schemaVersion:8;ruleset:'dnd-2024';input:GuidedBarbarianInput;barbarianState:BarbarianState}>;
const DAMAGE_NAMES:Record<IncomingDamageType,string>={acid:'Ácido',bludgeoning:'Contundente',cold:'Frío',fire:'Fuego',force:'Fuerza',lightning:'Relámpago',necrotic:'Necrótico',piercing:'Perforante',poison:'Veneno',psychic:'Psíquico',radiant:'Radiante',slashing:'Cortante',thunder:'Trueno'};
const advisory=(id:string,summary:string,explanation:string):RuleAdvisory=>({id:'barbarian:'+id,summary,explanation,source:'SRD 5.2.1'});
export function defaultBarbarianInput():GuidedBarbarianInput{return {classId:'barbarian',level:1,name:'',background:'soldier',species:'human',assignedAbilities:{strength:15,dexterity:14,constitution:13,intelligence:8,wisdom:12,charisma:10},abilityGenerationMethod:'standard_array',increaseMode:'two_plus_one',plusTwoAbility:'strength',plusOneAbility:'constitution',barbarianSkills:['nature','survival'],weaponMasteries:['greataxe','handaxe'],equipmentChoice:'equipment',backgroundEquipment:{startingPackage:'a',gamingSet:'dice_set'},humanSize:'medium',humanSkill:'perception',humanFeat:'alert'};}
export function calculateBarbarian(input:GuidedBarbarianInput,state?:Pick<BarbarianState,'rageActive'|'incapacitated'|'hitPointsCurrent'>){
 if(!input||typeof input!=='object'||input.classId!=='barbarian'||input.level!==1)throw new RangeError('Bárbaro: nivel no implementado');
 if(typeof input.name!=='string'||!input.name.trim()||input.name.length>120)throw new RangeError('Introduce un nombre válido');
 if(!Array.isArray(input.barbarianSkills)||input.barbarianSkills.length!==2||new Set(input.barbarianSkills).size!==2||input.barbarianSkills.some(s=>!SKILLS.includes(s)))throw new RangeError('Elige dos habilidades distintas');
 if(!Array.isArray(input.weaponMasteries)||input.weaponMasteries.length!==2||new Set(input.weaponMasteries).size!==2||input.weaponMasteries.some(w=>!BARBARIAN_MASTERY_OPTIONS.includes(w)))throw new RangeError('Elige dos maestrías distintas de armas cuerpo a cuerpo');
 if(input.profile!==undefined)validateCharacterProfile(input.profile);
 if(input.companions!==undefined)validateCompanionSheets(input.companions);
 const origin=calculateCharacterOrigin(input,input.level,input.barbarianSkills,[]);
 const progression=barbarianProgression(input.level),scores=origin.scores,mods=abilityModifiers(scores),pb=progression.proficiencyBonus;
 const inventory=barbarianInventory(input),armor=equippedArmor(inventory),shield=hasEquippedShield(inventory);
 const heavyArmor=armor!==null&&ARMORS[armor].type==='heavy';
 const rageActive=state?.rageActive===true&&!state.incapacitated&&state.hitPointsCurrent>0&&!heavyArmor;
 const magicBonuses=collectMagicWardBonuses(inventory.magicItems);
 const magicAC=magicBonuses.reduce((sum,b)=>sum+b.armorClass,0),magicSave=magicBonuses.reduce((sum,b)=>sum+b.savingThrows,0);
 const useUnarmoredFormula=!armor&&mods.constitution>=0;
 const ac=calculateArmorClass({strengthScore:scores.strength,dexterityScore:heavyArmor?10:scores.dexterity,armor,shieldEquipped:shield,shieldTrained:true,additionalBonus:magicAC,...(useUnarmoredFormula?{alternateFormula:{id:'barbarian:unarmored',base:10+mods.constitution,addDexterity:true,dexterityCap:null}}:{})});
 const trainedSaves=new Set<Ability>(['strength','constitution']);
 const savingThrowBonuses={...calculateSavingThrows(scores,input.level,{savingThrows:[...trainedSaves]})};for(const ability of ABILITIES)savingThrowBonuses[ability]+=magicSave;
 const skillBonuses=calculateSkillBonuses(scores,input.level,{skills:[...origin.skills]});
 const skillModes=Object.fromEntries(SKILLS.map(skill=>[skill,heavyArmor&&(['strength','dexterity'] as readonly Ability[]).includes(SKILL_ABILITIES[skill])||skill==='stealth'&&ac.stealthDisadvantageFromArmor?'disadvantage':rageActive&&SKILL_ABILITIES[skill]==='strength'?'advantage':'normal'])) as Record<Skill,D20Mode>;
 const saveModes=Object.fromEntries(ABILITIES.map(a=>[a,heavyArmor&&(a==='strength'||a==='dexterity')?'disadvantage':rageActive&&a==='strength'?'advantage':'normal'])) as Record<Ability,D20Mode>;
 const warnings:RuleAdvisory[]=origin.warnings.map((w,i)=>advisory('origin:'+i,'Competencia o dote de origen',w));
 if(input.barbarianSkills.some(s=>!(BARBARIAN_SKILL_OPTIONS as readonly Skill[]).includes(s)))warnings.push(advisory('skills','Habilidad fuera de la lista recomendada','El SRD contempla dos habilidades de la lista de Bárbaro; excepción de mesa.'));
 if(heavyArmor)warnings.push(advisory('armor','Armadura pesada sin entrenamiento','No puedes entrar en Furia ni lanzar conjuros; desventaja en pruebas, salvaciones y ataques de Fuerza o Destreza.'));
 if(ac.heavyArmorStrengthRequirementUnmet)warnings.push(advisory('strength','Requisito de Fuerza de la armadura','Velocidad reducida 10 pies.'));
 const grants=collectDamageDefenses({species:input.species,inventory});
 const damageImmunities=[...new Set(grants.filter(g=>g.kind==='immunity').map(g=>DAMAGE_NAMES[g.damageType]))];
 const damageResistances=[...new Set([...grants.filter(g=>g.kind==='resistance').map(g=>DAMAGE_NAMES[g.damageType]),...(rageActive?['Contundente','Perforante','Cortante']:[])])].filter(name=>!damageImmunities.includes(name));
 const maximumHitPoints=Math.max(1,12+mods.constitution)+origin.bonusHitPointsPerLevel;
 return {level:input.level,abilityScores:scores,abilityModifiers:mods,proficiencyBonus:pb,skillBonuses,savingThrowBonuses,trainedSkills:origin.skills,trainedSaves,skillModes,saveModes,
  initiative:mods.dexterity+origin.initiativeBonus,initiativeMode:(heavyArmor?'disadvantage':'normal') as D20Mode,armorClass:ac.value,armorDescription:(useUnarmoredFormula?'Defensa sin armadura: 10 + DES + CON':armor?'Armadura equipada':'10 + DES')+(shield?' · escudo':'')+(magicAC?' · mejoras mágicas':''),
  maximumHitPoints,hitDice:{total:input.level,die:12 as const},speedFeet:Math.max(0,origin.speedFeet-(ac.heavyArmorStrengthRequirementUnmet?10:0)),size:origin.size,
  inventory,heavyArmor,rageActive,rageMaximum:progression.rageMaximum,rageDamage:progression.rageDamage,spellcastingBlocked:rageActive||heavyArmor,weaponMasteries:input.weaponMasteries,origin,spells:origin.spells,damageImmunities,damageResistances,conditionImmunities:[] as string[],advisories:warnings};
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
const INPUT_KEYS=['classId','level','name','background','species','assignedAbilities','abilityGenerationMethod','increaseMode','plusTwoAbility','plusOneAbility','barbarianSkills','weaponMasteries','equipmentChoice','backgroundEquipment','inventoryActions','backgroundMagicInitiate','humanSkill','humanFeat','humanFeatDetails','humanSize','elfLineage','elfSenseSkill','elfSpellAbility','profile','companions'];
function record(raw:unknown,label:string):Record<string,unknown>{if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new RangeError(label+' inválido');return raw as Record<string,unknown>;}
function onlyKeys(raw:Record<string,unknown>,keys:readonly string[],label:string){if(Object.keys(raw).some(k=>!keys.includes(k)))throw new RangeError(label+' contiene campos desconocidos');}
function integer(n:unknown,min:number,max:number,label:string):number{if(typeof n!=='number'||!Number.isSafeInteger(n)||n<min||n>max)throw new RangeError(label+' inválido');return n;}
export function initialBarbarianState(input:GuidedBarbarianInput):BarbarianState{const sheet=calculateBarbarian(input);return {hitPointsCurrent:sheet.maximumHitPoints,temporaryHitPoints:0,spentHitDice:0,heroicInspiration:input.species==='human',rageRemaining:sheet.rageMaximum,rageActive:false,incapacitated:false};}
export function validateBarbarianState(input:GuidedBarbarianInput,raw:unknown):BarbarianState{
 const s=record(raw,'Estado del Bárbaro'),sheet=calculateBarbarian(input);
 onlyKeys(s,['hitPointsCurrent','temporaryHitPoints','spentHitDice','heroicInspiration','manualDeathMarks','rageRemaining','rageActive','incapacitated'],'Estado del Bárbaro');
 integer(s.hitPointsCurrent,0,sheet.maximumHitPoints,'PG actuales');integer(s.temporaryHitPoints,0,9999,'PG temporales');integer(s.spentHitDice,0,input.level,'Dados de golpe gastados');integer(s.rageRemaining,0,sheet.rageMaximum,'Usos de Furia');
 for(const field of ['heroicInspiration','rageActive','incapacitated'])if(typeof s[field]!=='boolean')throw new RangeError(field+' inválido');
 if(s.rageActive&&(s.incapacitated||s.hitPointsCurrent===0||sheet.heavyArmor||s.rageRemaining===sheet.rageMaximum))throw new RangeError('Furia activa incompatible con el estado');
 if(s.manualDeathMarks!==undefined){const marks=record(s.manualDeathMarks,'Salvaciones de muerte');onlyKeys(marks,['successes','failures'],'Salvaciones de muerte');for(const key of ['successes','failures'])if(!Array.isArray(marks[key])||(marks[key] as unknown[]).length!==3||(marks[key] as unknown[]).some(v=>typeof v!=='boolean'))throw new RangeError('Salvaciones de muerte inválidas');}
 return s as unknown as BarbarianState;
}
export function validateBarbarianSnapshot(raw:unknown):BarbarianSnapshot{
 const s=record(raw,'Guardado');onlyKeys(s,['schemaVersion','ruleset','input','barbarianState'],'Guardado');
 if(s.schemaVersion!==8||s.ruleset!=='dnd-2024')throw new RangeError('Esquema de Bárbaro no válido');
 const input=record(s.input,'Elecciones');onlyKeys(input,INPUT_KEYS,'Elecciones del Bárbaro');validateBarbarianState(input as unknown as GuidedBarbarianInput,s.barbarianState);
 return JSON.parse(JSON.stringify(s)) as BarbarianSnapshot;
}
export function makeBarbarianSnapshot(input:GuidedBarbarianInput,state:BarbarianState):BarbarianSnapshot{return validateBarbarianSnapshot({schemaVersion:8,ruleset:'dnd-2024',input,barbarianState:state});}
export function startBarbarianRage(input:GuidedBarbarianInput,state:BarbarianState):BarbarianState{
 validateBarbarianState(input,state);if(state.rageActive||state.rageRemaining<=0||state.incapacitated||state.hitPointsCurrent===0||calculateBarbarian(input).heavyArmor)throw new RangeError('No puedes activar Furia en este estado');
 return {...state,rageRemaining:state.rageRemaining-1,rageActive:true};
}
export function endBarbarianRage(input:GuidedBarbarianInput,state:BarbarianState):BarbarianState{validateBarbarianState(input,state);return {...state,rageActive:false};}
export function setBarbarianIncapacitated(input:GuidedBarbarianInput,state:BarbarianState,incapacitated:boolean):BarbarianState{validateBarbarianState(input,state);if(typeof incapacitated!=='boolean')throw new RangeError('Estado de incapacidad inválido');return {...state,incapacitated,rageActive:!incapacitated&&state.rageActive};}
export function adjustBarbarianHealth(input:GuidedBarbarianInput,state:BarbarianState,delta:number,temporary=false):BarbarianState{
 const sheet=calculateBarbarian(input);integer(delta,-100000,100000,'Variación de PG');validateBarbarianState(input,state);
 if(temporary)return {...state,temporaryHitPoints:Math.max(0,Math.min(9999,state.temporaryHitPoints+delta))};
 if(delta>=0)return {...state,hitPointsCurrent:Math.min(sheet.maximumHitPoints,state.hitPointsCurrent+delta)};
 const absorbed=Math.min(-delta,state.temporaryHitPoints),hitPointsCurrent=Math.max(0,state.hitPointsCurrent+delta+absorbed);
 return {...state,temporaryHitPoints:state.temporaryHitPoints-absorbed,hitPointsCurrent,rageActive:hitPointsCurrent>0&&state.rageActive};
}
export function shortRestBarbarian(input:GuidedBarbarianInput,state:BarbarianState,rolls:readonly number[]=[]):BarbarianState{
 validateBarbarianState(input,state);const sheet=calculateBarbarian(input);
 if(!Array.isArray(rolls)||rolls.length>input.level-state.spentHitDice)throw new RangeError('No hay suficientes dados de golpe');
 const healing=rolls.reduce((sum,roll)=>sum+Math.max(0,integer(roll,1,12,'Dado de golpe d12')+sheet.abilityModifiers.constitution),0);
 return {...state,spentHitDice:state.spentHitDice+rolls.length,hitPointsCurrent:Math.min(sheet.maximumHitPoints,state.hitPointsCurrent+healing),rageRemaining:Math.min(sheet.rageMaximum,state.rageRemaining+1),rageActive:false};
}
/** Un cambio de maestría por descanso largo; la elección es opcional. */
export function longRestBarbarian(input:GuidedBarbarianInput,state:BarbarianState,replacement?:Readonly<{from:WeaponId;to:WeaponId}>){
 validateBarbarianState(input,state);let next=input;
 if(replacement!==undefined){if(!input.weaponMasteries.includes(replacement.from)||input.weaponMasteries.includes(replacement.to)||!BARBARIAN_MASTERY_OPTIONS.includes(replacement.to))throw new RangeError('Cambio de maestría no válido');next={...input,weaponMasteries:input.weaponMasteries.map(w=>w===replacement.from?replacement.to:w)};}
 const {manualDeathMarks,...rest}=state;void manualDeathMarks;
 const out:BarbarianState={...rest,hitPointsCurrent:calculateBarbarian(next).maximumHitPoints,temporaryHitPoints:0,spentHitDice:0,heroicInspiration:next.species==='human'||state.heroicInspiration,rageRemaining:barbarianProgression(next.level).rageMaximum,rageActive:false};
 validateBarbarianState(next,out);return {input:next,state:out};
}
export function reconcileBarbarianEditedState(input:GuidedBarbarianInput,next:GuidedBarbarianInput,state:BarbarianState):BarbarianState{
 validateBarbarianState(input,state);const before=calculateBarbarian(input),after=calculateBarbarian(next);
 const hp=state.hitPointsCurrent===0?0:Math.max(1,Math.min(after.maximumHitPoints,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)));
 const out={...state,hitPointsCurrent:hp,rageActive:state.rageActive&&hp>0&&!after.heavyArmor};validateBarbarianState(next,out);return out;
}
export function barbarianTraits(input:GuidedBarbarianInput,sheet:CalculatedBarbarian):TraitCollection{
 const trait=(id:string,title:string,summary:string,details:readonly string[],automation:CharacterTrait['automation']='manual',group:CharacterTrait['group']='class',source='Bárbaro'):CharacterTrait=>({id,title,summary,details,automation,group,source,...(group==='class'?{level:1}:{})});
 const traits:CharacterTrait[]=[trait('barbarian:rage','Furia',`${sheet.rageMaximum} usos; +${sheet.rageDamage} al daño de ataques con Fuerza.`,['Acción adicional. Resistencia contundente, perforante y cortante; ventaja en pruebas y salvaciones de Fuerza. No puedes lanzar conjuros ni mantener concentración.','Dura hasta el final de tu turno siguiente; prorrógala atacando a un enemigo, forzando su salvación o con una acción adicional. Máximo 10 minutos. Termina con armadura pesada o Incapacitado.','Recupera un uso al terminar descanso corto y todos con descanso largo.'],'partial'),trait('barbarian:unarmored_defense','Defensa sin armadura','Sin armadura: 10 + DES + CON. Compatible con escudo.',['Se utiliza la mejor fórmula sin armadura disponible.'],'calculated'),trait('barbarian:mastery','Maestría con armas','Dos tipos de arma cuerpo a cuerpo; cambia una al terminar descanso largo.',input.weaponMasteries.map(w=>`${WEAPONS[w].name} · ${WEAPONS[w].mastery}: ${MASTERY_EXPLANATIONS[WEAPONS[w].mastery]}`),'partial'),trait('barbarian:training','Competencias','Armas sencillas y marciales; armaduras ligeras y medias, escudos; salvaciones de Fuerza y Constitución.',[...sheet.origin.tools].map(t=>TOOL_NAMES[t]),'calculated')];
 const species=input.species,source=SPECIES_NAMES[species];
 if(species==='human')traits.push(trait('species:human','Versatilidad humana','Habilidad y dote de origen adicionales; inspiración al terminar descanso largo.',[sheet.origin.humanFeat??'Dote elegida'],'partial','species',source));
 if(species==='dwarf')traits.push(trait('species:dwarf','Resistencia enana','PG máximos +1 por nivel y resistencia al veneno.',['Visión en la oscuridad 120 pies; ventaja situacional para evitar o terminar Envenenado; Sentido de la piedra.'],'partial','species',source));
 if(species==='elf')traits.push(trait('species:elf','Linaje y sentidos élficos','Sentidos agudos, magia del linaje y velocidad de 35 pies en elfo de los bosques.',['Ascendencia feérica y trance; consulta los conjuros concedidos.'],'partial','species',source));
 if(species==='halfling')traits.push(trait('species:halfling','Suerte y agilidad de mediano','Tamaño pequeño, velocidad 30 pies.',['Puedes repetir un 1 en una prueba de d20, usando la nueva tirada. Ventaja para evitar o terminar Asustado; Sigilo natural.'],'partial','species',source));
 traits.push(trait('origin:background','Trasfondo: '+BACKGROUNDS[input.background].name,'Dote de origen y competencias del trasfondo.',[BACKGROUNDS[input.background].feat==='alert'?'Alerta: añade competencia a iniciativa; intercambio de iniciativa manual.':BACKGROUNDS[input.background].feat==='savage_attacker'?'Ataque salvaje: repite los dados de daño de arma cuando corresponda; elección manual.':'Iniciado en la Magia: conjuros concedidos en Hechizos; uso gratuito manual.'],'partial','feats','Trasfondo'));
 if(species==='human')traits.push(trait('origin:human',sheet.origin.humanFeat??'Dote adicional humana','Dote seleccionada al crear el personaje.',['Alerta añade competencia a iniciativa; Competente añade las competencias elegidas; magia y efectos situacionales se consultan y gestionan manualmente.'],'partial','feats','Humano'));
 return {traits,pendingAutomation:[]};
}
