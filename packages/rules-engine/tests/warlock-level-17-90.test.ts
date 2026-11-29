import {describe,expect,it} from 'vitest';
import {calculateWarlockOne,initialWarlockOneState,makeWarlockCharacterSnapshot,validateWarlockCharacterSnapshot,spendWarlockMysticArcanum6,spendWarlockMysticArcanum7,spendWarlockMysticArcanum8,spendWarlockMysticArcanum9,warlockMagicalCunning,warlockShortRest,warlockLongRest,toggleWarlockPactSlot,spendWarlockHurlThroughHell,warlockPactSlots} from '../src/warlock';
import {advanceWarlockToLevelTwo,advanceWarlockToLevelThree,advanceWarlockToLevelFour,advanceWarlockToLevelFive,advanceWarlockToLevelSix,advanceWarlockToLevelSeven,advanceWarlockToLevelEight,advanceWarlockToLevelNine,advanceWarlockToLevelTen,advanceWarlockToLevelEleven,advanceWarlockToLevelTwelve,advanceWarlockToLevelThirteen,advanceWarlockToLevelFourteen,advanceWarlockToLevelFifteen,advanceWarlockToLevelSixteen,advanceWarlockToLevelSeventeen,previewWarlockLevelDown} from '../src/warlock-level-up';
import {WARLOCK_LEVEL_NINE_SPELLS,warlockSpellRule} from '../src/warlock-spells';
import {SHARED_CLASS_SPELL_LISTS} from '../src/shared-spell-catalog';
import {collectWarlockTraits} from '../src/warlock-traits';

const initial={classId:'warlock' as const,level:1 as const,name:'Bruja nivel dieciséis',background:'acolyte' as const,species:'dwarf' as const,
 assignedAbilities:{strength:8,dexterity:14,constitution:13,intelligence:10,wisdom:12,charisma:15},increaseMode:'two_plus_one' as const,
 plusTwoAbility:'charisma' as const,plusOneAbility:'wisdom' as const,warlockSkills:['arcana','deception'] as const,equipmentChoice:'equipment' as const,
 cantripIds:['eldritch_blast','prestidigitation'],preparedIds:['hex','charm_person'],invocations:['pact_of_blade'] as const,pactWeaponId:'sickle' as const};
const l2=advanceWarlockToLevelTwo(initial,initialWarlockOneState(initial),{invocations:['pact_of_blade','agonizing_blast','eldritch_spear'],cantripIds:initial.cantripIds,preparedIds:['hex','charm_person','unseen_servant'],level2HitDieRoll:5});
const l3=advanceWarlockToLevelThree(l2.input,l2.state,{subclassId:'fiend',invocations:l2.input.invocations,cantripIds:l2.input.cantripIds,preparedIds:[...l2.input.preparedIds,'misty_step'],level3HitDieRoll:5});
const l4=advanceWarlockToLevelFour(l3.input,l3.state,{invocations:l3.input.invocations,cantripIds:[...l3.input.cantripIds,'chill_touch'],preparedIds:[...l3.input.preparedIds,'hold_person'],level4HitDieRoll:5,level4Improvement:{mode:'plus_two',first:'charisma'}});
const l5=advanceWarlockToLevelFive(l4.input,l4.state,{invocations:['pact_of_blade','agonizing_blast','eldritch_spear','thirsting_blade','eldritch_smite'],cantripIds:l4.input.cantripIds,preparedIds:[...l4.input.preparedIds,'counterspell'],level5HitDieRoll:5});
const l6=advanceWarlockToLevelSix(l5.input,l5.state,{invocations:l5.input.invocations,cantripIds:l5.input.cantripIds,preparedIds:[...l5.input.preparedIds,'fly'],level6HitDieRoll:5});
const l7=advanceWarlockToLevelSeven(l6.input,l6.state,{invocations:[...l6.input.invocations,'whispers_of_the_grave'],cantripIds:l6.input.cantripIds,preparedIds:[...l6.input.preparedIds,'blight'],level7HitDieRoll:5});
const l8=advanceWarlockToLevelEight(l7.input,l7.state,{invocations:l7.input.invocations,cantripIds:l7.input.cantripIds,preparedIds:[...l7.input.preparedIds,'banishment'],level8HitDieRoll:5,level8Improvement:{mode:'two_ones',first:'charisma',second:'constitution'}});
const l9=advanceWarlockToLevelNine(l8.input,l8.state,{invocations:[...l8.input.invocations,'lifedrinker'],cantripIds:l8.input.cantripIds,preparedIds:[...l8.input.preparedIds,'hold_monster'],level9HitDieRoll:5});
const l10=advanceWarlockToLevelTen(l9.input,l9.state,{invocations:l9.input.invocations,cantripIds:[...l9.input.cantripIds,'mage_hand'],preparedIds:l9.input.preparedIds,level10HitDieRoll:5});
const l11=advanceWarlockToLevelEleven(l10.input,l10.state,{invocations:l10.input.invocations,cantripIds:l10.input.cantripIds,preparedIds:[...l10.input.preparedIds,'ray_of_enfeeblement'],mysticArcanum6Id:'eyebite',level11HitDieRoll:5});
const l12=advanceWarlockToLevelTwelve(l11.input,l11.state,{invocations:[...l11.input.invocations,'devouring_blade'],cantripIds:l11.input.cantripIds,preparedIds:l11.input.preparedIds,mysticArcanum6Id:'eyebite',level12HitDieRoll:5,level12Improvement:{mode:'plus_two',first:'constitution'}});
const l13=advanceWarlockToLevelThirteen(l12.input,l12.state,{invocations:l12.input.invocations,cantripIds:l12.input.cantripIds,preparedIds:[...l12.input.preparedIds,'dimension_door'],mysticArcanum6Id:'eyebite',mysticArcanum7Id:'forcecage',level13HitDieRoll:5});
const l14=advanceWarlockToLevelFourteen(l13.input,l13.state,{invocations:l13.input.invocations,cantripIds:l13.input.cantripIds,preparedIds:l13.input.preparedIds,mysticArcanum6Id:'eyebite',mysticArcanum7Id:'forcecage',level14HitDieRoll:5});
const l15=advanceWarlockToLevelFifteen(l14.input,l14.state,{invocations:[...l14.input.invocations,'witch_sight'],cantripIds:l14.input.cantripIds,preparedIds:[...l14.input.preparedIds,'scrying'],mysticArcanum6Id:'eyebite',mysticArcanum7Id:'forcecage',mysticArcanum8Id:'glibness',level15HitDieRoll:5});
const spent={...spendWarlockMysticArcanum8(l15.input,spendWarlockHurlThroughHell(l15.input,spendWarlockMysticArcanum7(l15.input,spendWarlockMysticArcanum6(l15.input,l15.state)))),hitPointsCurrent:l15.state.hitPointsCurrent-6,pactSlotSpent:true};
const choices={invocations:l15.input.invocations,cantripIds:l15.input.cantripIds,preparedIds:l15.input.preparedIds,mysticArcanum6Id:'eyebite' as const,mysticArcanum7Id:'forcecage' as const,mysticArcanum8Id:'glibness' as const,level16Improvement:{mode:'plus_two' as const,first:'constitution' as const},level16HitDieRoll:5};


const l16=advanceWarlockToLevelSixteen(l15.input,spent,choices);
const choice17={invocations:l16.input.invocations,cantripIds:l16.input.cantripIds,preparedIds:[...l16.input.preparedIds,'dream'],
 mysticArcanum6Id:'eyebite' as const,mysticArcanum7Id:'forcecage' as const,mysticArcanum8Id:'glibness' as const,
 mysticArcanum9Id:'foresight' as const,level17HitDieRoll:5};

describe('Actualización 90: Brujo Infernal nivel 17 · SRD 5.2.1',()=>{
 it('aumenta competencia a +6, preparados a 14 y Pacto a cuatro ranuras de nivel 5',()=>{
  const next=advanceWarlockToLevelSeventeen(l16.input,l16.state,choice17);
  const sheet=calculateWarlockOne(next.input,next.state);
  expect(sheet.level).toBe(17);
  expect(sheet.proficiencyBonus).toBe(6);
  expect(next.input.preparedIds).toHaveLength(14);
  expect(next.input.invocations).toHaveLength(9);
  expect(next.input.cantripIds).toHaveLength(4);
  expect(warlockPactSlots(next.state,17)).toEqual([true,false,false,false]);
  expect(next.state.fourthPactSlotSpent).toBe(false);
  expect(sheet.maximumHitPoints-calculateWarlockOne(l16.input).maximumHitPoints).toBe(10);
  expect(next.state.hitPointsCurrent).toBe(l16.state.hitPointsCurrent+10);
  expect(collectWarlockTraits(next.input,sheet).traits).toContainEqual(expect.objectContaining({id:'warlock:mystic_arcanum_9'}));
 });
 it('ofrece los siete Arcanum de nivel 9 del SRD y los consulta desde catálogo común',()=>{
  expect(WARLOCK_LEVEL_NINE_SPELLS).toHaveLength(7);
  for(const spell of WARLOCK_LEVEL_NINE_SPELLS){
   expect(warlockSpellRule(spell.id)?.level).toBe(9);
   expect(SHARED_CLASS_SPELL_LISTS.find(entry=>entry.id==='warlock')?.spellIds).toContain(spell.id);
  }
  expect(WARLOCK_LEVEL_NINE_SPELLS.map(s=>s.id)).toContain('foresight');
 });
 it('marca gasto de Arcanum 9 separado de Arcanum 6/7/8 y lo recupera solo a descanso largo',()=>{
  const next=advanceWarlockToLevelSeventeen(l16.input,l16.state,choice17);
  const used=spendWarlockMysticArcanum9(next.input,next.state);
  expect(used.mysticArcanum9Used).toBe(true);
  expect(used.mysticArcanum8Used).toBe(true);
  expect(()=>spendWarlockMysticArcanum9(next.input,used)).toThrow();
  expect(warlockShortRest(used).mysticArcanum9Used).toBe(true);
  expect(warlockLongRest(used,calculateWarlockOne(next.input).maximumHitPoints,false).mysticArcanum9Used).toBe(false);
 });
 it('la cuarta ranura es independiente, la recupera el descanso y Astucia mágica recupera solo dos',()=>{
  const next=advanceWarlockToLevelSeventeen(l16.input,l16.state,choice17);
  const state={...next.state,pactSlotSpent:true,secondPactSlotSpent:true,thirdPactSlotSpent:true,fourthPactSlotSpent:true};
  expect(warlockPactSlots(state,17)).toEqual([true,true,true,true]);
  expect(warlockPactSlots(toggleWarlockPactSlot(state,17,3),17)).toEqual([true,true,true,false]);
  const recovered=warlockMagicalCunning(state,17);
  expect(warlockPactSlots(recovered,17).filter(spent=>!spent)).toHaveLength(2);
  expect(recovered.magicalCunningUsed).toBe(true);
  expect(warlockPactSlots(warlockShortRest(state),17)).toEqual([false,false,false,false]);
  expect(()=>toggleWarlockPactSlot(state,16,3)).toThrow();
 });
 it('admite un cambio de invocación, truco y un único Arcanum anterior sin reponer sus usos',()=>{
  const changed=advanceWarlockToLevelSeventeen(l16.input,l16.state,{...choice17,
   invocations:l16.input.invocations.map(id=>id==='eldritch_spear'?'devils_sight':id),
   cantripIds:l16.input.cantripIds.map(id=>id==='prestidigitation'?'minor_illusion':id),
   mysticArcanum6Id:'true_seeing',mysticArcanum9Id:'gate',
  });
  expect(changed.input.invocations).toContain('devils_sight');
  expect(changed.input.cantripIds).toContain('minor_illusion');
  expect(changed.input.mysticArcanum6Id).toBe('true_seeing');
  expect(changed.input.mysticArcanum9Id).toBe('gate');
  expect(changed.state.mysticArcanum6Used).toBe(true);
  expect(changed.state.mysticArcanum9Used).toBe(false);
 });
 it('rechaza Arcanum ajeno, demasiados cambios y un dado fuera de rango',()=>{
  expect(()=>advanceWarlockToLevelSeventeen(l16.input,l16.state,{...choice17,level17HitDieRoll:9})).toThrow(/dado/);
  expect(()=>advanceWarlockToLevelSeventeen(l16.input,l16.state,{...choice17,mysticArcanum9Id:'meteor_swarm' as never})).toThrow(/Arcanum/);
  expect(()=>advanceWarlockToLevelSeventeen(l16.input,l16.state,{...choice17,preparedIds:choice17.preparedIds.slice(0,13)})).toThrow(/catorce/);
  expect(()=>advanceWarlockToLevelSeventeen(l16.input,l16.state,{...choice17,mysticArcanum6Id:'true_seeing',mysticArcanum7Id:'plane_shift'})).toThrow(/Solo puedes sustituir/);
  expect(()=>makeWarlockCharacterSnapshot({...l16.input,mysticArcanum9Id:'foresight'},l16.state)).toThrow(/prematuros/);
 });
 it('persiste snapshot con nuevos recursos y deshace 17→16 sin perder estado previo',()=>{
  const next=advanceWarlockToLevelSeventeen(l16.input,l16.state,choice17);
  const used=spendWarlockMysticArcanum9(next.input,toggleWarlockPactSlot(next.state,17,3));
  const saved=validateWarlockCharacterSnapshot(JSON.parse(JSON.stringify(makeWarlockCharacterSnapshot(next.input,used))));
  expect(saved.warlockState.mysticArcanum9Used).toBe(true);
  expect(saved.warlockState.fourthPactSlotSpent).toBe(true);
  const back=previewWarlockLevelDown(saved.input,saved.warlockState);
  expect(back.toLevel).toBe(16);
  expect(back.snapshot.input).toEqual(JSON.parse(JSON.stringify(makeWarlockCharacterSnapshot(l16.input,l16.state).input)));
  expect(back.snapshot.warlockState.hitPointsCurrent).toBe(l16.state.hitPointsCurrent);
  expect(warlockPactSlots(back.snapshot.warlockState,16)).toEqual(warlockPactSlots(l16.state,16));
  expect(back.snapshot.warlockState.mysticArcanum8Used).toBe(true);
  expect(back.snapshot.warlockState.mysticArcanum9Used).toBe(undefined);
 });
});
