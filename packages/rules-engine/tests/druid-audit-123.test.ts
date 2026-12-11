import {describe,it,expect} from 'vitest';
import {activateDruidWildShape,advanceDruidToLevelTwo,calculateDruid,clearDruidWildShapeEquipment,dismissDruidWildShape,druidCantripDamageBonus,druidCantripImprovedRange,druidNaturalDefenses,druidWildShapeDurationHours,DRUID_DEFAULT_CANTRIPS,DRUID_DEFAULT_FORMS,DRUID_DEFAULT_PREPARED,initialDruidState,longRestDruid,makeDruidSnapshot,setDruidWildShapeEquipment,validateDruidSnapshot,type GuidedDruidInput} from '../src/druid';
import {projectDruidActiveForm} from '../src/druid-active-form';
import {sharedSpellRule,DRUID_SPELL_RULES,DRUID_SPELLS_PENDING,SHARED_SPELL_RULES} from '../src/shared-spell-catalog';
import {wizardSpellRule,spellRangeFeetForCharacter,spellDiceForCharacter} from '../src/wizard-spell-details';
import {WARLOCK_LEVEL_ONE_CANTRIPS} from '../src/warlock-spells';
import {DRUID_LANDS,circleLandSpellIds} from '../src/druid-circle-land';
import type {InventoryAction} from '../src/inventory';

const base:GuidedDruidInput={classId:'druid',level:1,name:'Sauce Errante',background:'acolyte',species:'dwarf',assignedAbilities:{strength:8,dexterity:14,constitution:13,intelligence:12,wisdom:15,charisma:10},increaseMode:'two_plus_one',plusTwoAbility:'wisdom',plusOneAbility:'intelligence',druidSkills:['nature','perception'],primalOrder:'magician',cantripIds:[...DRUID_DEFAULT_CANTRIPS,'guidance'],preparedIds:DRUID_DEFAULT_PREPARED};
const two=advanceDruidToLevelTwo(base,initialDruidState(base),{knownForms:DRUID_DEFAULT_FORMS,preparedIds:[...base.preparedIds,'cure_wounds']});
const equipped:readonly InventoryAction[]=[
 {type:'magic_grant',itemId:'armor_enhancement',armorId:'leather',enhancement:2,instanceId:'ward-1'},
 {type:'magic_wear',instanceId:'ward-1',worn:true},
 {type:'magic_grant',itemId:'shield_enhancement',enhancement:1,instanceId:'ward-2'},
 {type:'magic_wear',instanceId:'ward-2',worn:true},
 {type:'magic_grant',itemId:'cloak_protection',instanceId:'ward-3'},
 {type:'magic_wear',instanceId:'ward-3',worn:true},
 {type:'magic_attune',instanceId:'ward-3',attuned:true},
];

describe('Paso 123 · Cierre de auditoría del Druida',()=>{
 it('ofrece elección de PG temporales sin sumarlos, y el fin de forma no los elimina',()=>{
  const previous={...two.state,temporaryHitPoints:7};
  expect(activateDruidWildShape(two.input,previous,'wolf','keep').temporaryHitPoints).toBe(7);
  expect(activateDruidWildShape(two.input,previous,'wolf').temporaryHitPoints).toBe(7);
  const active=activateDruidWildShape(two.input,previous,'wolf','replace');
  expect(active.temporaryHitPoints).toBe(2);
  expect(active.hitPointsCurrent).toBe(previous.hitPointsCurrent);
  expect(active.wildShape.remaining).toBe(previous.wildShape.remaining-1);
  expect(dismissDruidWildShape(active).temporaryHitPoints).toBe(2);
  expect(projectDruidActiveForm(two.input,{...active,temporaryHitPoints:0})?.sheet.id).toBe('active:wolf');
  expect(longRestDruid(two.input,active).temporaryHitPoints).toBe(0);
  expect(previous.temporaryHitPoints).toBe(7);
 });
 it('muestra la duración sin modificar estado ni inventar un reloj',()=>{
  expect(Array.from({length:20},(_,i)=>druidWildShapeDurationHours(i+1))).toEqual([0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10]);
  expect(()=>druidWildShapeDurationHours(21)).toThrow();
 });
 it('compara el valor propio con el del animal, sin una tercera bonificación híbrida',()=>{
  const natural=calculateDruid(two.input),active=activateDruidWildShape(two.input,two.state,'wolf');
  const form=projectDruidActiveForm(two.input,active)!;
  expect(natural.skillBonuses.perception).toBe(5);
  expect(form.skillBonuses.perception).toBe(5);
  expect(form.passivePerception).toBe(15);
  expect(form.skillBonuses.stealth).toBe(4);
  expect(form.skillBonuses.nature).toBe(natural.skillBonuses.nature);
  expect(form.savingThrows.wisdom).toBe(natural.savingThrowBonuses.wisdom);
  expect(form.sheet.abilities.strength).toBe(14);
  expect(form.sheet.abilities.wisdom).toBe(natural.abilityScores.wisdom);
 });
 it('reutiliza armadura, escudo y capa mágicos existentes sin duplicar ni heredar accesorios',()=>{
  const input={...two.input,inventoryActions:equipped};
  const natural=calculateDruid(input),original=calculateDruid(two.input);
  expect(natural.armorClass).toBe(19);
  expect(natural.savingThrowBonuses.wisdom).toBe(original.savingThrowBonuses.wisdom+1);
  const active=activateDruidWildShape(input,initialDruidState(input),'wolf');
  const merged=projectDruidActiveForm(input,active)!;
  expect(merged.equipment.armorClass).toBe(12);
  expect(merged.savingThrows.wisdom).toBe(original.savingThrowBonuses.wisdom);
  const worn=setDruidWildShapeEquipment(input,active,{armor:'worn',shield:'worn'});
  expect(worn.wildShape.equipment).toMatchObject({armorInstanceId:'ward-1',shieldInstanceId:'ward-2'});
  expect(projectDruidActiveForm(input,worn)?.equipment.armorClass).toBe(18);
  expect(projectDruidActiveForm(input,worn)?.savingThrows.wisdom).toBe(original.savingThrowBonuses.wisdom);
  const snapshot=makeDruidSnapshot(input,worn);
  expect(validateDruidSnapshot(JSON.parse(JSON.stringify(snapshot))).druidState).toEqual(worn);
  expect(calculateDruid(input).inventory).toEqual(natural.inventory);
  expect(projectDruidActiveForm(input,clearDruidWildShapeEquipment(worn))?.equipment.armorClass).toBe(12);
  const legacy={...worn,wildShape:{...worn.wildShape,equipment:{armorId:'leather' as const,armor:'worn' as const,shield:'worn' as const}}};
  expect(projectDruidActiveForm(input,legacy)?.equipment.armorClass).toBe(12);
  expect(validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(input,legacy)))).druidState).toEqual(legacy);
 });
 it('distingue resistencia de inmunidad en la ficha natural y no acumula defensas',()=>{
  const actions:InventoryAction[]=[{type:'magic_grant',itemId:'ring_resistance',damageType:'fire',instanceId:'ward-1'},{type:'magic_wear',instanceId:'ward-1',worn:true},{type:'magic_grant',itemId:'periapt_proof_poison',instanceId:'ward-2'},{type:'magic_wear',instanceId:'ward-2',worn:true},{type:'magic_attune',instanceId:'ward-2',attuned:true}];
  const input={...two.input,inventoryActions:actions};
  const sheet=calculateDruid(input),defenses=druidNaturalDefenses(input,initialDruidState(input),sheet.inventory);
  expect(defenses.damageResistances).toContain('Fuego');
  expect(defenses.damageResistances).not.toContain('Veneno');
  expect(defenses.damageImmunities).toEqual(['Veneno']);
  expect(defenses.conditionImmunities).toEqual([]);
 });
 it('corrige los trucos en el catálogo maestro y preserva la identidad compartida',()=>{
  const poison=sharedSpellRule('poison_spray')!;
  expect(poison).toBe(wizardSpellRule('poison_spray'));
  expect(poison).toBe(WARLOCK_LEVEL_ONE_CANTRIPS.find(rule=>rule.id==='poison_spray'));
  expect(poison.attack).toBe(true);
  expect(poison.rolls[0]?.formula).toBe('1d12');
  expect(spellDiceForCharacter('1d12',true,17)).toBe('4d12');
  expect(sharedSpellRule('resistance')?.rolls[0]).toMatchObject({label:'Reducción de daño',formula:'1d4'});
  const spare=sharedSpellRule('spare_the_dying')!;
  expect([1,5,11,17].map(level=>spellRangeFeetForCharacter(spare,level))).toEqual([15,30,60,120]);
 });
 it('Furia elemental no añade daño a trucos sin tirada de daño y suma alcance tras escalar',()=>{
  const input:GuidedDruidInput={...two.input,level:15,elementalFury:'potent_spellcasting',cantripIds:['resistance','poison_spray','spare_the_dying']};
  expect(druidCantripDamageBonus(input,'resistance',4)).toBe(0);
  expect(druidCantripDamageBonus(input,'poison_spray',4)).toBe(4);
  expect(druidCantripImprovedRange(input,'spare_the_dying')).toBe(360);
  expect(druidCantripImprovedRange({...input,level:17},'spare_the_dying')).toBe(420);
 });
 it('conserva cobertura y unicidad de conjuros de clase y terrenos',()=>{
  expect(DRUID_SPELLS_PENDING).toEqual([]);
  expect(DRUID_SPELL_RULES).toHaveLength(124);
  const ids=new Set([...DRUID_SPELL_RULES.map(rule=>rule.id),...DRUID_LANDS.flatMap(land=>circleLandSpellIds(land,9))]);
  expect(ids.size).toBe(137);
  for(const id of ids){expect(SHARED_SPELL_RULES.filter(rule=>rule.id===id)).toHaveLength(1);expect(sharedSpellRule(id)).toBeDefined();}
 });
});
