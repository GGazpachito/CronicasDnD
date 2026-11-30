import {describe,expect,it} from 'vitest';
import {calculateWarlockOne,initialWarlockOneState,makeWarlockCharacterSnapshot,validateWarlockCharacterSnapshot,spendWarlockMysticArcanum9,toggleWarlockPactSlot,warlockPactSlots,warlockMagicalCunning,warlockLongRest} from '../src/warlock';
import {advanceWarlockToLevelTwo,advanceWarlockToLevelThree,advanceWarlockToLevelFour,advanceWarlockToLevelFive,advanceWarlockToLevelSix,advanceWarlockToLevelSeven,advanceWarlockToLevelEight,advanceWarlockToLevelNine,advanceWarlockToLevelTen,advanceWarlockToLevelEleven,advanceWarlockToLevelTwelve,advanceWarlockToLevelThirteen,advanceWarlockToLevelFourteen,advanceWarlockToLevelFifteen,advanceWarlockToLevelSixteen,advanceWarlockToLevelSeventeen,advanceWarlockToLevelEighteen,advanceWarlockToLevelNineteen,advanceWarlockToLevelTwenty,previewWarlockLevelDown} from '../src/warlock-level-up';
import {collectWarlockTraits} from '../src/warlock-traits';

const initial={classId:'warlock' as const,level:1 as const,name:'Bruja nivel veinte',background:'acolyte' as const,species:'dwarf' as const,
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
const l16=advanceWarlockToLevelSixteen(l15.input,l15.state,{invocations:l15.input.invocations,cantripIds:l15.input.cantripIds,preparedIds:l15.input.preparedIds,mysticArcanum6Id:'eyebite',mysticArcanum7Id:'forcecage',mysticArcanum8Id:'glibness',level16Improvement:{mode:'plus_two',first:'constitution'},level16HitDieRoll:5});
const l17=advanceWarlockToLevelSeventeen(l16.input,l16.state,{invocations:l16.input.invocations,cantripIds:l16.input.cantripIds,preparedIds:[...l16.input.preparedIds,'dream'],mysticArcanum6Id:'eyebite',mysticArcanum7Id:'forcecage',mysticArcanum8Id:'glibness',mysticArcanum9Id:'foresight',level17HitDieRoll:5});
const l18=advanceWarlockToLevelEighteen(l17.input,l17.state,{invocations:[...l17.input.invocations,'devils_sight'],cantripIds:l17.input.cantripIds,preparedIds:l17.input.preparedIds,mysticArcanum6Id:'eyebite',mysticArcanum7Id:'forcecage',mysticArcanum8Id:'glibness',mysticArcanum9Id:'foresight',level18HitDieRoll:5});
const l19=advanceWarlockToLevelNineteen(l18.input,l18.state,{
 invocations:l18.input.invocations,cantripIds:l18.input.cantripIds,preparedIds:[...l18.input.preparedIds,'dispel_magic'],
 mysticArcanum6Id:'eyebite',mysticArcanum7Id:'forcecage',mysticArcanum8Id:'glibness',mysticArcanum9Id:'foresight',
 epicBoon:{id:'truesight',ability:'charisma'},level19HitDieRoll:5,
});
const choices20={invocations:l19.input.invocations,cantripIds:l19.input.cantripIds,preparedIds:l19.input.preparedIds,
 mysticArcanum6Id:'eyebite' as const,mysticArcanum7Id:'forcecage' as const,mysticArcanum8Id:'glibness' as const,
 mysticArcanum9Id:'foresight' as const,level20HitDieRoll:5,
};

describe('Actualización 93: Brujo Infernal nivel 20 · SRD 5.2.1',()=>{
 it('sigue validando los historiales intermedios sin recalcular recursivamente todas las ramas',()=>{
  const {input}=advanceWarlockToLevelTwenty(l19.input,l19.state,choices20);
  expect(calculateWarlockOne(input).level).toBe(20);
  expect(()=>calculateWarlockOne({...input,level4History:{...input.level4History!,preparedIds:[]}})).toThrow();
  expect(()=>calculateWarlockOne({...input,level5History:{...input.level5History!,invocations:[]}})).toThrow();
  expect(()=>calculateWarlockOne({...input,level15History:{...input.level15History!,preparedIds:[]}})).toThrow();
 },15000);
 it('mantiene los repertorios, el beneficio épico y recibe un último d8',()=>{
  const next=advanceWarlockToLevelTwenty(l19.input,l19.state,choices20);
  const sheet=calculateWarlockOne(next.input);
  expect(sheet.level).toBe(20);
  expect(sheet.proficiencyBonus).toBe(6);
  expect(next.input.preparedIds).toHaveLength(15);
  expect(next.input.invocations).toHaveLength(10);
  expect(next.input.cantripIds).toHaveLength(4);
  expect(next.input.epicBoon).toEqual(l19.input.epicBoon);
  expect(next.input.mysticArcanum9Id).toBe('foresight');
  expect(warlockPactSlots(next.state,20)).toHaveLength(4);
  expect(sheet.maximumHitPoints-calculateWarlockOne(l19.input).maximumHitPoints).toBe(10);
  expect(collectWarlockTraits(next.input,sheet).traits.some(t=>t.id==='warlock:eldritch_master')).toBe(true);
 },15000);
 it('Maestro sobrenatural recupera cuatro ranuras, no Arcanum ni usos adicionales',()=>{
  const next=advanceWarlockToLevelTwenty(l19.input,l19.state,choices20);
  const spent=spendWarlockMysticArcanum9(next.input,{...next.state,pactSlotSpent:true,secondPactSlotSpent:true,thirdPactSlotSpent:true,fourthPactSlotSpent:true});
  expect(warlockPactSlots(warlockMagicalCunning(spent,19),19)).toEqual([false,false,true,true]);
  const restored=warlockMagicalCunning(spent,20);
  expect(warlockPactSlots(restored,20)).toEqual([false,false,false,false]);
  expect(restored.magicalCunningUsed).toBe(true);
  expect(restored.mysticArcanum9Used).toBe(true);
  expect(()=>warlockMagicalCunning(restored,20)).toThrow(/ya usada/);
  const reset=warlockLongRest(restored,calculateWarlockOne(next.input).maximumHitPoints,false);
  expect(reset.magicalCunningUsed).toBe(false);
 },15000);
 it('no recupera recursos automáticamente al subir, ni reinicia Astucia mágica gastada',()=>{
  const spent={...l19.state,hitPointsCurrent:l19.state.hitPointsCurrent-8,pactSlotSpent:true,secondPactSlotSpent:true,thirdPactSlotSpent:true,fourthPactSlotSpent:true,magicalCunningUsed:true,mysticArcanum9Used:true};
  const next=advanceWarlockToLevelTwenty(l19.input,spent,choices20);
  expect(warlockPactSlots(next.state,20)).toEqual([true,true,true,true]);
  expect(next.state.magicalCunningUsed).toBe(true);
  expect(next.state.mysticArcanum9Used).toBe(true);
  expect(next.state.hitPointsCurrent).toBe(calculateWarlockOne(next.input).maximumHitPoints-8);
  expect(()=>warlockMagicalCunning(next.state,20)).toThrow(/ya usada/);
 },15000);
 it('permite sustituir una opción de cada repertorio sin perder la dote de nivel 19',()=>{
  const next=advanceWarlockToLevelTwenty(l19.input,l19.state,{
   ...choices20,
   invocations:l19.input.invocations.map(id=>id==='eldritch_spear'?'armor_of_shadows':id),
   cantripIds:l19.input.cantripIds.map(id=>id==='prestidigitation'?'minor_illusion':id),
   preparedIds:l19.input.preparedIds.map(id=>id==='dream'?'fear':id),
   mysticArcanum9Id:'gate',
  });
  expect(next.input.invocations).toContain('armor_of_shadows');
  expect(next.input.preparedIds).toContain('fear');
  expect(next.input.mysticArcanum9Id).toBe('gate');
  expect(next.input.epicBoon).toEqual(l19.input.epicBoon);
 },15000);
 it('rechaza repertorios incorrectos, cambios múltiples y opciones prematuras',()=>{
  expect(()=>advanceWarlockToLevelTwenty(l19.input,l19.state,{...choices20,preparedIds:l19.input.preparedIds.slice(1)})).toThrow(/quince/);
  expect(()=>advanceWarlockToLevelTwenty(l19.input,l19.state,{...choices20,preparedIds:l19.input.preparedIds.slice(2).concat(['fear','tongues'])})).toThrow(/sustituye como máximo uno/);
  expect(()=>advanceWarlockToLevelTwenty(l19.input,l19.state,{...choices20,mysticArcanum6Id:'true_seeing',mysticArcanum9Id:'gate'})).toThrow(/Arcanum/);
  expect(()=>advanceWarlockToLevelTwenty(l19.input,l19.state,{...choices20,invocations:l19.input.invocations.map(id=>id==='pact_of_blade'?'armor_of_shadows':id)})).toThrow(/prerrequisitos/);
  expect(()=>advanceWarlockToLevelTwenty(l19.input,l19.state,{...choices20,level20HitDieRoll:9})).toThrow(/dado/);
  expect(()=>makeWarlockCharacterSnapshot({...l19.input,level20HitDieRoll:5},l19.state)).toThrow(/prematuros/);
 },20000);
 it('guarda y revierte 20→19 preservando la dote, el daño y los consumos',()=>{
  const next=advanceWarlockToLevelTwenty(l19.input,l19.state,choices20);
  const spent={...next.state,hitPointsCurrent:next.state.hitPointsCurrent-7,magicalCunningUsed:true,fourthPactSlotSpent:true,mysticArcanum9Used:true};
  const saved=validateWarlockCharacterSnapshot(JSON.parse(JSON.stringify(makeWarlockCharacterSnapshot(next.input,spent))));
  expect(saved.input.level20History?.preparedIds).toHaveLength(15);
  const down=previewWarlockLevelDown(saved.input,saved.warlockState);
  expect(down.toLevel).toBe(19);
  expect(down.snapshot.input).toEqual(JSON.parse(JSON.stringify(makeWarlockCharacterSnapshot(l19.input,l19.state).input)));
  expect(down.snapshot.input.epicBoon).toEqual(l19.input.epicBoon);
  expect(down.snapshot.warlockState.magicalCunningUsed).toBe(true);
  expect(down.snapshot.warlockState.fourthPactSlotSpent).toBe(true);
  expect(down.snapshot.warlockState.mysticArcanum9Used).toBe(true);
  expect(down.snapshot.warlockState.hitPointsCurrent).toBe(l19.state.hitPointsCurrent-7);
 },40000);
});
