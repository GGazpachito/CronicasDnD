import {describe,expect,it} from 'vitest';
import {DRUID_SPELL_RULES,SHARED_SPELL_RULES,sharedSpellRule} from '../src/shared-spell-catalog';
import {DRUID_LANDS,circleLandSpellIds} from '../src/druid-circle-land';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,advanceDruidToLevelSix,advanceDruidToLevelSeven,advanceDruidToLevelEight,advanceDruidToLevelNine,advanceDruidToLevelTen,advanceDruidToLevelEleven,lowerDruidToLevelTen,druidNaturalRecoveryRestoreSlots,calculateDruid,DRUID_DEFAULT_FORMS,initialDruidState,makeDruidSnapshot,validateDruidSnapshot,druidSlotLevel,longRestDruid,druidResurgeWildShapeFromSlot,druidCantripDamageBonus,type GuidedDruidInput} from '../src/druid';

import {spellDiceForCharacter} from '../src/wizard-spell-details';
import {DRUID_SIXTH_LEVEL_NEW_RULES} from '../src/druid-sixth-level';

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
describe('Paso 111 · Druida 11',()=>{
 it('añade un preparado y una ranura de nivel 6 sin alterar los recursos anteriores',()=>{
  const spent={...ten.state,hitPointsCurrent:ten.state.hitPointsCurrent-4,spellSlotsSpent:ten.state.spellSlotsSpent.map((_,i)=>i===0||i===14),wildShape:{remaining:1,activeShapeId:'ape'},naturalRecoverySlotsUsed:true};
  const eleven=advanceDruidToLevelEleven(ten.input,spent,eleventh);
  const before=calculateDruid(ten.input),after=calculateDruid(eleven.input);
  expect(after).toMatchObject({level:11,proficiencyBonus:4,slotCount:16,preparedCount:16,cantripCount:5,wildShapeMaximum:3});
  expect(after.maximumHitPoints-before.maximumHitPoints).toBe(6+after.abilityModifiers.constitution+1);
  expect(after.maximumHitPoints-eleven.state.hitPointsCurrent).toBe(4);
  expect(eleven.state.spellSlotsSpent).toEqual([...spent.spellSlotsSpent,false]);
  expect(eleven.state.wildShape).toEqual(spent.wildShape);
  expect(Array.from({length:16},(_,i)=>druidSlotLevel(11,i))).toEqual([1,1,1,1,2,2,2,3,3,3,4,4,4,5,5,6]);
  const loaded=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(eleven.input,eleven.state))));
  const down=lowerDruidToLevelTen(loaded.input,loaded.druidState);
  expect(JSON.parse(JSON.stringify(down.input))).toEqual(JSON.parse(JSON.stringify(ten.input)));
  expect(down.state).toEqual(spent);
 });
 it('completa los diez conjuros SRD de nivel 6 sin duplicar fichas',()=>{
  const ids=['conjure_fey','find_the_path','flesh_to_stone','heal','heroes_feast','move_earth','sunbeam','transport_via_plants','wall_of_thorns','wind_walk'];
  expect(DRUID_SPELL_RULES.filter(rule=>rule.level===6).map(rule=>rule.id).sort()).toEqual(ids.sort());
  expect(new Set(SHARED_SPELL_RULES.map(rule=>rule.id)).size).toBe(SHARED_SPELL_RULES.length);
  for(const rule of DRUID_SIXTH_LEVEL_NEW_RULES)expect(sharedSpellRule(rule.id)).toBe(rule);
  expect(sharedSpellRule('conjure_fey')).toMatchObject({attack:true,rolls:[{label:'Daño psíquico',formula:'3d12'}]});
  expect(sharedSpellRule('heal')?.rolls).toEqual([]);
 });
 it('recupera seis niveles combinados, pero nunca una ranura de nivel 6',()=>{
  const eleven=advanceDruidToLevelEleven(ten.input,ten.state,eleventh);
  const spent={...eleven.state,spellSlotsSpent:eleven.state.spellSlotsSpent.map(()=>true)};
  expect(()=>druidNaturalRecoveryRestoreSlots(eleven.input,spent,[15])).toThrow(/nivel 6 o superior/);
  expect(()=>druidNaturalRecoveryRestoreSlots(eleven.input,spent,[13,4])).toThrow(/6/);
  const recovered=druidNaturalRecoveryRestoreSlots(eleven.input,spent,[13,0]);
  expect(recovered.spellSlotsSpent[13]).toBe(false);expect(recovered.spellSlotsSpent[0]).toBe(false);expect(recovered.spellSlotsSpent[15]).toBe(true);
  expect(recovered.naturalRecoverySlotsUsed).toBe(true);
  expect(()=>druidNaturalRecoveryRestoreSlots(eleven.input,recovered,[1])).toThrow();
  expect(longRestDruid(eleven.input,recovered).spellSlotsSpent.every(spent=>!spent)).toBe(true);
 });
 it('permite gastar la ranura de nivel 6 en Resurgimiento salvaje y mantiene las concesiones del círculo',()=>{
  const eleven=advanceDruidToLevelEleven(ten.input,ten.state,eleventh);
  const state={...eleven.state,wildShape:{remaining:0,activeShapeId:null}};
  const resurge=druidResurgeWildShapeFromSlot(eleven.input,state,15);
  expect(resurge.wildShape.remaining).toBe(1);expect(resurge.spellSlotsSpent[15]).toBe(true);
  for(const land of DRUID_LANDS)expect(circleLandSpellIds(land,11)).toEqual(circleLandSpellIds(land,10));
 });
 it('escala trucos sin multiplicar el modificador de Sabiduría ni el daño base de conjuros de nivel',()=>{
  const eleven=advanceDruidToLevelEleven(ten.input,ten.state,eleventh);
  expect(spellDiceForCharacter('1d8',true,10)).toBe('2d8');
  expect(spellDiceForCharacter('1d8',true,11)).toBe('3d8');
  expect(spellDiceForCharacter('3d12',false,11)).toBe('3d12');
  const wis=calculateDruid(eleven.input).abilityModifiers.wisdom;
  expect(druidCantripDamageBonus(eleven.input,'produce_flame',wis)).toBe(wis);
  expect(druidCantripDamageBonus(eleven.input,'conjure_fey',wis)).toBe(0);
 });
 it('rechaza preparaciones insuficientes, d8 fuera de rango y magia de nivel 6 en nivel 10',()=>{
  expect(()=>advanceDruidToLevelEleven(ten.input,ten.state,{...eleventh,preparedIds:ten.input.preparedIds})).toThrow(/16 conjuros/);
  expect(()=>advanceDruidToLevelEleven(ten.input,ten.state,{...eleventh,level11HitDieRoll:9})).toThrow(/nivel 11/);
  expect(()=>calculateDruid({...ten.input,preparedIds:[...ten.input.preparedIds.slice(1),'heal']})).toThrow(/Selección de conjuros/);
 });
});
