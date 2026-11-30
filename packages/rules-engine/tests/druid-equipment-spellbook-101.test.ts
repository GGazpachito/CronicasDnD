import {describe,it,expect} from 'vitest';
import {DRUID_EQUIPMENT_OPTIONS,druidInventory,druidStartingInventory} from '../src/druid-inventory';
import {applyInventoryAction,type InventoryAction} from '../src/inventory';
import {calculateDruid,initialDruidState,makeDruidSnapshot,validateDruidSnapshot,advanceDruidToLevelTwo,lowerDruidToLevelOne,DRUID_DEFAULT_FORMS,type GuidedDruidInput} from '../src/druid';
import {DRUID_SPELL_IDS,DRUID_SPELL_RULES,SHARED_CLASS_SPELL_LISTS,SHARED_SPELL_RULES,SHARED_SPELL_BY_ID,sharedSpellRule} from '../src/shared-spell-catalog';

const legacy:GuidedDruidInput={classId:'druid',level:1,name:'Piedra Vieja',background:'acolyte',species:'dwarf',
 assignedAbilities:{strength:8,dexterity:14,constitution:13,intelligence:12,wisdom:15,charisma:10},
 increaseMode:'two_plus_one',plusTwoAbility:'wisdom',plusOneAbility:'intelligence',
 druidSkills:['nature','perception'],primalOrder:'magician',
 cantripIds:['druidcraft','produce_flame','guidance'],preparedIds:['charm_person','detect_magic','jump','thunderwave']};

describe('Paso 101 · equipo idéntico y libro maestro de conjuros',()=>{
 it('los guardados antiguos de Druida conservan CA y reciben inventario inicial al cargarse',()=>{
  const sheet=calculateDruid(legacy);
  expect(sheet.armorClass).toBe(15);
  expect(sheet.inventory.equipped.armor).toBe('leather');
  expect(sheet.inventory.equipped.shield).toBe(true);
  expect(sheet.inventory.equipped.weapons).toContain('sickle');
  expect(sheet.inventory.coinsCopper).toBe(1700); // 9 po Druida + 8 po Acólito
  for(const id of ['leather','shield','sickle','quarterstaff','explorers_pack','herbalism_kit'])expect(sheet.inventory.items.some(item=>item.id===id)).toBe(true);
  expect(validateDruidSnapshot(makeDruidSnapshot(legacy,initialDruidState(legacy))).input.inventoryActions).toBeUndefined();
 });
 it('la opción B, el trasfondo y sus monedas usan exactamente el inventario transaccional común',()=>{
  expect(DRUID_EQUIPMENT_OPTIONS.gold.gold).toBe(50);
  const gold={...legacy,equipmentChoice:'gold' as const,backgroundEquipment:{startingPackage:'b' as const}};
  expect(druidStartingInventory(gold).totalGold).toBe(100);
  expect(druidInventory(gold).items).toHaveLength(0);
  expect(calculateDruid(gold).armorClass).toBe(12);
  const buying:InventoryAction={type:'buy',itemId:'leather',quantity:1};
  const purchased=calculateDruid({...gold,inventoryActions:[buying,{type:'equip_armor',armor:'leather'}]});
  expect(purchased.armorClass).toBe(13);
  expect(purchased.inventory.coinsCopper).toBe(9000);
  expect(()=>applyInventoryAction(purchased.inventory,{type:'sell',itemId:'shield',quantity:1})).toThrow(/suficientes/);
 });
 it('equipo y CA permanecen coherentes tras equipar, deshacer y guardar',()=>{
  const changed:GuidedDruidInput={...legacy,inventoryActions:[{type:'equip_shield',equipped:false},{type:'equip_armor',armor:null}]};
  expect(calculateDruid(changed).armorClass).toBe(12);
  expect(calculateDruid({...changed,inventoryActions:changed.inventoryActions?.slice(0,1)}).armorClass).toBe(13);
  const snapshot=makeDruidSnapshot(changed,initialDruidState(changed));
  const decoded=validateDruidSnapshot(JSON.parse(JSON.stringify(snapshot)));
  expect(decoded.input.inventoryActions).toHaveLength(2);
  expect(calculateDruid(decoded.input).inventory.equipped.shield).toBe(false);
  const advanced=advanceDruidToLevelTwo(changed,initialDruidState(changed),{
   knownForms:DRUID_DEFAULT_FORMS,preparedIds:[...changed.preparedIds,DRUID_SPELL_RULES.find(rule=>rule.level===1&&!changed.preparedIds.includes(rule.id))!.id]
  });
  expect(advanced.input.inventoryActions).toHaveLength(2);
  expect(lowerDruidToLevelOne(advanced.input,advanced.state).input.inventoryActions).toHaveLength(2);
 });
 it('cada ficha de las clases y del libro apunta al mismo registro maestro',()=>{
  const ids=SHARED_SPELL_RULES.map(rule=>rule.id);
  expect(SHARED_SPELL_BY_ID.size).toBe(ids.length);
  expect(new Set(ids).size).toBe(ids.length);
  for(const list of SHARED_CLASS_SPELL_LISTS){
   for(const id of list.spellIds){expect(sharedSpellRule(id)).toBe(SHARED_SPELL_RULES.find(rule=>rule.id===id));}
  }
  expect(DRUID_SPELL_IDS).toContain('druidcraft');
  expect(sharedSpellRule('druidcraft')).toBe(SHARED_SPELL_RULES.find(rule=>rule.id==='druidcraft'));
  expect(sharedSpellRule('no_existe')).toBeUndefined();
 });
});
