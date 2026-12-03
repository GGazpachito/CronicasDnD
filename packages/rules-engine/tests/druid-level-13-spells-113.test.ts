import {describe,expect,it} from 'vitest';
import {DRUID_SPELL_RULES,SHARED_SPELL_RULES,sharedSpellRule} from '../src/shared-spell-catalog';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,advanceDruidToLevelSix,advanceDruidToLevelSeven,advanceDruidToLevelEight,advanceDruidToLevelNine,advanceDruidToLevelTen,advanceDruidToLevelEleven,advanceDruidToLevelTwelve,advanceDruidToLevelThirteen,lowerDruidToLevelTwelve,druidSlotLevel,druidNaturalRecoveryRestoreSlots,druidResurgeWildShapeFromSlot,calculateDruid,DRUID_DEFAULT_FORMS,initialDruidState,makeDruidSnapshot,validateDruidSnapshot,type GuidedDruidInput} from '../src/druid';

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
const nine=advanceDruidToLevelNine(eight.input,eight.state,ninth);
const tenth={preparedIds:[...nine.input.preparedIds,oneMore(5,nine.input.preparedIds)],cantripIds:[...nine.input.cantripIds,oneMore(0,nine.input.cantripIds)],level10HitDieRoll:6};
const ten=advanceDruidToLevelTen(nine.input,nine.state,tenth);
const eleventh={preparedIds:[...ten.input.preparedIds,'conjure_fey'],cantripIds:ten.input.cantripIds,level11HitDieRoll:6};
const eleven=advanceDruidToLevelEleven(ten.input,ten.state,eleventh);
const choices12={improvement:{mode:'plus_two',first:'constitution'} as const,preparedIds:eleven.input.preparedIds,cantripIds:eleven.input.cantripIds,level12HitDieRoll:6};
const twelve=advanceDruidToLevelTwelve(eleven.input,eleven.state,choices12);
const choices13={preparedIds:[...twelve.input.preparedIds,'fire_storm'],cantripIds:twelve.input.cantripIds,level13HitDieRoll:6};
describe('Paso 113 · Druida 13',()=>{
 it('reutiliza cuatro conjuros e incorpora los dos restantes sin duplicados',()=>{
  const ids=DRUID_SPELL_RULES.filter(rule=>rule.level===7).map(rule=>rule.id).sort();
  expect(ids).toEqual(['fire_storm','mirage_arcane','plane_shift','regenerate','reverse_gravity','symbol']);
  for(const id of ids)expect(SHARED_SPELL_RULES.filter(rule=>rule.id===id).length).toBe(1);
  expect(sharedSpellRule('fire_storm')?.rolls[0]?.formula).toBe('7d10');
  expect(sharedSpellRule('regenerate')?.rolls[0]?.formula).toBe('4d8+15');
 });
 it('aumenta competencia, preparados, PG y ranuras sin perder dotes',()=>{
  const spent={...twelve.state,hitPointsCurrent:twelve.state.hitPointsCurrent-4,spellSlotsSpent:twelve.state.spellSlotsSpent.map((_,i)=>i===0||i===15),wildShape:{remaining:1,activeShapeId:'ape'},naturalRecoverySlotsUsed:true};
  const thirteen=advanceDruidToLevelThirteen(twelve.input,spent,choices13);
  const before=calculateDruid(twelve.input),after=calculateDruid(thirteen.input);
  expect(after).toMatchObject({level:13,proficiencyBonus:5,slotCount:17,preparedCount:17,cantripCount:5,wildShapeMaximum:3});
  expect(after.spellSaveDC).toBe(before.spellSaveDC+1);expect(after.spellAttackBonus).toBe(before.spellAttackBonus+1);
  expect(after.skillBonuses.nature).toBe(before.skillBonuses.nature+1);expect(after.savingThrowBonuses.wisdom).toBe(before.savingThrowBonuses.wisdom+1);
  expect(after.maximumHitPoints-before.maximumHitPoints).toBe(6+after.abilityModifiers.constitution+1);
  expect(after.maximumHitPoints-thirteen.state.hitPointsCurrent).toBe(4);
  expect(thirteen.state.spellSlotsSpent).toEqual([...spent.spellSlotsSpent,false]);
  expect(thirteen.state.wildShape).toEqual(spent.wildShape);
  expect(thirteen.input.level12Improvement).toEqual(twelve.input.level12Improvement);
  const loaded=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(thirteen.input,thirteen.state))));
  const down=lowerDruidToLevelTwelve(loaded.input,loaded.druidState);
  expect(JSON.parse(JSON.stringify(down.input))).toEqual(JSON.parse(JSON.stringify(twelve.input)));
  expect(down.state).toEqual(spent);
 });
 it('Recuperación natural admite siete niveles combinados pero no ranuras de nivel 6 o 7',()=>{
  const thirteen=advanceDruidToLevelThirteen(twelve.input,twelve.state,choices13);
  const spent={...thirteen.state,spellSlotsSpent:Array(17).fill(true)};
  expect(druidSlotLevel(13,15)).toBe(6);expect(druidSlotLevel(13,16)).toBe(7);
  const recovered=druidNaturalRecoveryRestoreSlots(thirteen.input,spent,[13,4]);
  expect(recovered.spellSlotsSpent[13]).toBe(false);expect(recovered.spellSlotsSpent[4]).toBe(false);
  expect(recovered.naturalRecoverySlotsUsed).toBe(true);
  expect(()=>druidNaturalRecoveryRestoreSlots(thirteen.input,spent,[13,7])).toThrow(/superar 7/);
  expect(()=>druidNaturalRecoveryRestoreSlots(thirteen.input,spent,[15])).toThrow(/nivel 6 o superior/);
  expect(()=>druidNaturalRecoveryRestoreSlots(thirteen.input,spent,[16])).toThrow(/nivel 6 o superior/);
 });
 it('Resurgimiento salvaje puede gastar la ranura de nivel 7',()=>{
  const thirteen=advanceDruidToLevelThirteen(twelve.input,twelve.state,choices13);
  const out=druidResurgeWildShapeFromSlot(thirteen.input,{...thirteen.state,wildShape:{remaining:0,activeShapeId:null}},16);
  expect(out.spellSlotsSpent[16]).toBe(true);expect(out.wildShape.remaining).toBe(1);
 });
 it('valida el nuevo d8, número de preparados e historial y rechaza magia anticipada',()=>{
  expect(()=>advanceDruidToLevelThirteen(twelve.input,twelve.state,{...choices13,level13HitDieRoll:9})).toThrow(/nivel 13/);
  expect(()=>advanceDruidToLevelThirteen(twelve.input,twelve.state,{...choices13,preparedIds:twelve.input.preparedIds})).toThrow(/17/);
  expect(()=>calculateDruid({...twelve.input,level13HitDieRoll:5})).toThrow(/nivel 13/);
  expect(()=>calculateDruid({...twelve.input,preparedIds:[...twelve.input.preparedIds.slice(1),'regenerate']})).toThrow(/conjuros/);
 });
});
