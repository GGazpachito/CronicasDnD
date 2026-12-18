import {describe,it,expect} from 'vitest';
import {calculateBard,defaultBardInput,initialBardState,makeBardSnapshot,validateBardSnapshot,validateBardState,bardTraits,bardAttackProfiles,bardTrueStrikeAbility,bardWeaponAttackMode,rollBardicInspiration,adjustBardResource,adjustBardHealth,reconcileBardEditedState,shortRestBard,longRestBard,type GuidedBardInput} from '../src/bard';
import {bardStartingInventory} from '../src/bard-inventory';
import {BARD_CANTRIP_IDS,BARD_LEVEL_ONE_IDS} from '../src/bard-spells';
import {SHARED_CLASS_SPELL_LISTS,SHARED_SPELL_RULES,sharedSpellRule} from '../src/shared-spell-catalog';
import {spellDiceForCharacter} from '../src/wizard-spell-details';
import {getCharacterCardDetails} from '../src/character-card';
import {readSnapshot,storedCharacterClass,validateStoredSnapshot} from '../../../apps/web/src/lib/characters-api';
import {calculateCleric,defaultClericInput,initialClericState,makeClericSnapshot} from '../src/cleric';
import {projectWeaponAbility} from '../src/spell-attack-effects';
import {INVENTORY_PRICES_CP} from '../src/inventory';

const base:GuidedBardInput={...defaultBardInput(),name:'Bardo de prueba'};
describe('Paso 190 · Bardo nivel 1',()=>{
 it('PG, CA, competencia, salvaciones, Carisma y recursos',()=>{
  const sheet=calculateBard(base);expect(sheet).toMatchObject({level:1,maximumHitPoints:9,armorClass:13,proficiencyBonus:2,spellAttackBonus:5,spellSaveDC:13,slotMaximum:2,cantripMaximum:2,preparedMaximum:4,bardicInspirationMaximum:3,bardicInspirationDie:6,hitDice:{total:1,die:8}});
  expect(sheet.trainedSaves).toEqual(new Set(['dexterity','charisma']));expect(sheet.savingThrowBonuses).toMatchObject({strength:-1,dexterity:4,charisma:5});expect(sheet.trainedSkills).toEqual(new Set(['insight','religion','acrobatics','performance','persuasion','perception']));
  expect(sheet.origin.tools).toEqual(new Set(['calligraphers_supplies','lute','flute','drum']));
  expect(initialBardState(base)).toEqual({hitPointsCurrent:9,temporaryHitPoints:0,heroicInspiration:true,spellSlotsRemaining:2,bardicInspirationRemaining:3});
 });
 it('equipo A: 19 po, dos dagas, cuero, instrumento elegido y equipo de artista',()=>{
  const start=bardStartingInventory(base);expect(start).toMatchObject({classGold:19,backgroundGold:8,totalGold:27});
  expect(start.items).toEqual(expect.arrayContaining([expect.objectContaining({id:'dagger',quantity:2}),expect.objectContaining({id:'leather',quantity:1}),expect.objectContaining({id:'lute',quantity:1}),expect.objectContaining({id:'entertainers_pack',quantity:1})]));
  expect(INVENTORY_PRICES_CP.entertainers_pack).toBe(4000);expect(calculateBard(base).inventory.equipped).toEqual({armor:'leather',shield:false,weapons:['dagger']});expect(bardStartingInventory({...base,startingInstrument:'viol'}).items.some(i=>i.id==='viol')).toBe(true);
 });
 it('equipo B y procedencia agregada en trasfondo criminal',()=>{
  const gold=bardStartingInventory({...base,equipmentChoice:'gold',backgroundEquipment:{startingPackage:'b'}});expect(gold).toMatchObject({totalGold:140,items:[]});
  const criminal={...base,background:'criminal' as const,plusTwoAbility:'dexterity' as const,plusOneAbility:'constitution' as const,backgroundMagicInitiate:undefined};
  expect(bardStartingInventory(criminal).items.find(x=>x.id==='dagger')).toMatchObject({quantity:4,sources:[{from:'class',quantity:2},{from:'background',quantity:2}]});
 });
 it.each([[],['performance','persuasion'],['performance','performance','persuasion'],['performance','persuasion','not_skill']].map(skills=>({skills})))('rechaza selección de habilidades inválida $skills',({skills})=>{expect(()=>calculateBard({...base,bardSkills:skills as unknown as GuidedBardInput['bardSkills']})).toThrow();});
 it('rechaza instrumentos repetidos, insuficientes o no musicales',()=>{
  for(const selection of [['lute','lute','drum'],['lute','flute'],['lute','flute','thieves_tools']])expect(()=>calculateBard({...base,bardInstruments:selection as GuidedBardInput['bardInstruments']})).toThrow();
  expect(()=>bardStartingInventory({...base,startingInstrument:undefined})).toThrow();expect(()=>bardStartingInventory({...base,startingInstrument:'shield' as never})).toThrow();
 });
 it('habilidades de todas las listas; competencias repetidas con origen no se suman',()=>{
  const sheet=calculateBard({...base,bardSkills:['religion','stealth','arcana']});expect(sheet.skillBonuses.religion).toBe(sheet.abilityModifiers.intelligence+2);expect(sheet.advisories.some(a=>a.explanation.includes('repetida'))).toBe(true);
 });
 it('Inspiración mínima 1 y máximo recalculado sin borrar lo gastado',()=>{
  const low={...base,assignedAbilities:{strength:15,dexterity:14,constitution:13,intelligence:12,wisdom:10,charisma:8},plusTwoAbility:'intelligence' as const,plusOneAbility:'wisdom' as const};
  expect(calculateBard(low).bardicInspirationMaximum).toBe(1);
  const spent=adjustBardResource(base,initialBardState(base),-1,'bardicInspirationRemaining'),edited={...base,plusTwoAbility:'intelligence' as const,plusOneAbility:'charisma' as const};
  expect(reconcileBardEditedState(base,edited,spent).bardicInspirationRemaining).toBe(2); // CAR 16 sigue +3
  const lower={...base,plusTwoAbility:'intelligence' as const,plusOneAbility:'wisdom' as const};
  expect(reconcileBardEditedState(base,lower,spent).bardicInspirationRemaining).toBe(1);
 });
 it('marcar y desmarcar inspiración y espacios sin duplicar la inspiración heroica',()=>{
  const initial=initialBardState(base);let s=adjustBardResource(base,initial,-1,'bardicInspirationRemaining');
  expect(s).toMatchObject({bardicInspirationRemaining:2,spellSlotsRemaining:2,heroicInspiration:true});
  s=adjustBardResource(base,s,-1);expect(s).toMatchObject({bardicInspirationRemaining:2,spellSlotsRemaining:1});
  expect(adjustBardResource(base,s,1,'bardicInspirationRemaining').bardicInspirationRemaining).toBe(3);
  expect(()=>adjustBardResource(base,initial,1,'bardicInspirationRemaining')).toThrow();expect(()=>adjustBardResource(base,{...initial,bardicInspirationRemaining:0},-1,'bardicInspirationRemaining')).toThrow();
 });
 it('dado de inspiración separado de la entrega; resultados límites',()=>{
  const s=calculateBard(base);expect(rollBardicInspiration(s,()=>1)).toBe(1);expect(rollBardicInspiration(s,()=>6)).toBe(6);expect(()=>rollBardicInspiration(s,()=>7)).toThrow();
 });
 it('corto no recupera usos o espacios; largo recupera ambos, PG e inspiración y reduce agotamiento',()=>{
  const spent={...initialBardState(base),hitPointsCurrent:3,temporaryHitPoints:4,heroicInspiration:false,bardicInspirationRemaining:0,spellSlotsRemaining:0,exhaustion:2};
  expect(shortRestBard(base,spent)).toEqual(spent);const result=longRestBard(base,spent);expect(result.input).toEqual(base);expect(result.state).toMatchObject({hitPointsCurrent:9,temporaryHitPoints:0,heroicInspiration:true,bardicInspirationRemaining:3,spellSlotsRemaining:2,exhaustion:1});expect(()=>longRestBard(base,{...spent,hitPointsCurrent:0})).toThrow();expect(()=>shortRestBard(base,{...spent,exhaustion:6})).toThrow();
 });
 it('PG temporales, daños, muerte y recuperación',()=>{
  const temp=adjustBardHealth(base,initialBardState(base),3,true);const hit=adjustBardHealth(base,temp,-5);expect(hit).toMatchObject({hitPointsCurrent:7,temporaryHitPoints:0});expect(adjustBardHealth(base,hit,500).hitPointsCurrent).toBe(9);expect(adjustBardHealth(base,hit,-50).hitPointsCurrent).toBe(0);
 });
 it('armaduras lig/med/pesada, escudo y característica efectiva de ataques',()=>{
  const medium=calculateBard({...base,inventoryActions:[{type:'add',itemId:'chain_shirt',quantity:1},{type:'equip_armor',armor:'chain_shirt'}]});
  expect(medium).toMatchObject({armorClass:15,spellcastingBlocked:true,untrainedArmor:true});expect(medium.saveModes.dexterity).toBe('disadvantage');expect(medium.saveModes.charisma).toBe('normal');expect(bardWeaponAttackMode(medium,'dagger','charisma')).toBe('normal');
  const shield=calculateBard({...base,inventoryActions:[{type:'add',itemId:'shield',quantity:1},{type:'equip_shield',equipped:true}]});
  expect(shield).toMatchObject({armorClass:13,spellcastingBlocked:false});expect(shield.advisories.some(a=>a.id==='bard:shield')).toBe(true);
  expect(bardWeaponAttackMode(shield,'greatsword','strength')).toBe('disadvantage');expect(bardWeaponAttackMode(shield,'greatsword','strength','advantage')).toBe('normal');
 });
 it('dagas competentes, armas marciales sin competencia y golpe sin armas; Golpe verdadero',()=>{
  const input={...base,cantripIds:['true_strike','vicious_mockery'],inventoryActions:[{type:'add',itemId:'longsword',quantity:1},{type:'equip_weapon',weaponId:'longsword',equipped:true}] as const};
  const sheet=calculateBard(input),profiles=bardAttackProfiles(sheet);
  expect(profiles.find(p=>p.weaponId==='dagger')).toMatchObject({ability:'dexterity',trained:true,attackBonus:4,damageBonus:2});expect(profiles.find(p=>p.weaponId==='longsword')).toMatchObject({trained:false,attackBonus:-1});expect(profiles.find(p=>p.weaponId==='unarmed')).toMatchObject({trained:true,attackBonus:1});
  expect(bardTrueStrikeAbility(input,sheet)).toBe('charisma');expect(bardTrueStrikeAbility(base,calculateBard(base))).toBeUndefined();expect(bardTrueStrikeAbility(input,{...sheet,spellcastingBlocked:true})).toBeUndefined();
 });
 it('sustituye el modificador conservando bonificaciones mágicas y dados',()=>{
  const base={abilityModifier:2,attackBonus:5,damageBonus:3,damageDice:{count:1,sides:4}};
  expect(projectWeaponAbility(base,3)).toEqual({abilityModifier:3,attackBonus:6,damageBonus:4,damageDice:{count:1,sides:4}});
  expect(projectWeaponAbility(base,-1)).toMatchObject({abilityModifier:-1,attackBonus:2,damageBonus:0});expect(base.attackBonus).toBe(5);
 });
 it('Golpe verdadero de origen usa INT si no se conoce de clase',()=>{
  const input={...base,humanFeat:'magic_initiate' as const,humanFeatDetails:{magicInitiate:{list:'wizard' as const,spellcastingAbility:'intelligence' as const,cantrips:['true_strike','light'],level1Spell:'magic_missile'}}};
  expect(bardTrueStrikeAbility(input,calculateBard(input))).toBe('intelligence');
  const both={...input,cantripIds:['true_strike','vicious_mockery']};expect(bardTrueStrikeAbility(both,calculateBard(both))).toBe('charisma');
 });
 it('lista completa de nivel 1: diez trucos, 23 conjuros, fichas únicas',()=>{
  expect(BARD_CANTRIP_IDS).toHaveLength(10);expect(BARD_LEVEL_ONE_IDS).toHaveLength(23);const ids=[...BARD_CANTRIP_IDS,...BARD_LEVEL_ONE_IDS];
  expect(SHARED_CLASS_SPELL_LISTS.find(x=>x.id==='bard')?.spellIds).toEqual(ids);expect(new Set(ids).size).toBe(33);
  for(const id of ids){expect(SHARED_SPELL_RULES.filter(s=>s.id===id)).toHaveLength(1);expect(sharedSpellRule(id)?.level).toBe(BARD_CANTRIP_IDS.includes(id)?0:1);}
  const mock=sharedSpellRule('vicious_mockery')!,whispers=sharedSpellRule('dissonant_whispers')!;expect(mock).toMatchObject({school:'enchantment',attack:false,cantripScales:true,rolls:[{label:'Daño psíquico',formula:'1d6'}]});expect(spellDiceForCharacter(mock.rolls[0].formula,true,17)).toBe('4d6');expect(whispers.rolls[0].formula).toBe('3d6');expect(whispers.attack).toBe(false);
 });
 it('flexibilidad orientativa, pero no concede hechizos ajenos u otros niveles',()=>{
  expect(calculateBard({...base,preparedIds:[]}).advisories.some(a=>a.id==='bard:prepared')).toBe(true);
  expect(()=>calculateBard({...base,preparedIds:['fireball']})).toThrow();expect(()=>calculateBard({...base,cantripIds:['sacred_flame']})).toThrow();
 });
 it('guardado JSON esquema 12, rutas API y metadatos; Clérigo 11 compatible',async()=>{
  const state={...initialBardState(base),bardicInspirationRemaining:1,spellSlotsRemaining:1,exhaustion:3};
  const snapshot=makeBardSnapshot(base,state),json=JSON.parse(JSON.stringify(snapshot));expect(validateBardSnapshot(json)).toEqual(snapshot);expect(validateStoredSnapshot(json)).toEqual(snapshot);expect(storedCharacterClass(snapshot)).toBe('bard');expect(getCharacterCardDetails(snapshot)).toMatchObject({species:'Humano',subclass:null});
  expect(await readSnapshot(new Request('http://localhost/api/characters',{method:'POST',body:JSON.stringify({snapshot:json})}))).toEqual(snapshot);
  const c={...defaultClericInput(),name:'Clérigo'};expect(calculateCleric(c).level).toBe(1);const saved=makeClericSnapshot(c,initialClericState(c));expect(validateStoredSnapshot(saved)).toEqual(saved);expect(storedCharacterClass(saved)).toBe('cleric');
 });
 it('rechaza recursos alterados, nivel 2 y campos inesperados',()=>{
  const state=initialBardState(base);expect(()=>validateBardState(base,{...state,bardicInspirationRemaining:4})).toThrow();expect(()=>validateBardState(base,{...state,exhaustion:7})).toThrow();expect(()=>validateBardSnapshot({...makeBardSnapshot(base,state),input:{...base,subclass:'lore'}})).toThrow();expect(()=>calculateBard({...base,level:2 as never})).toThrow();
 });
 it('rasgos de nivel 1: inspiración, competencias y magia sin subclase prematura',()=>{
  const traits=bardTraits(base,calculateBard(base)).traits;expect(traits.find(t=>t.id==='bard:inspiration')?.summary).toContain('3 usos');expect(traits.find(t=>t.id==='bard:spellcasting')?.summary).toContain('Carisma');expect(traits.some(t=>t.group==='subclass')).toBe(false);
 });
});
