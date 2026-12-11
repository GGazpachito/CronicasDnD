import {spellDiceForCharacter} from '../src/wizard-spell-details';
import {describe,expect,it} from 'vitest';
import {DRUID_SPELL_RULES,SHARED_SPELL_RULES,sharedSpellRule} from '../src/shared-spell-catalog';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,advanceDruidToLevelSix,advanceDruidToLevelSeven,advanceDruidToLevelEight,advanceDruidToLevelNine,advanceDruidToLevelTen,advanceDruidToLevelEleven,advanceDruidToLevelTwelve,advanceDruidToLevelThirteen,advanceDruidToLevelFourteen,advanceDruidToLevelFifteen,advanceDruidToLevelSixteen,advanceDruidToLevelSeventeen,lowerDruidToLevelSixteen,druidNaturalRecoveryRestoreSlots,druidResurgeWildShapeFromSlot,shortRestDruid,longRestDruid,wildShapeLimits,druidCantripDamageBonus,updateDruidSanctuary,druidSanctuaryCoverBonus,druidSlotLevel,calculateDruid,DRUID_DEFAULT_FORMS,initialDruidState,makeDruidSnapshot,validateDruidSnapshot,type GuidedDruidInput} from '../src/druid';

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

describe('Paso 117 · Druida 17',()=>{
 it('añade competencia, ranura, preparado y carga sin borrar los gastos ni el Santuario',()=>{
  const active=updateDruidSanctuary(sixteen.input,sixteen.state,'activate');
  const spent={...updateDruidSanctuary(sixteen.input,active,'enter'),hitPointsCurrent:sixteen.state.hitPointsCurrent-4,spellSlotsSpent:sixteen.state.spellSlotsSpent.map((_,i)=>i===0||i===17),wildShape:{remaining:1,activeShapeId:'ape'},naturalRecoverySlotsUsed:true};
  const seventeen=advanceDruidToLevelSeventeen(sixteen.input,spent,choices17);
  const before=calculateDruid(sixteen.input),after=calculateDruid(seventeen.input);
  expect(after).toMatchObject({level:17,proficiencyBonus:6,slotCount:19,preparedCount:19,cantripCount:5,wildShapeMaximum:4});
  expect(after.spellAttackBonus).toBe(before.spellAttackBonus+1);
  expect(after.spellSaveDC).toBe(before.spellSaveDC+1);
  expect(after.savingThrowBonuses.wisdom).toBe(before.savingThrowBonuses.wisdom+1);
  expect(after.maximumHitPoints-before.maximumHitPoints).toBe(6+after.abilityModifiers.constitution+1);
  expect(after.maximumHitPoints-seventeen.state.hitPointsCurrent).toBe(4);
  expect(seventeen.state.spellSlotsSpent).toEqual([...spent.spellSlotsSpent,false]);
  expect(seventeen.state.wildShape).toEqual({remaining:2,activeShapeId:'ape'});
  expect(druidSanctuaryCoverBonus(seventeen.input,seventeen.state)).toBe(2);
  const loaded=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(seventeen.input,seventeen.state))));
  const down=lowerDruidToLevelSixteen(loaded.input,loaded.druidState);
  expect(JSON.parse(JSON.stringify(down.input))).toEqual(JSON.parse(JSON.stringify(sixteen.input)));
  expect(down.state).toEqual(spent);
 });
 it('completa los cuatro conjuros de nivel 9 sin duplicados',()=>{
  expect(DRUID_SPELL_RULES.filter(spell=>spell.level===9).map(spell=>spell.id).sort()).toEqual(['foresight','shapechange','storm_of_vengeance','true_resurrection']);
  expect(new Set(SHARED_SPELL_RULES.map(spell=>spell.id)).size).toBe(SHARED_SPELL_RULES.length);
  expect(sharedSpellRule('storm_of_vengeance')?.rolls.map(roll=>roll.formula)).toEqual(['2d6','4d6','10d6','2d6','1d6']);
  expect(sharedSpellRule('true_resurrection')?.rolls).toEqual([]);
 });
 it('recupera hasta nueve niveles combinados, pero no ranuras de nivel 6 o superior',()=>{
  const next=advanceDruidToLevelSeventeen(sixteen.input,sixteen.state,choices17);
  const spent={...next.state,spellSlotsSpent:Array(19).fill(true),naturalRecoverySlotsUsed:false};
  expect(druidSlotLevel(17,18)).toBe(9);
  expect(()=>druidSlotLevel(16,18)).toThrow();
  const recovered=druidNaturalRecoveryRestoreSlots(next.input,spent,[13,10]);
  expect(recovered.spellSlotsSpent[13]).toBe(false);expect(recovered.spellSlotsSpent[10]).toBe(false);
  expect(()=>druidNaturalRecoveryRestoreSlots(next.input,spent,[13,14])).toThrow(/9/);
  expect(()=>druidNaturalRecoveryRestoreSlots(next.input,spent,[18])).toThrow(/nivel 6/);
 });
 it('usa la cuarta carga y permite gastar la ranura de nivel 9 mediante Resurgimiento',()=>{
  const next=advanceDruidToLevelSeventeen(sixteen.input,sixteen.state,choices17);
  expect(wildShapeLimits(17)).toEqual({known:8,maximum:4,maxChallengeRating:1,fly:true});
  const empty={...next.state,wildShape:{remaining:0,activeShapeId:null}};
  const restored=druidResurgeWildShapeFromSlot(next.input,empty,18);
  expect(restored.wildShape.remaining).toBe(1);expect(restored.spellSlotsSpent[18]).toBe(true);
  expect(shortRestDruid(next.input,restored).wildShape.remaining).toBe(2);
  expect(longRestDruid(next.input,restored).wildShape.remaining).toBe(4);
  expect(lowerDruidToLevelSixteen(next.input,empty).state.wildShape.remaining).toBe(0);
 });
 it('reutiliza el escalado compartido y valida los nuevos campos del historial',()=>{
  const next=advanceDruidToLevelSeventeen(sixteen.input,sixteen.state,choices17);
  expect(spellDiceForCharacter('1d8',true,17)).toBe('4d8');
  expect(spellDiceForCharacter('1d12',true,17)).toBe('4d12');
  expect(druidCantripDamageBonus(next.input,'starry_wisp',4)).toBe(4);
  expect(()=>advanceDruidToLevelSeventeen(sixteen.input,initialDruidState(sixteen.input),{...choices17,level17HitDieRoll:9})).toThrow(/nivel 17/);
  expect(()=>calculateDruid({...next.input,previousLevel16PreparedIds:[]})).toThrow(/nivel 16/);
  expect(()=>calculateDruid({...sixteen.input,preparedIds:choices17.preparedIds})).toThrow(/conjuros/);
 });
});
