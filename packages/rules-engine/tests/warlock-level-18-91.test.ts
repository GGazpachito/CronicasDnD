import {describe,expect,it} from 'vitest';
import {calculateWarlockOne,initialWarlockOneState,makeWarlockCharacterSnapshot,validateWarlockCharacterSnapshot,spendWarlockMysticArcanum6,spendWarlockMysticArcanum7,spendWarlockMysticArcanum8,spendWarlockMysticArcanum9,spendWarlockHurlThroughHell,toggleWarlockPactSlot,warlockPactSlots} from '../src/warlock';
import {advanceWarlockToLevelTwo,advanceWarlockToLevelThree,advanceWarlockToLevelFour,advanceWarlockToLevelFive,advanceWarlockToLevelSix,advanceWarlockToLevelSeven,advanceWarlockToLevelEight,advanceWarlockToLevelNine,advanceWarlockToLevelTen,advanceWarlockToLevelEleven,advanceWarlockToLevelTwelve,advanceWarlockToLevelThirteen,advanceWarlockToLevelFourteen,advanceWarlockToLevelFifteen,advanceWarlockToLevelSixteen,advanceWarlockToLevelSeventeen,advanceWarlockToLevelEighteen,previewWarlockLevelDown} from '../src/warlock-level-up';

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

const l17=advanceWarlockToLevelSeventeen(l16.input,l16.state,choice17);
const choices18={
 invocations:[...l17.input.invocations,'devils_sight' as const],
 cantripIds:l17.input.cantripIds,preparedIds:l17.input.preparedIds,
 mysticArcanum6Id:'eyebite' as const,mysticArcanum7Id:'forcecage' as const,
 mysticArcanum8Id:'glibness' as const,mysticArcanum9Id:'foresight' as const,level18HitDieRoll:5,
};

describe('Actualización 91: Brujo Infernal nivel 18 · SRD 5.2.1',()=>{
 it('aprende diez invocaciones y mantiene el resto de la progresión',()=>{
  const next=advanceWarlockToLevelEighteen(l17.input,l17.state,choices18);
  const sheet=calculateWarlockOne(next.input,next.state);
  expect(sheet.level).toBe(18);
  expect(sheet.proficiencyBonus).toBe(6);
  expect(next.input.invocations).toHaveLength(10);
  expect(next.input.cantripIds).toHaveLength(4);
  expect(next.input.preparedIds).toHaveLength(14);
  expect(warlockPactSlots(next.state,18)).toHaveLength(4);
  expect(next.input.mysticArcanum9Id).toBe('foresight');
  expect(sheet.maximumHitPoints-calculateWarlockOne(l17.input).maximumHitPoints).toBe(10);
 });
 it('conserva el daño, los recursos gastados y los Arcanum anteriores',()=>{
  const oldState=spendWarlockMysticArcanum9(l17.input,toggleWarlockPactSlot({...l17.state,hitPointsCurrent:l17.state.hitPointsCurrent-5},17,3));
  const next=advanceWarlockToLevelEighteen(l17.input,oldState,choices18);
  expect(next.state.hitPointsCurrent).toBe(calculateWarlockOne(next.input).maximumHitPoints-11);
  expect(next.state.fourthPactSlotSpent).toBe(true);
  expect(next.state.mysticArcanum9Used).toBe(true);
  expect(next.state.mysticArcanum8Used).toBe(true);
 });
 it('permite sustituir una invocación, un truco, un preparado y un Arcanum',()=>{
  const next=advanceWarlockToLevelEighteen(l17.input,l17.state,{
   ...choices18,invocations:l17.input.invocations.filter(id=>id!=='eldritch_spear').concat(['devils_sight','armor_of_shadows']),
   cantripIds:l17.input.cantripIds.map(id=>id==='prestidigitation'?'minor_illusion':id),
   preparedIds:l17.input.preparedIds.map(id=>id==='dream'?'dispel_magic':id),
   mysticArcanum9Id:'gate',
  });
  expect(next.input.invocations).toContain('armor_of_shadows');
  expect(next.input.cantripIds).toContain('minor_illusion');
  expect(next.input.mysticArcanum9Id).toBe('gate');
 });
 it('rechaza 9 invocaciones, dos sustituciones y dependencias rotas',()=>{
  expect(()=>advanceWarlockToLevelEighteen(l17.input,l17.state,{...choices18,invocations:l17.input.invocations})).toThrow(/diez/);
  expect(()=>advanceWarlockToLevelEighteen(l17.input,l17.state,{...choices18,invocations:l17.input.invocations.filter(id=>!['pact_of_blade','eldritch_spear'].includes(id)).concat(['devils_sight','armor_of_shadows','eldritch_mind'])})).toThrow();
  expect(()=>advanceWarlockToLevelEighteen(l17.input,l17.state,{...choices18,invocations:l17.input.invocations.filter(id=>id!=='pact_of_blade').concat(['devils_sight','armor_of_shadows'])})).toThrow(/prerrequisitos/);
 });
 it('valida límites de d8, Arcanum y estado prematuro',()=>{
  expect(()=>advanceWarlockToLevelEighteen(l17.input,l17.state,{...choices18,level18HitDieRoll:9})).toThrow(/dado/);
  expect(()=>advanceWarlockToLevelEighteen(l17.input,l17.state,{...choices18,mysticArcanum6Id:'true_seeing',mysticArcanum7Id:'plane_shift'})).toThrow(/Arcanum/);
  expect(()=>makeWarlockCharacterSnapshot({...l17.input,level18HitDieRoll:5},l17.state)).toThrow(/prematuros/);
 });
 it('persiste y revierte 18→17 sin perder estado ni alterar el nivel anterior',()=>{
  const next=advanceWarlockToLevelEighteen(l17.input,l17.state,choices18);
  const spentState=toggleWarlockPactSlot(next.state,18,3);
  const saved=validateWarlockCharacterSnapshot(JSON.parse(JSON.stringify(makeWarlockCharacterSnapshot(next.input,spentState))));
  expect(saved.input.level18History?.invocations).toHaveLength(9);
  const down=previewWarlockLevelDown(saved.input,saved.warlockState);
  expect(down.toLevel).toBe(17);
  expect(down.snapshot.input).toEqual(JSON.parse(JSON.stringify(makeWarlockCharacterSnapshot(l17.input,l17.state).input)));
  expect(down.snapshot.warlockState.fourthPactSlotSpent).toBe(true);
  expect(down.snapshot.warlockState.mysticArcanum8Used).toBe(true);
  expect(down.snapshot.warlockState.hitPointsCurrent).toBe(l17.state.hitPointsCurrent);
 },20000);
});
