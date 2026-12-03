import {describe,expect,it} from 'vitest';
import {DRUID_SPELL_RULES} from '../src/shared-spell-catalog';
import {DRUID_LANDS,circleLandSpellIds,druidLandsAidDice} from '../src/druid-circle-land';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,advanceDruidToLevelSix,advanceDruidToLevelSeven,advanceDruidToLevelEight,advanceDruidToLevelNine,advanceDruidToLevelTen,lowerDruidToLevelNine,druidNaturalRecoveryRestoreSlots,calculateDruid,DRUID_DEFAULT_FORMS,initialDruidState,makeDruidSnapshot,validateDruidSnapshot,druidSlotLevel,type GuidedDruidInput} from '../src/druid';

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
describe('Paso 110 · Druida 10',()=>{
 it('añade un truco, un preparado y una ranura de nivel 5 conservando los recursos y el daño',()=>{
  const spent={...nine.state,hitPointsCurrent:nine.state.hitPointsCurrent-4,spellSlotsSpent:nine.state.spellSlotsSpent.map((_,i)=>i===0||i===13),wildShape:{remaining:1,activeShapeId:'ape'},naturalRecoverySlotsUsed:true};
  const ten=advanceDruidToLevelTen(nine.input,spent,tenth);
  const before=calculateDruid(nine.input),after=calculateDruid(ten.input);
  expect(after).toMatchObject({level:10,proficiencyBonus:4,slotCount:15,preparedCount:15,cantripCount:5,wildShapeMaximum:3});
  expect(after.maximumHitPoints-before.maximumHitPoints).toBe(6+after.abilityModifiers.constitution+1);
  expect(after.maximumHitPoints-ten.state.hitPointsCurrent).toBe(4);
  expect(ten.state.spellSlotsSpent).toEqual([...spent.spellSlotsSpent,false]);
  expect(ten.state.wildShape).toEqual(spent.wildShape);
  expect(Array.from({length:15},(_,i)=>druidSlotLevel(10,i))).toEqual([1,1,1,1,2,2,2,3,3,3,4,4,4,5,5]);
  const loaded=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(ten.input,ten.state))));
  const down=lowerDruidToLevelNine(loaded.input,loaded.druidState);
  expect(JSON.parse(JSON.stringify(down.input))).toEqual(JSON.parse(JSON.stringify(nine.input)));
  expect(down.state).toEqual(spent);
  expect(calculateDruid(down.input).conditionImmunities).toEqual([]);
 });
 it('calcula las cuatro resistencias, cambia de terreno y distingue condición de daño',()=>{
  const resistance={arid:'Fuego',polar:'Frío',temperate:'Relámpago',tropical:'Veneno'};
  const ten=advanceDruidToLevelTen(nine.input,nine.state,tenth);
  for(const land of DRUID_LANDS){
   expect(calculateDruid({...nine.input,circleLand:land}).damageResistances).toEqual([]);
   expect(calculateDruid({...ten.input,circleLand:land})).toMatchObject({damageResistances:[resistance[land]],conditionImmunities:['Envenenado']});
   expect(circleLandSpellIds(land,10)).toEqual(circleLandSpellIds(land,9));
  }
 });
 it('escala las dos tiradas de Auxilio de la Tierra sin añadir un recurso nuevo',()=>{
  expect([2,3,9,10,13,14,20].map(druidLandsAidDice)).toEqual([0,2,2,3,3,4,4]);
 });
 it('permite recuperar cualquiera de las dos ranuras de nivel 5, no ambas a la vez',()=>{
  const ten=advanceDruidToLevelTen(nine.input,nine.state,tenth);
  const spent={...ten.state,spellSlotsSpent:ten.state.spellSlotsSpent.map((_,i)=>i===13||i===14)};
  expect(()=>druidNaturalRecoveryRestoreSlots(ten.input,spent,[13,14])).toThrow(/5/);
  expect(druidNaturalRecoveryRestoreSlots(ten.input,spent,[14]).spellSlotsSpent.slice(13)).toEqual([true,false]);
 });
 it('rechaza un número incorrecto de elecciones o una tirada de PG inválida',()=>{
  expect(()=>advanceDruidToLevelTen(nine.input,nine.state,{...tenth,cantripIds:nine.input.cantripIds})).toThrow(/trucos/);
  expect(()=>advanceDruidToLevelTen(nine.input,nine.state,{...tenth,preparedIds:nine.input.preparedIds})).toThrow(/15 conjuros/);
  expect(()=>advanceDruidToLevelTen(nine.input,nine.state,{...tenth,level10HitDieRoll:9})).toThrow(/nivel 10/);
 });
});
