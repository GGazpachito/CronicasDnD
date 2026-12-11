import {druidBeastSpellAdvice} from '../src/druid-beast-spells';
import {describe,expect,it} from 'vitest';
import {DRUID_SPELL_RULES,sharedSpellRule} from '../src/shared-spell-catalog';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,advanceDruidToLevelSix,advanceDruidToLevelSeven,advanceDruidToLevelEight,advanceDruidToLevelNine,advanceDruidToLevelTen,advanceDruidToLevelEleven,advanceDruidToLevelTwelve,advanceDruidToLevelThirteen,advanceDruidToLevelFourteen,advanceDruidToLevelFifteen,advanceDruidToLevelSixteen,advanceDruidToLevelSeventeen,advanceDruidToLevelEighteen,lowerDruidToLevelSeventeen,druidNaturalRecoveryRestoreSlots,druidResurgeWildShapeFromSlot,updateDruidSanctuary,druidSanctuaryCoverBonus,druidSlotLevel,calculateDruid,DRUID_DEFAULT_FORMS,initialDruidState,makeDruidSnapshot,validateDruidSnapshot,type GuidedDruidInput} from '../src/druid';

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

describe('Paso 118 · Druida 18',()=>{
 it('inserta la ranura de nivel 5 sin desplazar gastos entre niveles',()=>{
  const active=updateDruidSanctuary(seventeen.input,seventeen.state,'activate');
  const spent={...updateDruidSanctuary(seventeen.input,active,'enter'),hitPointsCurrent:seventeen.state.hitPointsCurrent-4,spellSlotsSpent:seventeen.state.spellSlotsSpent.map((_,i)=>[0,14,15,17,18].includes(i)),wildShape:{remaining:2,activeShapeId:'ape'},naturalRecoverySlotsUsed:true};
  const eighteen=advanceDruidToLevelEighteen(seventeen.input,spent,choices18);
  const sheet=calculateDruid(eighteen.input);
  expect(sheet).toMatchObject({level:18,proficiencyBonus:6,slotCount:20,preparedCount:20,cantripCount:5,wildShapeMaximum:4});
  expect(sheet.features).toContain('Conjuros de bestia');
  expect(sheet.maximumHitPoints-calculateDruid(seventeen.input).maximumHitPoints).toBe(6+sheet.abilityModifiers.constitution+1);
  expect(sheet.maximumHitPoints-eighteen.state.hitPointsCurrent).toBe(4);
  expect(eighteen.state.spellSlotsSpent).toEqual([...spent.spellSlotsSpent.slice(0,15),false,...spent.spellSlotsSpent.slice(15)]);
  expect(eighteen.state.wildShape).toEqual(spent.wildShape);
  expect(druidSanctuaryCoverBonus(eighteen.input,eighteen.state)).toBe(2);
  const loaded=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(eighteen.input,eighteen.state))));
  const down=lowerDruidToLevelSeventeen(loaded.input,{...loaded.druidState,spellSlotsSpent:loaded.druidState.spellSlotsSpent.map((v,i)=>i===15?true:v)});
  expect(JSON.parse(JSON.stringify(down.input))).toEqual(JSON.parse(JSON.stringify(seventeen.input)));
  expect(down.state).toEqual(spent);
 });
 it('agrupa las veinte ranuras y recupera solo niveles 1–5',()=>{
  const next=advanceDruidToLevelEighteen(seventeen.input,seventeen.state,choices18);
  expect(Array.from({length:20},(_,i)=>druidSlotLevel(18,i))).toEqual([1,1,1,1,2,2,2,3,3,3,4,4,4,5,5,5,6,7,8,9]);
  const spent={...next.state,spellSlotsSpent:Array(20).fill(true),naturalRecoverySlotsUsed:false};
  const recovered=druidNaturalRecoveryRestoreSlots(next.input,spent,[15,10]);
  expect(recovered.spellSlotsSpent[15]).toBe(false);expect(recovered.spellSlotsSpent[10]).toBe(false);
  expect(()=>druidNaturalRecoveryRestoreSlots(next.input,spent,[15,14])).toThrow(/9/);
  expect(()=>druidNaturalRecoveryRestoreSlots(next.input,spent,[16])).toThrow(/nivel 6/);
  const empty={...next.state,wildShape:{remaining:0,activeShapeId:null}};
  expect(druidResurgeWildShapeFromSlot(next.input,empty,19).spellSlotsSpent[19]).toBe(true);
 });
 it('distingue componentes ordinarios, costosos, consumidos y fichas incompletas',()=>{
  expect(druidBeastSpellAdvice(17,true,{id:'heal',components:'V, S'})?.status).toBe('restricted');
  expect(druidBeastSpellAdvice(18,false,{id:'heal',components:'V, S'})).toBeUndefined();
  expect(druidBeastSpellAdvice(18,true,sharedSpellRule('heal')!)?.status).toBe('allowed');
  expect(druidBeastSpellAdvice(18,true,{id:'moonbeam',components:'V, S, M (semillas)'})?.status).toBe('allowed');
  expect(druidBeastSpellAdvice(18,true,{id:'revivify',components:'V, S, M'})?.status).toBe('restricted');
  expect(druidBeastSpellAdvice(18,true,{id:'test',components:'M (gem worth 100 gp)'})?.status).toBe('restricted');
  expect(druidBeastSpellAdvice(18,true,{id:'test',components:'M (consumido)'})?.status).toBe('restricted');
  expect(druidBeastSpellAdvice(18,true,{id:'unknown',components:'V, S, M'})?.status).toBe('review');
  expect(druidBeastSpellAdvice(18,true,{id:'unknown'})?.status).toBe('review');
 });
 it('valida los nuevos registros de historial y la cantidad de preparados',()=>{
  const next=advanceDruidToLevelEighteen(seventeen.input,seventeen.state,choices18);
  expect(()=>advanceDruidToLevelEighteen(seventeen.input,seventeen.state,{...choices18,level18HitDieRoll:9})).toThrow(/nivel 18/);
  expect(()=>calculateDruid({...next.input,previousLevel17PreparedIds:[]})).toThrow(/nivel 17/);
  expect(()=>calculateDruid({...next.input,preparedIds:seventeen.input.preparedIds})).toThrow(/20/);
 });
});

describe('Paso 121 · componentes de magia druídica',()=>{
 it('clasifica las fichas resumidas de las listas SRD verificadas y conserva la prudencia fuera de ellas',()=>{
  expect(druidBeastSpellAdvice(18,true,{id:'entangle',components:'V, S, M'})?.status).toBe('allowed');
  expect(druidBeastSpellAdvice(18,true,{id:'wall_of_stone'})?.status).toBe('allowed');
  expect(druidBeastSpellAdvice(18,true,{id:'plane_shift'})?.status).toBe('restricted');
  expect(druidBeastSpellAdvice(18,true,{id:'find_familiar'})?.status).toBe('restricted');
  expect(druidBeastSpellAdvice(18,true,{id:'other',components:'V, S, M'})?.status).toBe('review');
 });
});
