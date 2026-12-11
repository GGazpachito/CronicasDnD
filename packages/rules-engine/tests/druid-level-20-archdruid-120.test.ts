import {describe,expect,it} from 'vitest';
import {DRUID_SPELL_RULES} from '../src/shared-spell-catalog';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,advanceDruidToLevelSix,advanceDruidToLevelSeven,advanceDruidToLevelEight,advanceDruidToLevelNine,advanceDruidToLevelTen,advanceDruidToLevelEleven,advanceDruidToLevelTwelve,advanceDruidToLevelThirteen,advanceDruidToLevelFourteen,advanceDruidToLevelFifteen,advanceDruidToLevelSixteen,advanceDruidToLevelSeventeen,advanceDruidToLevelEighteen,advanceDruidToLevelNineteen,advanceDruidToLevelTwenty,lowerDruidToLevelNineteen,druidEvergreenWildShape,druidCreateArchdruidSlot,druidSetArchdruidSlotSpent,druidResurgeWildShapeFromSlot,druidNaturalRecoveryRestoreSlots,druidResourceSlotLevel,longRestDruid,shortRestDruid,updateDruidSanctuary,druidSanctuaryCoverBonus,druidSlotLevel,calculateDruid,DRUID_DEFAULT_FORMS,initialDruidState,makeDruidSnapshot,validateDruidSnapshot,type GuidedDruidInput} from '../src/druid';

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
const thirteen=advanceDruidToLevelThirteen(twelve.input,twelve.state,choices13);
const choices14={preparedIds:thirteen.input.preparedIds,cantripIds:thirteen.input.cantripIds,level14HitDieRoll:6};
const fourteen=advanceDruidToLevelFourteen(thirteen.input,thirteen.state,choices14);

const choices15={preparedIds:[...fourteen.input.preparedIds,'tsunami'],cantripIds:['starry_wisp','message','shillelagh','guidance','druidcraft'],level15HitDieRoll:6};
const fifteen=advanceDruidToLevelFifteen(fourteen.input,fourteen.state,choices15);

const choices16={improvement:{mode:'plus_two',first:'constitution'} as const,preparedIds:fifteen.input.preparedIds,cantripIds:fifteen.input.cantripIds,level16HitDieRoll:6};

const sixteen=advanceDruidToLevelSixteen(fifteen.input,fifteen.state,choices16);
const choices17={preparedIds:[...sixteen.input.preparedIds,'storm_of_vengeance'],cantripIds:sixteen.input.cantripIds,level17HitDieRoll:6};

const seventeen=advanceDruidToLevelSeventeen(sixteen.input,sixteen.state,choices17);
const choices18={preparedIds:[...seventeen.input.preparedIds,oneMore(9,seventeen.input.preparedIds)],cantripIds:seventeen.input.cantripIds,level18HitDieRoll:6};

const eighteen=advanceDruidToLevelEighteen(seventeen.input,seventeen.state,choices18);
const choices19={preparedIds:[...eighteen.input.preparedIds,oneMore(1,eighteen.input.preparedIds)],cantripIds:eighteen.input.cantripIds,level19HitDieRoll:6};

const nineteen=advanceDruidToLevelNineteen(eighteen.input,eighteen.state,{...choices19,epicBoon:{id:'dimensional_travel',ability:'wisdom'}});
const choices20={preparedIds:[...nineteen.input.preparedIds,oneMore(1,nineteen.input.preparedIds)],cantripIds:nineteen.input.cantripIds,level20HitDieRoll:6};
const twenty=advanceDruidToLevelTwenty(nineteen.input,nineteen.state,choices20);

describe('Paso 120 · Druida 20',()=>{
 it('inserta la ranura de nivel 7, conserva el beneficio épico y calcula PG',()=>{
  const active=updateDruidSanctuary(nineteen.input,nineteen.state,'activate');
  const spent={...updateDruidSanctuary(nineteen.input,active,'enter'),hitPointsCurrent:nineteen.state.hitPointsCurrent-4,spellSlotsSpent:nineteen.state.spellSlotsSpent.map((_,i)=>[0,16,18,19,20].includes(i))};
  const next=advanceDruidToLevelTwenty(nineteen.input,spent,choices20);
  const sheet=calculateDruid(next.input);
  expect(sheet).toMatchObject({level:20,preparedCount:22,slotCount:22,proficiencyBonus:6,wildShapeMaximum:4});
  expect(sheet.maximumHitPoints-calculateDruid(nineteen.input).maximumHitPoints).toBe(6+sheet.abilityModifiers.constitution+1);
  expect(next.state.spellSlotsSpent).toEqual([...spent.spellSlotsSpent.slice(0,19),false,...spent.spellSlotsSpent.slice(19)]);
  expect(Array.from({length:22},(_,i)=>druidSlotLevel(20,i))).toEqual([1,1,1,1,2,2,2,3,3,3,4,4,4,5,5,5,6,6,7,7,8,9]);
  expect(druidSanctuaryCoverBonus(next.input,next.state)).toBe(2);
  const down=lowerDruidToLevelNineteen(next.input,next.state);
  expect(JSON.parse(JSON.stringify(down.input))).toEqual(JSON.parse(JSON.stringify(nineteen.input)));
  expect(down.state).toEqual(spent);
 });
 it('recupera un uso al tirar iniciativa exclusivamente cuando no quedan cargas y en nivel 20',()=>{
  const empty={...twenty.state,wildShape:{...twenty.state.wildShape,remaining:0}};
  const recovered=druidEvergreenWildShape(twenty.input,empty);
  expect(recovered.wildShape.remaining).toBe(1);
  expect(druidEvergreenWildShape(twenty.input,recovered)).toBe(recovered);
  expect(druidEvergreenWildShape(nineteen.input,empty)).toBe(empty);
 });
 it('convierte de una a cuatro cargas en una sola ranura adicional, una vez por descanso largo',()=>{
  for(const uses of [1,2,3,4]){
   const converted=druidCreateArchdruidSlot(twenty.input,twenty.state,uses);
   expect(converted.archdruidSlot).toEqual({level:uses*2,spent:false});
   expect(converted.wildShape.remaining).toBe(4-uses);
   expect(converted.spellSlotsSpent).toEqual(twenty.state.spellSlotsSpent);
   const spent=druidSetArchdruidSlotSpent(twenty.input,converted,true);
   expect(spent.archdruidSlot?.spent).toBe(true);
   expect(()=>druidCreateArchdruidSlot(twenty.input,spent,1)).toThrow(/último descanso largo/);
   expect(shortRestDruid(twenty.input,spent).archdruidSlot).toEqual(spent.archdruidSlot);
   const rested=longRestDruid(twenty.input,spent);
   expect(rested.archdruidSlot).toBeUndefined();
   expect(rested.wildShape.remaining).toBe(4);
  }
  expect(()=>druidCreateArchdruidSlot(twenty.input,twenty.state,5)).toThrow(/cargas/);
  expect(()=>druidCreateArchdruidSlot(nineteen.input,nineteen.state,1)).toThrow(/nivel 20/);
 });
 it('guarda y carga la ranura adicional, y la retira al descender sin devolver cargas',()=>{
  const converted=druidCreateArchdruidSlot(twenty.input,twenty.state,3);
  const spent=druidSetArchdruidSlotSpent(twenty.input,converted,true);
  const saved=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(twenty.input,spent))));
  expect(saved.druidState.archdruidSlot).toEqual({level:6,spent:true});
  const down=lowerDruidToLevelNineteen(saved.input,saved.druidState);
  expect(down.state.archdruidSlot).toBeUndefined();
  expect(down.state.wildShape.remaining).toBe(1);
  expect(()=>makeDruidSnapshot(nineteen.input,{...nineteen.state,archdruidSlot:{level:2,spent:false}})).toThrow(/Archidruida/);
 });
 it('permite gastar y recuperar la ranura adicional desde recursos existentes sin alterar índices ordinarios',()=>{
  const converted=druidCreateArchdruidSlot(twenty.input,twenty.state,2);
  const empty={...converted,wildShape:{...converted.wildShape,remaining:0}};
  const extra=empty.spellSlotsSpent.length;
  expect(druidResourceSlotLevel(twenty.input.level,empty,extra)).toBe(4);
  const resurge=druidResurgeWildShapeFromSlot(twenty.input,empty,extra);
  expect(resurge.wildShape.remaining).toBe(1);
  expect(resurge.archdruidSlot?.spent).toBe(true);
  const recovered=druidNaturalRecoveryRestoreSlots(twenty.input,resurge,[extra]);
  expect(recovered.archdruidSlot?.spent).toBe(false);
  expect(recovered.spellSlotsSpent).toEqual(empty.spellSlotsSpent);
  expect(()=>druidCreateArchdruidSlot(twenty.input,recovered,1)).toThrow(/último descanso largo/);
  const high=druidSetArchdruidSlotSpent(twenty.input,druidCreateArchdruidSlot(twenty.input,twenty.state,3),true);
  expect(()=>druidNaturalRecoveryRestoreSlots(twenty.input,high,[extra])).toThrow(/nivel 6/);
 });

});
