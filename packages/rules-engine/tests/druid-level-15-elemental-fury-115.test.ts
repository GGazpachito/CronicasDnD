import {describe,expect,it} from 'vitest';
import {DRUID_SPELL_RULES,SHARED_SPELL_RULES,sharedSpellRule} from '../src/shared-spell-catalog';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,advanceDruidToLevelSix,advanceDruidToLevelSeven,advanceDruidToLevelEight,advanceDruidToLevelNine,advanceDruidToLevelTen,advanceDruidToLevelEleven,advanceDruidToLevelTwelve,advanceDruidToLevelThirteen,advanceDruidToLevelFourteen,advanceDruidToLevelFifteen,lowerDruidToLevelFourteen,updateDruidSanctuary,druidSanctuaryCoverBonus,druidSlotLevel,druidNaturalRecoveryRestoreSlots,druidResurgeWildShapeFromSlot,druidPrimalStrikeDice,druidCantripDamageBonus,druidCantripImprovedRange,calculateDruid,DRUID_DEFAULT_FORMS,initialDruidState,makeDruidSnapshot,validateDruidSnapshot,type GuidedDruidInput} from '../src/druid';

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

describe('Paso 115 · Druida 15',()=>{
 it('añade un d8, un preparado y una ranura de nivel 8; conserva recursos y santuario',()=>{
  const active=updateDruidSanctuary(fourteen.input,fourteen.state,'activate');
  const spent={...updateDruidSanctuary(fourteen.input,active,'enter'),hitPointsCurrent:fourteen.state.hitPointsCurrent-4,spellSlotsSpent:fourteen.state.spellSlotsSpent.map((_,i)=>i===0||i===16),naturalRecoverySlotsUsed:true};
  const next=advanceDruidToLevelFifteen(fourteen.input,spent,choices15);
  const before=calculateDruid(fourteen.input),after=calculateDruid(next.input);
  expect(after).toMatchObject({level:15,proficiencyBonus:5,slotCount:18,preparedCount:18,cantripCount:5,wildShapeMaximum:3});
  expect(after.maximumHitPoints-before.maximumHitPoints).toBe(6+after.abilityModifiers.constitution+1);
  expect(after.maximumHitPoints-next.state.hitPointsCurrent).toBe(4);
  expect(after.features).toContain('Furia elemental mejorada');
  expect(next.state.spellSlotsSpent).toEqual([...spent.spellSlotsSpent,false]);
  expect(druidSlotLevel(15,17)).toBe(8);expect(()=>druidSlotLevel(14,17)).toThrow();
  expect(druidSanctuaryCoverBonus(next.input,next.state)).toBe(2);
  const saved=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(next.input,next.state))));
  expect(saved.input.level).toBe(15);expect(saved.druidState).toEqual(next.state);
  const down=lowerDruidToLevelFourteen(next.input,{...next.state,spellSlotsSpent:next.state.spellSlotsSpent.map((v,i)=>i===17||v)});
  expect(JSON.parse(JSON.stringify(down.input))).toEqual(JSON.parse(JSON.stringify(fourteen.input)));
  expect(down.state).toEqual(spent);
 });
 it('valida el historial, el dado y el límite de preparados de nivel 15',()=>{
  expect(()=>calculateDruid({...fourteen.input,level15HitDieRoll:5})).toThrow(/nivel 15/);
  expect(()=>advanceDruidToLevelFifteen(fourteen.input,fourteen.state,{...choices15,level15HitDieRoll:9})).toThrow(/nivel 15/);
  expect(()=>advanceDruidToLevelFifteen(fourteen.input,fourteen.state,{...choices15,preparedIds:choices15.preparedIds.slice(1)})).toThrow(/18/);
  expect(()=>calculateDruid({...fifteen.input,previousLevel14PreparedIds:[...fourteen.input.preparedIds.slice(1),'tsunami']})).toThrow(/Selección de conjuros/);
 });
 it('escala Golpe primigenio a dos dados, cuatro en crítico, sin modificar el nivel 14',()=>{
  expect(druidPrimalStrikeDice(6)).toBe(0);expect(druidPrimalStrikeDice(14)).toBe(1);expect(druidPrimalStrikeDice(14,true)).toBe(2);
  expect(druidPrimalStrikeDice(15)).toBe(2);expect(druidPrimalStrikeDice(15,true)).toBe(4);
 });
 it('amplía solo el alcance elegible de trucos de clase o terreno, manteniendo el daño de Sabiduría',()=>{
  expect(druidCantripImprovedRange(fifteen.input,'starry_wisp')).toBe(360);
  expect(druidCantripImprovedRange(fifteen.input,'message')).toBe(420);
  expect(druidCantripImprovedRange(fifteen.input,'fire_bolt')).toBe(420);
  expect(druidCantripImprovedRange(fifteen.input,'shillelagh')).toBeUndefined();
  expect(druidCantripImprovedRange(fifteen.input,'guidance')).toBeUndefined();
  expect(druidCantripImprovedRange(fifteen.input,'magic_missile')).toBeUndefined();
  expect(druidCantripImprovedRange({...fifteen.input,elementalFury:'primal_strike'},'starry_wisp')).toBeUndefined();
  expect(druidCantripImprovedRange({...fifteen.input,level:14},'starry_wisp')).toBeUndefined();
  expect(druidCantripImprovedRange({...fifteen.input,circleLand:'polar'},'fire_bolt')).toBeUndefined();
  expect(druidCantripDamageBonus(fifteen.input,'starry_wisp',4)).toBe(4);
  expect(sharedSpellRule('starry_wisp')?.range).toBe('60 pies');
 });
 it('completa ocho conjuros de nivel 8, sin duplicados y con dados independientes de Tsunami',()=>{
  const ids=['animal_shapes','antipathy_sympathy','befuddlement','control_weather','earthquake','incendiary_cloud','sunburst','tsunami'];
  expect(DRUID_SPELL_RULES.filter(rule=>rule.level===8).map(rule=>rule.id).sort()).toEqual([...ids].sort());
  for(const id of ids)expect(SHARED_SPELL_RULES.filter(rule=>rule.id===id)).toHaveLength(1);
  expect(sharedSpellRule('tsunami')?.rolls.map(roll=>roll.formula)).toEqual(['6d10','5d10','4d10','3d10','2d10','1d10']);
  expect(sharedSpellRule('earthquake')?.rolls.map(roll=>roll.formula)).toEqual(['1d6','1d10']);
 });
 it('Recuperación natural admite ocho niveles combinados pero excluye ranuras de nivel 6+; Resurgimiento puede gastar nivel 8',()=>{
  const spent={...fifteen.state,spellSlotsSpent:fifteen.state.spellSlotsSpent.map(()=>true),naturalRecoverySlotsUsed:false};
  const restored=druidNaturalRecoveryRestoreSlots(fifteen.input,spent,[13,7]);
  expect(restored.spellSlotsSpent[13]).toBe(false);expect(restored.spellSlotsSpent[7]).toBe(false);
  expect(()=>druidNaturalRecoveryRestoreSlots(fifteen.input,spent,[13,10])).toThrow(/8/);
  expect(()=>druidNaturalRecoveryRestoreSlots(fifteen.input,spent,[17])).toThrow(/nivel 6/);
  const result=druidResurgeWildShapeFromSlot(fifteen.input,{...fifteen.state,wildShape:{remaining:0,activeShapeId:null}},17);
  expect(result.wildShape.remaining).toBe(1);expect(result.spellSlotsSpent[17]).toBe(true);
 });
});
