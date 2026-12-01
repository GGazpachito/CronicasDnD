import {describe,it,expect} from 'vitest';
import {DRUID_LANDS,CIRCLE_LAND_SPELLS,circleLandSpellIds} from '../src/druid-circle-land';
import {DRUID_SECOND_LEVEL_NEW_RULES} from '../src/druid-second-level';
import {DRUID_SPELL_RULES,SHARED_SPELL_RULES,SHARED_CLASS_SPELL_LISTS,sharedSpellRule} from '../src/shared-spell-catalog';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,calculateDruid,DRUID_DEFAULT_FORMS,initialDruidState,longRestDruid,lowerDruidToLevelTwo,makeDruidSnapshot,validateDruidSnapshot,type GuidedDruidInput} from '../src/druid';
import {basicEquippedWeaponProfiles} from '../src/basic-weapon-profile';

const base:GuidedDruidInput={classId:'druid',level:1,name:'Roble de Tierra',background:'acolyte',species:'dwarf',
 assignedAbilities:{strength:8,dexterity:14,constitution:13,intelligence:12,wisdom:15,charisma:10},
 increaseMode:'two_plus_one',plusTwoAbility:'wisdom',plusOneAbility:'intelligence',
 druidSkills:['nature','perception'],primalOrder:'magician',
 cantripIds:['druidcraft','produce_flame','guidance'],preparedIds:['charm_person','detect_magic','jump','thunderwave']};
const fifth=DRUID_SPELL_RULES.find(rule=>rule.level===1&&!base.preparedIds.includes(rule.id)&&rule.id!=='speak_with_animals')!.id;
const atTwo=advanceDruidToLevelTwo(base,initialDruidState(base),{knownForms:DRUID_DEFAULT_FORMS,preparedIds:[...base.preparedIds,fifth],level2HitDieRoll:6});
const sixth=DRUID_SPELL_RULES.find(rule=>rule.level===2)!.id;

describe('Paso 103 · Druida 3 y Círculo de la Tierra (SRD 5.2.1)',()=>{
 it('habilita los 21 conjuros SRD de nivel 2 sin duplicar registros previos',()=>{
  expect(DRUID_SECOND_LEVEL_NEW_RULES).toHaveLength(12);
  expect(DRUID_SPELL_RULES.filter(rule=>rule.level===2)).toHaveLength(21);
  expect(new Set(SHARED_SPELL_RULES.map(rule=>rule.id)).size).toBe(SHARED_SPELL_RULES.length);
  for(const rule of DRUID_SECOND_LEVEL_NEW_RULES)expect(sharedSpellRule(rule.id)).toBe(rule);
  for(const land of DRUID_LANDS){
   expect(circleLandSpellIds(land)).toHaveLength(3);
   expect(SHARED_CLASS_SPELL_LISTS.find(list=>list.id===`land_${land}`)?.spellIds).toEqual(circleLandSpellIds(land,5));
   for(const id of circleLandSpellIds(land))expect(sharedSpellRule(id)).toBeDefined();
  }
 });
 it('sube a nivel 3 con 4+2 ranuras, seis preparados, 2d8 acumulados y mismo daño previo',()=>{
  const damaged={...atTwo.state,hitPointsCurrent:atTwo.state.hitPointsCurrent-4,spellSlotsSpent:[true,false,true]};
  const advanced=advanceDruidToLevelThree(atTwo.input,damaged,{circleLand:'temperate',preparedIds:[...atTwo.input.preparedIds,sixth],level3HitDieRoll:7});
  const sheet=calculateDruid(advanced.input);
  expect(sheet.level).toBe(3);
  expect(sheet.slotCount).toBe(6);
  expect(sheet.preparedCount).toBe(6);
  expect(sheet.maximumHitPoints).toBe(calculateDruid(atTwo.input).maximumHitPoints+7+1+1);
  expect(advanced.state.spellSlotsSpent).toEqual([true,false,true,false,false,false]);
  expect(sheet.maximumHitPoints-advanced.state.hitPointsCurrent).toBe(4);
  expect(advanced.state.wildShape).toEqual(damaged.wildShape);
  expect(sheet.features).toContain('Auxilio de la Tierra');
  expect(advanced.input.circleLand).toBe('temperate');
  const saved=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(advanced.input,advanced.state))));
  expect(saved.input.circleLand).toBe('temperate');
  expect(saved.input.previousLevel2PreparedIds).toEqual(atTwo.input.preparedIds);
  expect(longRestDruid(saved.input,saved.druidState).spellSlotsSpent).toEqual(Array(6).fill(false));
 });
 it('baja de 3 a 2 restaurando las cinco elecciones y los trucos originales',()=>{
  const advanced=advanceDruidToLevelThree(atTwo.input,atTwo.state,{circleLand:'arid',preparedIds:[...atTwo.input.preparedIds,sixth],cantripIds:['druidcraft','produce_flame','shillelagh']});
  const lowered=lowerDruidToLevelTwo(advanced.input,{...advanced.state,hitPointsCurrent:advanced.state.hitPointsCurrent-3});
  expect(lowered.input.level).toBe(2);
  expect(lowered.input.preparedIds).toEqual(atTwo.input.preparedIds);
  expect(lowered.input.cantripIds).toEqual(atTwo.input.cantripIds);
  expect(lowered.input.circleLand).toBeUndefined();
  expect(lowered.state.spellSlotsSpent).toHaveLength(3);
  expect(calculateDruid(lowered.input).maximumHitPoints-lowered.state.hitPointsCurrent).toBe(3);
 });
 it('rechaza selección incompleta, conjuros de nivel 2 antes de tiempo y terreno inválido',()=>{
  expect(()=>calculateDruid({...atTwo.input,preparedIds:[...atTwo.input.preparedIds.slice(0,4),sixth]})).toThrow(/conjuros/);
  expect(()=>advanceDruidToLevelThree(atTwo.input,atTwo.state,{circleLand:'arid',preparedIds:atTwo.input.preparedIds})).toThrow(/6 conjuros/);
  expect(()=>advanceDruidToLevelThree(atTwo.input,atTwo.state,{circleLand:'bogus' as never,preparedIds:[...atTwo.input.preparedIds,sixth]})).toThrow(/terreno/);
  expect(()=>advanceDruidToLevelThree(atTwo.input,atTwo.state,{circleLand:'arid',preparedIds:[...atTwo.input.preparedIds,sixth],level3HitDieRoll:9})).toThrow(/nivel 3/);
  expect(CIRCLE_LAND_SPELLS.polar.level3).toContain('hold_person');
 });
 it('Druida muestra solo equipo marcado y bonificaciones pasivas mágicas, con Guardián marcial',()=>{
  const normal=calculateDruid(base),scores=normal.abilityScores;
  const baseWeapons=basicEquippedWeaponProfiles(normal.inventory,scores,normal.proficiencyBonus);
  expect(baseWeapons.map(w=>w.weaponId)).toEqual(['sickle']);
  expect(baseWeapons[0].trained).toBe(true);
  const magicInput:GuidedDruidInput={...base,inventoryActions:[{type:'magic_grant',itemId:'weapon_enhancement',weaponId:'longsword',enhancement:2},{type:'magic_wear',instanceId:'ward-1',worn:true}]};
  const magical=calculateDruid(magicInput);
  const all=basicEquippedWeaponProfiles(magical.inventory,magical.abilityScores,magical.proficiencyBonus);
  expect(all.map(p=>p.selectionId)).toEqual(['normal:sickle','magic:ward-1']);
  const weapon=all[1];
  expect(weapon.trained).toBe(false);
  expect(weapon.attackBonus).toBe(magical.abilityModifiers.strength+2);
  expect(weapon.damageBonus).toBe(magical.abilityModifiers.strength+2);
  const warden=basicEquippedWeaponProfiles(magical.inventory,magical.abilityScores,magical.proficiencyBonus,true)[1];
  expect(warden.trained).toBe(true);
  expect(warden.attackBonus).toBe(weapon.attackBonus+magical.proficiencyBonus);
  expect(basicEquippedWeaponProfiles(calculateDruid({...base,equipmentChoice:'gold'}).inventory,scores,normal.proficiencyBonus)).toHaveLength(0);
 });
});
