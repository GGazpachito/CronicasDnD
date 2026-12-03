import {describe,expect,it} from 'vitest';
import {DRUID_SPELL_RULES,SHARED_SPELL_RULES,SHARED_CLASS_SPELL_LISTS,sharedSpellRule} from '../src/shared-spell-catalog';
import {DRUID_LANDS,circleLandSpellIds} from '../src/druid-circle-land';
import {DRUID_FIFTH_LEVEL_NEW_RULES} from '../src/druid-fifth-level';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,advanceDruidToLevelSix,advanceDruidToLevelSeven,advanceDruidToLevelEight,advanceDruidToLevelNine,lowerDruidToLevelEight,druidNaturalRecoveryFreeCast,druidNaturalRecoveryRestoreSlots,calculateDruid,DRUID_DEFAULT_FORMS,initialDruidState,makeDruidSnapshot,validateDruidSnapshot,druidSlotLevel,type GuidedDruidInput} from '../src/druid';

const base:GuidedDruidInput={classId:'druid',level:1,name:'Sauce Errante',background:'acolyte',species:'dwarf',
 assignedAbilities:{strength:8,dexterity:14,constitution:13,intelligence:12,wisdom:15,charisma:10},
 increaseMode:'two_plus_one',plusTwoAbility:'wisdom',plusOneAbility:'intelligence',
 druidSkills:['nature','perception'],primalOrder:'magician',
 cantripIds:['druidcraft','produce_flame','guidance'],preparedIds:['charm_person','detect_magic','jump','thunderwave']};
const oneMore=(level:number,ids:readonly string[])=>DRUID_SPELL_RULES.find(rule=>rule.level===level&&!ids.includes(rule.id))!.id;
const two=advanceDruidToLevelTwo(base,initialDruidState(base),{knownForms:DRUID_DEFAULT_FORMS,preparedIds:[...base.preparedIds,oneMore(1,base.preparedIds)]});
const three=advanceDruidToLevelThree(two.input,two.state,{circleLand:'arid',preparedIds:[...two.input.preparedIds,oneMore(2,two.input.preparedIds)]});
const four=advanceDruidToLevelFour(three.input,three.state,{improvement:{mode:'plus_two',first:'wisdom'},knownForms:[...three.input.knownForms!,'ape','black_bear'],cantripIds:[...three.input.cantripIds,'shillelagh'],preparedIds:[...three.input.preparedIds,oneMore(2,three.input.preparedIds)]});
const five=advanceDruidToLevelFive(four.input,four.state,{preparedIds:[...four.input.preparedIds,...DRUID_SPELL_RULES.filter(rule=>rule.level===3).slice(0,2).map(rule=>rule.id)]});
const sixthSpell=oneMore(3,five.input.preparedIds);
const levelSixChoices={preparedIds:[...five.input.preparedIds,sixthSpell],cantripIds:five.input.cantripIds,level6HitDieRoll:6};

const six=advanceDruidToLevelSix(five.input,five.state,levelSixChoices);
const choices={preparedIds:[...six.input.preparedIds,'conjure_woodland_beings'],cantripIds:six.input.cantripIds,level7HitDieRoll:6,elementalFury:'potent_spellcasting' as const};
const seven=advanceDruidToLevelSeven(six.input,six.state,choices);
const eighth={improvement:{mode:'plus_two',first:'constitution'} as const,knownForms:[...seven.input.knownForms!,'brown_bear','giant_bat'],preparedIds:[...seven.input.preparedIds,'dominate_beast'],level8HitDieRoll:5};
const eight=advanceDruidToLevelEight(seven.input,seven.state,eighth);
const ninth={preparedIds:[...eight.input.preparedIds,'contagion','mass_cure_wounds'],level9HitDieRoll:6};
describe('Paso 109 · Druida 9',()=>{
 it('recalcula competencia y valores derivados y añade dos ranuras conservando recursos',()=>{
  const spent={...eight.state,hitPointsCurrent:eight.state.hitPointsCurrent-4,spellSlotsSpent:eight.state.spellSlotsSpent.map((_,i)=>i===0||i===11),wildShape:{remaining:1,activeShapeId:'ape'},naturalRecoverySlotsUsed:true};
  const nine=advanceDruidToLevelNine(eight.input,spent,ninth);
  const before=calculateDruid(eight.input),after=calculateDruid(nine.input);
  expect(after).toMatchObject({level:9,proficiencyBonus:4,slotCount:14,preparedCount:14,cantripCount:4,wildShapeMaximum:3});
  expect(after.spellSaveDC).toBe(before.spellSaveDC+1);
  expect(after.spellAttackBonus).toBe(before.spellAttackBonus+1);
  expect(after.skillBonuses.perception).toBe(before.skillBonuses.perception+1);
  expect(after.savingThrowBonuses.wisdom).toBe(before.savingThrowBonuses.wisdom+1);
  expect(after.maximumHitPoints-before.maximumHitPoints).toBe(6+after.abilityModifiers.constitution+1);
  expect(after.maximumHitPoints-nine.state.hitPointsCurrent).toBe(4);
  expect(nine.state.spellSlotsSpent).toEqual([...spent.spellSlotsSpent,false,false]);
  expect(nine.state.wildShape).toEqual(spent.wildShape);
  expect(Array.from({length:14},(_,i)=>druidSlotLevel(9,i))).toEqual([1,1,1,1,2,2,2,3,3,3,4,4,4,5]);
  const loaded=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(nine.input,nine.state))));
  const down=lowerDruidToLevelEight(loaded.input,loaded.druidState);
  expect(JSON.parse(JSON.stringify(down.input))).toEqual(JSON.parse(JSON.stringify(eight.input)));
  expect(down.state).toEqual(spent);
 });
 it('mantiene los quince conjuros SRD de nivel 5 en el catálogo, sin duplicados',()=>{
  const expected=['antilife_shell','awaken','commune_with_nature','cone_of_cold','conjure_elemental','contagion','geas','greater_restoration','insect_plague','mass_cure_wounds','planar_binding','reincarnate','scrying','tree_stride','wall_of_stone'];
  expect(DRUID_SPELL_RULES.filter(rule=>rule.level===5).map(rule=>rule.id).sort()).toEqual(expected.sort());
  expect(new Set(SHARED_SPELL_RULES.map(rule=>rule.id)).size).toBe(SHARED_SPELL_RULES.length);
  for(const rule of DRUID_FIFTH_LEVEL_NEW_RULES)expect(sharedSpellRule(rule.id)?.level).toBe(5);
 });
 it('concede el sexto conjuro a cada terreno y permite lanzamiento gratuito',()=>{
  const expected={arid:'wall_of_stone',polar:'cone_of_cold',temperate:'tree_stride',tropical:'insect_plague'};
  for(const land of DRUID_LANDS){
   expect(circleLandSpellIds(land,8)).toHaveLength(5);
   expect(circleLandSpellIds(land,9)).toHaveLength(6);
   expect(circleLandSpellIds(land,9)[5]).toBe(expected[land]);
   expect(SHARED_CLASS_SPELL_LISTS.find(list=>list.id===`land_${land}`)?.spellIds).toEqual(circleLandSpellIds(land,9));
   const nine=advanceDruidToLevelNine({...eight.input,circleLand:land},eight.state,ninth);
   const cast=druidNaturalRecoveryFreeCast(nine.input,nine.state,expected[land]);
   expect(cast.naturalRecoveryFreeCastUsed).toBe(true);
   expect(cast.spellSlotsSpent).toEqual(nine.state.spellSlotsSpent);
  }
 });
 it('recupera hasta cinco niveles de ranuras sin perder el control del gasto',()=>{
  const nine=advanceDruidToLevelNine(eight.input,eight.state,ninth);
  const spent={...nine.state,spellSlotsSpent:nine.state.spellSlotsSpent.map((_,i)=>[0,12,13].includes(i))};
  expect(()=>druidNaturalRecoveryRestoreSlots(nine.input,spent,[0,13])).toThrow(/5/);
  const recovered=druidNaturalRecoveryRestoreSlots(nine.input,spent,[13]);
  expect(recovered.spellSlotsSpent[13]).toBe(false);
  expect(recovered.spellSlotsSpent[12]).toBe(true);
  expect(recovered.naturalRecoverySlotsUsed).toBe(true);
  expect(()=>druidNaturalRecoveryRestoreSlots(nine.input,recovered,[12])).toThrow(/Ya recuperaste/);
  const combined=druidNaturalRecoveryRestoreSlots(nine.input,spent,[0,12]);
  expect(combined.spellSlotsSpent[0]).toBe(false);
  expect(combined.spellSlotsSpent[12]).toBe(false);
 });
 it('rechaza preparaciones insuficientes, duplicadas y dados fuera de rango',()=>{
  expect(()=>advanceDruidToLevelNine(eight.input,eight.state,{...ninth,preparedIds:eight.input.preparedIds})).toThrow(/14 conjuros/);
  expect(()=>advanceDruidToLevelNine(eight.input,eight.state,{...ninth,preparedIds:[...eight.input.preparedIds,'contagion','contagion']})).toThrow(/Selección de conjuros/);
  expect(()=>advanceDruidToLevelNine(eight.input,eight.state,{...ninth,level9HitDieRoll:9})).toThrow(/nivel 9/);
 });
});
