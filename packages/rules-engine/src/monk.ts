/** Paso 126. Monje de nivel 1. Selección, proyección y estado de partida separados. */
import {ABILITIES,abilityModifiers,type Ability} from './abilities';
import {SKILLS,SKILL_ABILITIES,calculateSkillBonuses,calculateSavingThrows,type Skill} from './proficiencies';
import {calculateCharacterOrigin,type CharacterOriginSelection} from './character-origin';
import {monkInventory,MONK_TOOL_OPTIONS,type MonkInventoryInput} from './monk-inventory';
import {MONK_IMPLEMENTED_MAX_LEVEL,monkProgression} from './monk-progression';
import {validateCharacterProfile,type CharacterProfile} from './character-profile';
import {validateCompanionSheets,type CompanionSheet} from './companions';
import {equippedArmor,hasEquippedShield,type InventoryState} from './inventory';
import {calculateArmorClass} from './defense';
import {collectMagicWardBonuses} from './magic-wards';
import {collectDamageDefenses} from './damage-defenses';
import {SIMPLE_WEAPON_IDS,basicEquippedWeaponProfiles,type SheetAttackProfile} from './basic-weapon-profile';
import {equippedWeaponChoices,WEAPON_STATS} from './attacks';
import type {WeaponId} from './martial';
import type {D20Mode} from './d20';
import type {IncomingDamageType} from './incoming';
import type {RuleAdvisory} from './rule-advisories';
import type {TraitCollection,CharacterTrait} from './traits';
import {BACKGROUNDS,SPECIES_NAMES} from './guided';
import {TOOL_NAMES} from './origin-feats';
export const MONK_SKILL_OPTIONS=['acrobatics','athletics','history','insight','religion','stealth'] as const satisfies readonly Skill[];
export type GuidedMonkInput=CharacterOriginSelection & MonkInventoryInput & Readonly<{
 classId:'monk';level:1;name:string;monkSkills:readonly Skill[];profile?:CharacterProfile;companions?:readonly CompanionSheet[];
}>;
export type MonkDeathMarks=Readonly<{successes:readonly [boolean,boolean,boolean];failures:readonly [boolean,boolean,boolean]}>;
export type MonkState=Readonly<{hitPointsCurrent:number;temporaryHitPoints:number;spentHitDice:number;heroicInspiration:boolean;manualDeathMarks?:MonkDeathMarks}>;
export type MonkSnapshot=Readonly<{schemaVersion:6;ruleset:'dnd-2024';input:GuidedMonkInput;monkState:MonkState}>;
export type MonkAttackOptions=Readonly<{ability?:'best'|'strength'|'dexterity';die?:'best'|'martial'|'normal';arts?:'auto'|'force'|'off'}>;
const DAMAGE_NAMES:Record<IncomingDamageType,string>={acid:'Ácido',bludgeoning:'Contundente',cold:'Frío',fire:'Fuego',force:'Fuerza',lightning:'Relámpago',necrotic:'Necrótico',piercing:'Perforante',poison:'Veneno',psychic:'Psíquico',radiant:'Radiante',slashing:'Cortante',thunder:'Trueno'};
const advisory=(id:string,summary:string,explanation:string):RuleAdvisory=>({id:'monk:'+id,summary,explanation,source:'SRD 5.2.1'});
export function isMonkWeapon(id:WeaponId){const stats=WEAPON_STATS[id];return stats.kind==='melee'&&(SIMPLE_WEAPON_IDS.has(id)||stats.light===true);}
export function monkWeaponTrained(id:WeaponId){return SIMPLE_WEAPON_IDS.has(id)||WEAPON_STATS[id].light===true;}
export function monkMartialArtsEligible(inventory:InventoryState){return !equippedArmor(inventory)&&!hasEquippedShield(inventory)&&equippedWeaponChoices(inventory).every(w=>isMonkWeapon(w.weaponId));}
export function defaultMonkInput():GuidedMonkInput{return {classId:'monk',level:1,name:'',background:'criminal',species:'human',assignedAbilities:{strength:10,dexterity:15,constitution:13,intelligence:8,wisdom:14,charisma:12},abilityGenerationMethod:'standard_array',increaseMode:'two_plus_one',plusTwoAbility:'dexterity',plusOneAbility:'constitution',monkSkills:['acrobatics','insight'],monkTool:'woodcarvers_tools',equipmentChoice:'equipment',backgroundEquipment:{startingPackage:'a'},humanSize:'medium',humanSkill:'perception',humanFeat:'savage_attacker'};}
export function calculateMonk(input:GuidedMonkInput){
 if(!input||typeof input!=='object'||input.classId!=='monk'||!Number.isInteger(input.level)||input.level<1||input.level>MONK_IMPLEMENTED_MAX_LEVEL)throw new RangeError('Monje: nivel no implementado');
 if(typeof input.name!=='string'||!input.name.trim()||input.name.length>120)throw new RangeError('Introduce un nombre válido');
 if(!Array.isArray(input.monkSkills)||input.monkSkills.length!==2||new Set(input.monkSkills).size!==2||input.monkSkills.some(s=>!SKILLS.includes(s)))throw new RangeError('Elige dos habilidades distintas');
 if(!MONK_TOOL_OPTIONS.includes(input.monkTool))throw new RangeError('Herramienta del Monje desconocida');
 if(input.profile!==undefined)validateCharacterProfile(input.profile);
 if(input.companions!==undefined)validateCompanionSheets(input.companions);
 const origin=calculateCharacterOrigin(input,input.level,input.monkSkills,[input.monkTool]);
 const progression=monkProgression(input.level),scores=origin.scores,mods=abilityModifiers(scores),pb=progression.proficiencyBonus;
 const inventory=monkInventory(input),armor=equippedArmor(inventory),shield=hasEquippedShield(inventory),martialArts=monkMartialArtsEligible(inventory);
 const magicBonuses=collectMagicWardBonuses(inventory.magicItems).filter(b=>!inventory.magicItems.some(item=>item.instanceId===b.id&&item.itemId==='shield_enhancement'));
 const magicAC=magicBonuses.reduce((sum,b)=>sum+b.armorClass,0),magicSave=magicBonuses.reduce((sum,b)=>sum+b.savingThrows,0);
 const unarmored=!armor&&!shield, useMonkFormula=unarmored&&mods.wisdom>=0;
 const ac=calculateArmorClass({strengthScore:scores.strength,dexterityScore:scores.dexterity,armor,shieldEquipped:shield,shieldTrained:false,additionalBonus:magicAC,...(useMonkFormula?{alternateFormula:{id:'monk:unarmored',base:10+mods.wisdom,addDexterity:true,dexterityCap:null}}:{})});
 const trainedSaves=new Set<Ability>(['strength','dexterity']);
 const savingThrowBonuses={...calculateSavingThrows(scores,input.level,{savingThrows:[...trainedSaves]})};for(const ability of ABILITIES)savingThrowBonuses[ability]+=magicSave;
 const skillBonuses=calculateSkillBonuses(scores,input.level,{skills:[...origin.skills]});
 const skillModes=Object.fromEntries(SKILLS.map(skill=>[skill,armor&&(['strength','dexterity'] as readonly Ability[]).includes(SKILL_ABILITIES[skill])||skill==='stealth'&&ac.stealthDisadvantageFromArmor?'disadvantage':'normal'])) as Record<Skill,D20Mode>;
 const saveModes=Object.fromEntries(ABILITIES.map(a=>[a,armor&&(a==='strength'||a==='dexterity')?'disadvantage':'normal'])) as Record<Ability,D20Mode>;
 const warnings:RuleAdvisory[]=origin.warnings.map((w,i)=>advisory('origin:'+i,'Competencia o dote de origen',w));
 if(input.monkSkills.some(s=>!(MONK_SKILL_OPTIONS as readonly Skill[]).includes(s)))warnings.push(advisory('skills','Habilidad fuera de la lista recomendada','El SRD recomienda dos habilidades de la lista de Monje. Tu elección queda registrada.'));
 if(armor)warnings.push(advisory('armor','Armadura sin entrenamiento','Las pruebas de d20 que usan Fuerza o Destreza tienen desventaja; no puedes lanzar conjuros según el SRD. La aplicación no bloquea la elección de equipo ni las tiradas.'));
 if(shield)warnings.push(advisory('shield','Escudo sin entrenamiento','No suma CA; también impide Defensa sin armadura y Artes marciales.'));
 if(!martialArts)warnings.push(advisory('martial','Artes marciales no activas por equipo','El SRD exige no llevar armadura ni escudo y empuñar solo armas de Monje. Puedes declarar una excepción en ataques.'));
 if(ac.heavyArmorStrengthRequirementUnmet)warnings.push(advisory('strength','Requisito de Fuerza de la armadura','Velocidad reducida 10 pies.'));
 const grants=collectDamageDefenses({species:input.species,inventory});
 const damageImmunities=[...new Set(grants.filter(g=>g.kind==='immunity').map(g=>DAMAGE_NAMES[g.damageType]))];
 const damageResistances=[...new Set(grants.filter(g=>g.kind==='resistance').map(g=>DAMAGE_NAMES[g.damageType]))].filter(name=>!damageImmunities.includes(name));
 const maximumHitPoints=Math.max(1,8+mods.constitution)+origin.bonusHitPointsPerLevel;
 return {level:input.level,abilityScores:scores,abilityModifiers:mods,proficiencyBonus:pb,skillBonuses,savingThrowBonuses,trainedSkills:origin.skills,trainedSaves,skillModes,saveModes,
  initiative:mods.dexterity+origin.initiativeBonus,initiativeMode:(armor?'disadvantage':'normal') as D20Mode,armorClass:ac.value,armorDescription:(useMonkFormula?'Defensa sin armadura: 10 + DES + SAB':armor?'Armadura equipada':'10 + DES')+(magicAC?' · mejoras mágicas':''),
  maximumHitPoints,hitDice:{total:input.level,die:8 as const},speedFeet:Math.max(0,origin.speedFeet-(ac.heavyArmorStrengthRequirementUnmet?10:0)),size:origin.size,
  inventory,martialArts,martialArtsDie:progression.martialArtsDie,focusMaximum:0,features:progression.features,origin,spells:origin.spells,damageImmunities,damageResistances,conditionImmunities:[] as string[],advisories:warnings,armorWorn:!!armor};
}
export type CalculatedMonk=ReturnType<typeof calculateMonk>;
/** Un golpe sin armas es un ataque virtual, no un artículo de inventario. */
export function monkAttackProfiles(sheet:CalculatedMonk,options:MonkAttackOptions={}):readonly SheetAttackProfile[]{
 const arts=options.arts==='force'||(options.arts!=='off'&&sheet.martialArts);
 const mods=sheet.abilityModifiers,pb=sheet.proficiencyBonus,die=sheet.martialArtsDie;
 const ability=options.ability==='strength'?'strength':options.ability==='dexterity'?'dexterity':mods.dexterity>=mods.strength?'dexterity':'strength';
 const mode:D20Mode=sheet.armorWorn?'disadvantage':'normal';
 const profiles:SheetAttackProfile[]=basicEquippedWeaponProfiles(sheet.inventory,sheet.abilityScores,pb).map(profile=>{
  const eligible=arts&&isMonkWeapon(profile.weaponId),trained=monkWeaponTrained(profile.weaponId);
  const stat=eligible?ability:profile.ability,modifier=mods[stat],enchantment=profile.magicEnhancement;
  const native=profile.damageDice;
  const useDie=eligible&&(options.die==='martial'||options.die!=='normal'&&(!native||die+1>=native.count*(native.sides+1)));
  return {...profile,ability:stat,trained,attackBonus:modifier+(trained?pb:0)+enchantment,damageBonus:modifier+enchantment,
   damageDice:useDie?{count:1,sides:die}:native,fixedDamage:useDie?0:profile.fixedDamage,attackMode:mode,
   notes:[...(trained?[]:['Sin competencia con esta arma.']),...(enchantment?[`Mejora mágica +${enchantment}.`]:[]),...(eligible?[`Artes marciales: ${stat==='dexterity'?'DES':'FUE'}${useDie?' · d'+die:''}.`]:[])]};
 });
 const unarmedAbility=arts?ability:'strength',unarmedModifier=mods[unarmedAbility],unarmedDie=arts&&options.die!=='normal';
 return [{selectionId:'monk:unarmed',weaponId:'unarmed',name:'Golpe sin armas',ability:unarmedAbility,trained:true,attackBonus:unarmedModifier+pb,damageBonus:unarmedModifier,
  damageDice:unarmedDie?{count:1,sides:die}:null,fixedDamage:unarmedDie?0:1,magicEnhancement:0,attackMode:mode,
  notes:[arts?'Artes marciales: disponible como acción adicional.':'Golpe sin armas ordinario: 1 + FUE.','Agarre o empujón: CD '+(8+pb+unarmedModifier)+'. La mesa resuelve la salvación y la condición.']},...profiles];
}
const INPUT_KEYS=['classId','level','name','background','species','assignedAbilities','abilityGenerationMethod','increaseMode','plusTwoAbility','plusOneAbility','monkSkills','monkTool','equipmentChoice','backgroundEquipment','inventoryActions','backgroundMagicInitiate','humanSkill','humanFeat','humanFeatDetails','humanSize','elfLineage','elfSenseSkill','elfSpellAbility','profile','companions'];
function record(raw:unknown,label:string):Record<string,unknown>{if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new RangeError(label+' inválido');return raw as Record<string,unknown>;}
function onlyKeys(raw:Record<string,unknown>,keys:readonly string[],label:string){if(Object.keys(raw).some(k=>!keys.includes(k)))throw new RangeError(label+' contiene campos desconocidos');}
function integer(n:unknown,min:number,max:number,label:string):number{if(typeof n!=='number'||!Number.isSafeInteger(n)||n<min||n>max)throw new RangeError(label+' inválido');return n;}
export function initialMonkState(input:GuidedMonkInput):MonkState{return {hitPointsCurrent:calculateMonk(input).maximumHitPoints,temporaryHitPoints:0,spentHitDice:0,heroicInspiration:input.species==='human'};}
export function validateMonkState(input:GuidedMonkInput,raw:unknown):MonkState{
 const s=record(raw,'Estado del Monje'),sheet=calculateMonk(input);
 onlyKeys(s,['hitPointsCurrent','temporaryHitPoints','spentHitDice','heroicInspiration','manualDeathMarks'],'Estado del Monje');
 integer(s.hitPointsCurrent,0,sheet.maximumHitPoints,'PG actuales');integer(s.temporaryHitPoints,0,9999,'PG temporales');integer(s.spentHitDice,0,input.level,'Dados de golpe gastados');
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
 validateMonkState(input,state);const sheet=calculateMonk(input);
 if(!Array.isArray(rolls)||rolls.length>input.level-state.spentHitDice)throw new RangeError('No hay suficientes dados de golpe');
 const healing=rolls.reduce((sum,roll)=>sum+Math.max(1,integer(roll,1,8,'Dado de golpe d8')+sheet.abilityModifiers.constitution),0);
 return {...state,spentHitDice:state.spentHitDice+rolls.length,hitPointsCurrent:Math.min(sheet.maximumHitPoints,state.hitPointsCurrent+healing)};
}
export function longRestMonk(input:GuidedMonkInput,state:MonkState):MonkState{
 validateMonkState(input,state);const {manualDeathMarks,...rest}=state;void manualDeathMarks;
 return {...rest,hitPointsCurrent:calculateMonk(input).maximumHitPoints,temporaryHitPoints:0,spentHitDice:0,heroicInspiration:input.species==='human'||state.heroicInspiration};
}
export function monkTraits(input:GuidedMonkInput,sheet:CalculatedMonk):TraitCollection{
 const trait=(id:string,title:string,summary:string,details:readonly string[],automation:CharacterTrait['automation']='manual',group:CharacterTrait['group']='class',source='Monje'):CharacterTrait=>({id,title,summary,details,automation,group,source,...(group==='class'?{level:1}:{})});
 const traits:CharacterTrait[]=[trait('monk:martial_arts','Artes marciales','Golpe sin armas adicional y ataques con armas de Monje usando el dado marcial.',['Dado de Artes marciales: d6. Armas: sencillas cuerpo a cuerpo y marciales cuerpo a cuerpo ligeras.','Sin armadura, escudo ni armas incompatibles, puedes usar Destreza en lugar de Fuerza en ataque, daño y CD de agarre/empujón. Puedes hacer un golpe sin armas con tu acción adicional.','La hoja calcula ataque y daño; tú decides la acción y el impacto.'],'partial'),trait('monk:unarmored_defense','Defensa sin armadura','CA de base 10 + Destreza + Sabiduría sin armadura ni escudo.',['Se recalcula al modificar atributos o equipo. No se acumulan fórmulas base de CA.'],'calculated'),trait('monk:training','Competencias','Armas sencillas y marciales ligeras; salvaciones de Fuerza y Destreza.',['No tienes entrenamiento con armaduras ni escudos.',...Array.from(sheet.origin.tools).map(t=>TOOL_NAMES[t])],'calculated')];
 const species=input.species,source=SPECIES_NAMES[species];
 if(species==='human')traits.push(trait('species:human','Versatilidad humana','Habilidad y dote de origen adicionales; inspiración al terminar descanso largo.',[sheet.origin.humanFeat??'Dote elegida'],'partial','species',source));
 if(species==='dwarf')traits.push(trait('species:dwarf','Resistencia enana','PG máximos +1 por nivel y resistencia al veneno.',['Visión en la oscuridad 120 pies; ventaja situacional para evitar o terminar Envenenado; Sentido de la piedra a resolver en mesa.'],'partial','species',source));
 if(species==='elf')traits.push(trait('species:elf','Linaje y sentidos élficos','Sentidos agudos, magia del linaje y velocidad de 35 pies en elfo de los bosques.',['Ascendencia feérica y trance se gestionan manualmente; consulta los conjuros concedidos.'],'partial','species',source));
 if(species==='halfling')traits.push(trait('species:halfling','Suerte y agilidad de mediano','Tamaño pequeño, velocidad 30 pies.',['Puedes repetir un 1 en una prueba de d20, usando la nueva tirada. Valentía y ocultación situacional se resuelven en mesa.'],'partial','species',source));
 traits.push(trait('origin:background','Trasfondo: '+BACKGROUNDS[input.background].name,'Dote de origen y competencias del trasfondo.',[BACKGROUNDS[input.background].feat==='alert'?'Alerta: añade competencia a iniciativa; intercambio de iniciativa manual.':BACKGROUNDS[input.background].feat==='savage_attacker'?'Ataque salvaje: repite los dados de daño de arma cuando corresponda; elección manual.':'Iniciado en la Magia: conjuros concedidos en Hechizos; uso gratuito manual.'],'partial','feats','Trasfondo'));
 if(species==='human')traits.push(trait('origin:human',sheet.origin.humanFeat??'Dote adicional humana','Dote seleccionada al crear el personaje.',['Alerta añade competencia a iniciativa; Competente añade las competencias elegidas; magia y efectos situacionales se consultan y gestionan manualmente.'],'partial','feats','Humano'));
 return {traits,pendingAutomation:['Nivel 1 no concede puntos de concentración ni subclase.','Las capacidades que dependen de objetivos o del turno se resuelven en mesa.']};
}
