import {describe,expect,it} from 'vitest';
import {druidLandsAidDice,druidNaturesWard,DRUID_LANDS,LAND_DAMAGE_RESISTANCE} from '../src/druid-circle-land';
import {DRUID_SPELL_RULES} from '../src/shared-spell-catalog';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,advanceDruidToLevelSix,advanceDruidToLevelSeven,advanceDruidToLevelEight,advanceDruidToLevelNine,advanceDruidToLevelTen,advanceDruidToLevelEleven,advanceDruidToLevelTwelve,advanceDruidToLevelThirteen,advanceDruidToLevelFourteen,lowerDruidToLevelThirteen,updateDruidSanctuary,druidSanctuaryCoverBonus,shortRestDruid,longRestDruid,calculateDruid,DRUID_DEFAULT_FORMS,initialDruidState,makeDruidSnapshot,validateDruidSnapshot,type GuidedDruidInput} from '../src/druid';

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

describe('Paso 114 · Druida 14',()=>{
 it('conserva recursos, añade PG y restaura repertorios anteriores',()=>{
  const spent={...thirteen.state,hitPointsCurrent:thirteen.state.hitPointsCurrent-4,spellSlotsSpent:thirteen.state.spellSlotsSpent.map((_,i)=>i===0||i===16),wildShape:{remaining:2,activeShapeId:'ape'},naturalRecoverySlotsUsed:true};
  const next=advanceDruidToLevelFourteen(thirteen.input,spent,{...choices14,preparedIds:[...choices14.preparedIds.slice(0,-1),'regenerate']});
  const before=calculateDruid(thirteen.input),after=calculateDruid(next.input);
  expect(after).toMatchObject({level:14,proficiencyBonus:5,slotCount:17,preparedCount:17,cantripCount:5,wildShapeMaximum:3});
  expect(after.maximumHitPoints-before.maximumHitPoints).toBe(6+after.abilityModifiers.constitution+1);
  expect(after.maximumHitPoints-next.state.hitPointsCurrent).toBe(4);
  expect(next.state.spellSlotsSpent).toEqual(spent.spellSlotsSpent);
  expect(next.state.wildShape).toEqual(spent.wildShape);
  expect(after.features).toContain('Santuario de la naturaleza');
  const down=lowerDruidToLevelThirteen(next.input,next.state);
  expect(JSON.parse(JSON.stringify(down.input))).toEqual(JSON.parse(JSON.stringify(thirteen.input)));
  expect(down.state).toEqual(spent);
 });
 it('gasta exactamente un uso y aplica cobertura solo dentro del santuario activo',()=>{
  const active=updateDruidSanctuary(fourteen.input,fourteen.state,'activate');
  expect(active.wildShape.remaining).toBe(fourteen.state.wildShape.remaining-1);
  expect(active.sanctuary).toEqual({roundsRemaining:10,inside:false});
  expect(druidSanctuaryCoverBonus(fourteen.input,active)).toBe(0);
  const inside=updateDruidSanctuary(fourteen.input,active,'enter');
  expect(druidSanctuaryCoverBonus(fourteen.input,inside)).toBe(2);
  expect(druidSanctuaryCoverBonus(fourteen.input,updateDruidSanctuary(fourteen.input,inside,'leave'))).toBe(0);
  expect(inside.spellSlotsSpent).toEqual(fourteen.state.spellSlotsSpent);
  expect(()=>updateDruidSanctuary(thirteen.input,thirteen.state,'activate')).toThrow(/nivel 14/);
  expect(()=>updateDruidSanctuary(fourteen.input,{...fourteen.state,wildShape:{remaining:0,activeShapeId:null}},'activate')).toThrow(/cargas/);
 });
 it('persiste la zona y la elimina por fin, descanso o descenso, sin reembolsar el uso al descender',()=>{
  const active=updateDruidSanctuary(fourteen.input,fourteen.state,'activate');
  let inside=updateDruidSanctuary(fourteen.input,active,'enter');
  const loaded=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(fourteen.input,inside))));
  expect(loaded.druidState.sanctuary).toEqual(inside.sanctuary);
  expect(shortRestDruid(fourteen.input,inside).sanctuary).toBeUndefined();
  expect(longRestDruid(fourteen.input,inside).sanctuary).toBeUndefined();
  expect(updateDruidSanctuary(fourteen.input,inside,'end').sanctuary).toBeUndefined();
  const down=lowerDruidToLevelThirteen(fourteen.input,inside);
  expect(down.state.sanctuary).toBeUndefined();expect(down.state.wildShape.remaining).toBe(inside.wildShape.remaining);
  for(let i=0;i<10;i++)inside=updateDruidSanctuary(fourteen.input,inside,'advanceRound');
  expect(inside.sanctuary).toBeUndefined();expect(druidSanctuaryCoverBonus(fourteen.input,inside)).toBe(0);
 });
 it('valida estados de la zona y el historial de nivel 14',()=>{
  expect(()=>makeDruidSnapshot(thirteen.input,{...thirteen.state,sanctuary:{roundsRemaining:10,inside:true}})).toThrow(/Santuario/);
  expect(()=>makeDruidSnapshot(fourteen.input,{...fourteen.state,sanctuary:{roundsRemaining:11,inside:true}})).toThrow(/Santuario/);
  expect(()=>advanceDruidToLevelFourteen(thirteen.input,thirteen.state,{...choices14,level14HitDieRoll:9})).toThrow(/nivel 14/);
  expect(()=>calculateDruid({...thirteen.input,level14HitDieRoll:5})).toThrow(/nivel 14/);
  expect(()=>advanceDruidToLevelFourteen(thirteen.input,thirteen.state,{...choices14,preparedIds:choices14.preparedIds.slice(1)})).toThrow(/17/);
 });
 it('escala Auxilio a 4d6 y conserva las protecciones derivadas del terreno',()=>{
  expect(druidLandsAidDice(13)).toBe(3);expect(druidLandsAidDice(14)).toBe(4);
  for(const land of DRUID_LANDS){expect(druidNaturesWard(14,land).damageResistances).toEqual([LAND_DAMAGE_RESISTANCE[land]]);expect(druidNaturesWard(14,land).conditionImmunities).toEqual(['Envenenado']);}
 });
});
