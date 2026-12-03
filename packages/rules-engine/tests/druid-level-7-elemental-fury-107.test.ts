import {describe,expect,it} from 'vitest';
import {DRUID_SPELL_RULES,SHARED_SPELL_RULES,SHARED_CLASS_SPELL_LISTS,sharedSpellRule} from '../src/shared-spell-catalog';
import {circleLandSpellIds,DRUID_LANDS} from '../src/druid-circle-land';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,advanceDruidToLevelSix,advanceDruidToLevelSeven,lowerDruidToLevelSix,druidCantripDamageBonus,druidSlotLevel,calculateDruid,druidNaturalRecoveryFreeCast,druidNaturalRecoveryRestoreSlots,DRUID_DEFAULT_FORMS,initialDruidState,longRestDruid,makeDruidSnapshot,validateDruidSnapshot,wildShapeLimits,type GuidedDruidInput} from '../src/druid';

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
describe('Paso 107 · Druida 7 y Furia elemental',()=>{
 it('conserva recursos, añade un preparado, d8 y una ranura de nivel 4',()=>{
  const spent={...six.state,hitPointsCurrent:six.state.hitPointsCurrent-4,spellSlotsSpent:[true,false,false,false,true,false,false,true,false,false],wildShape:{remaining:1,activeShapeId:'ape'},naturalRecoverySlotsUsed:true,naturalRecoveryFreeCastUsed:true};
  const seven=advanceDruidToLevelSeven(six.input,spent,choices);
  const before=calculateDruid(six.input),after=calculateDruid(seven.input);
  expect(after).toMatchObject({level:7,proficiencyBonus:3,slotCount:11,preparedCount:11,cantripCount:4,wildShapeMaximum:3});
  expect(after.features).toContain('Furia elemental');
  expect(after.maximumHitPoints-before.maximumHitPoints).toBe(6+after.abilityModifiers.constitution+1);
  expect(after.maximumHitPoints-seven.state.hitPointsCurrent).toBe(4);
  expect(seven.state.spellSlotsSpent).toEqual([...spent.spellSlotsSpent,false]);
  expect(seven.state.wildShape).toEqual(spent.wildShape);
  expect(seven.state.naturalRecoverySlotsUsed).toBe(true);
  expect(seven.state.naturalRecoveryFreeCastUsed).toBe(true);
  expect(wildShapeLimits(7)).toEqual(wildShapeLimits(6));
  const loaded=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(seven.input,seven.state))));
  expect(loaded.input.elementalFury).toBe('potent_spellcasting');
  const down=lowerDruidToLevelSix(loaded.input,loaded.druidState);
  expect(JSON.parse(JSON.stringify(down.input))).toEqual(JSON.parse(JSON.stringify(six.input)));
  expect(down.state).toEqual(spent);
 });
 it('las 18 fichas de nivel 4 existen una sola vez; los cuatro terrenos reciben el quinto conjuro',()=>{
  const ids=['blight','charm_monster','confusion','conjure_minor_elementals','conjure_woodland_beings','control_water','divination','dominate_beast','fire_shield','freedom_of_movement','giant_insect','hallucinatory_terrain','ice_storm','locate_creature','polymorph','stone_shape','stoneskin','wall_of_fire'];
  expect(DRUID_SPELL_RULES.filter(rule=>rule.level===4).map(rule=>rule.id).sort()).toEqual(ids.sort());
  for(const id of ids)expect(SHARED_SPELL_RULES.filter(rule=>rule.id===id)).toHaveLength(1);
  for(const land of DRUID_LANDS){
   expect(circleLandSpellIds(land,6)).toHaveLength(4);
   expect(circleLandSpellIds(land,7)).toHaveLength(5);
   expect(sharedSpellRule(circleLandSpellIds(land,7)[4]!)?.level).toBe(4);
   expect(SHARED_CLASS_SPELL_LISTS.find(list=>list.id===`land_${land}`)?.spellIds).toEqual(circleLandSpellIds(land,9));
  }
 });
 it('Lanzamiento potente solo modifica trucos de clase, incluido el truco del terreno',()=>{
  const seven=advanceDruidToLevelSeven(six.input,six.state,choices);
  expect(druidCantripDamageBonus(seven.input,'produce_flame',4)).toBe(4);
  expect(druidCantripDamageBonus(seven.input,'fire_bolt',4)).toBe(4);
  expect(druidCantripDamageBonus(seven.input,'fire_bolt',-1)).toBe(-1);
  expect(druidCantripDamageBonus(seven.input,'eldritch_blast',4)).toBe(0);
  expect(druidCantripDamageBonus(seven.input,'blight',4)).toBe(0);
  expect(druidCantripDamageBonus(six.input,'produce_flame',4)).toBe(0);
  const strike=advanceDruidToLevelSeven(six.input,six.state,{...choices,elementalFury:'primal_strike'});
  expect(druidCantripDamageBonus(strike.input,'produce_flame',4)).toBe(0);
 });
 it('Recuperación natural distingue la ranura de nivel 4 y acepta suma cuatro, no cinco',()=>{
  const seven=advanceDruidToLevelSeven(six.input,six.state,choices);
  expect(Array.from({length:11},(_,i)=>druidSlotLevel(7,i))).toEqual([1,1,1,1,2,2,2,3,3,3,4]);
  expect(()=>druidSlotLevel(6,10)).toThrow(/Índice/);
  const spent={...seven.state,spellSlotsSpent:Array.from({length:11},()=>true)};
  expect(()=>druidNaturalRecoveryRestoreSlots(seven.input,spent,[10,0])).toThrow(/superar 4/);
  expect(druidNaturalRecoveryRestoreSlots(seven.input,spent,[10]).spellSlotsSpent[10]).toBe(false);
  expect(druidNaturalRecoveryRestoreSlots(seven.input,spent,[7,0]).spellSlotsSpent[7]).toBe(false);
  const free=druidNaturalRecoveryFreeCast(seven.input,spent,'blight');
  expect(free.spellSlotsSpent).toEqual(spent.spellSlotsSpent);
  expect(longRestDruid(seven.input,free).naturalRecoveryFreeCastUsed).toBe(false);
 });
 it('rechaza selección prematura, tirada fuera del d8 y repertorio incorrecto',()=>{
  expect(()=>calculateDruid({...six.input,elementalFury:'primal_strike'})).toThrow(/nivel 7/);
  expect(()=>advanceDruidToLevelSeven(six.input,six.state,{...choices,level7HitDieRoll:9})).toThrow(/nivel 7/);
  expect(()=>advanceDruidToLevelSeven(six.input,six.state,{...choices,preparedIds:six.input.preparedIds})).toThrow(/11 conjuros/);
 });
});
