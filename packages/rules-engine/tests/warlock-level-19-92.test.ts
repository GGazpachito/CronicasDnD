import {describe,expect,it} from 'vitest';
import {calculateWarlockOne,initialWarlockOneState,makeWarlockCharacterSnapshot,validateWarlockCharacterSnapshot,spendWarlockMysticArcanum9,toggleWarlockPactSlot,warlockPactSlots} from '../src/warlock';
import {advanceWarlockToLevelTwo,advanceWarlockToLevelThree,advanceWarlockToLevelFour,advanceWarlockToLevelFive,advanceWarlockToLevelSix,advanceWarlockToLevelSeven,advanceWarlockToLevelEight,advanceWarlockToLevelNine,advanceWarlockToLevelTen,advanceWarlockToLevelEleven,advanceWarlockToLevelTwelve,advanceWarlockToLevelThirteen,advanceWarlockToLevelFourteen,advanceWarlockToLevelFifteen,advanceWarlockToLevelSixteen,advanceWarlockToLevelSeventeen,advanceWarlockToLevelEighteen,advanceWarlockToLevelNineteen,previewWarlockLevelDown} from '../src/warlock-level-up';
import {applyWarlockEpicBoon} from '../src/warlock-epic-boons';

const initial={classId:'warlock' as const,level:1 as const,name:'Bruja nivel diecinueve',background:'acolyte' as const,species:'dwarf' as const,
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
const choices19={
 invocations:l18.input.invocations,cantripIds:l18.input.cantripIds,preparedIds:[...l18.input.preparedIds,'dispel_magic'],
 mysticArcanum6Id:'eyebite' as const,mysticArcanum7Id:'forcecage' as const,mysticArcanum8Id:'glibness' as const,mysticArcanum9Id:'foresight' as const,
 epicBoon:{id:'truesight' as const,ability:'charisma' as const},level19HitDieRoll:5,
};

describe('Actualización 92: Brujo Infernal nivel 19 · SRD 5.2.1',()=>{
 it('actualización 99: Brujo elige Presa como dote alternativa, guarda y revierte sus efectos',()=>{
  const next=advanceWarlockToLevelNineteen(l18.input,l18.state,{...choices19,epicBoon:undefined,level19Feat:{mode:'feat',feat:'grappler',first:'dexterity'}});
  const sheet=calculateWarlockOne(next.input,next.state);
  expect(next.input.epicBoon).toBeUndefined();
  expect(sheet.abilityScores.dexterity).toBe(calculateWarlockOne(l18.input).abilityScores.dexterity+1);
  const saved=validateWarlockCharacterSnapshot(makeWarlockCharacterSnapshot(next.input,next.state));
  expect(saved.input.level19Feat?.feat).toBe('grappler');
  const down=previewWarlockLevelDown(saved.input,saved.warlockState);
  expect(down.snapshot.input.level19Feat).toBeUndefined();
  expect(calculateWarlockOne(down.snapshot.input).abilityScores.dexterity).toBe(calculateWarlockOne(l18.input).abilityScores.dexterity);
  expect(()=>advanceWarlockToLevelNineteen(l18.input,l18.state,{...choices19,level19Feat:{mode:'plus_two',first:'constitution'}})).toThrow(/elige/i);
 });
 it('obtiene dote épica, +1 a característica, visión verdadera y quince conjuros preparados',()=>{
  const next=advanceWarlockToLevelNineteen(l18.input,l18.state,choices19);
  const sheet=calculateWarlockOne(next.input,next.state);
  expect(sheet.level).toBe(19);
  expect(sheet.proficiencyBonus).toBe(6);
  expect(sheet.abilityScores.charisma).toBe(calculateWarlockOne(l18.input).abilityScores.charisma+1);
  expect(sheet.truesightFeet).toBe(60);
  expect(next.input.preparedIds).toHaveLength(15);
  expect(next.input.invocations).toHaveLength(10);
  expect(warlockPactSlots(next.state,19)).toHaveLength(4);
  expect(sheet.maximumHitPoints-calculateWarlockOne(l18.input).maximumHitPoints).toBe(10);
 },15000);
 it('recalcula todos los PG al cruzar Constitución 19→20 y mantiene el daño acumulado',()=>{
  const highConInput={...l18.input,level4Improvement:{mode:'two_ones' as const,first:'constitution' as const,second:'charisma' as const}};
  const sheet18=calculateWarlockOne(highConInput);
  expect(sheet18.abilityScores.constitution).toBe(19);
  const oldState={...l18.state,hitPointsCurrent:sheet18.maximumHitPoints-12,pactSlotSpent:true,mysticArcanum9Used:true};
  const next=advanceWarlockToLevelNineteen(highConInput,oldState,{...choices19,epicBoon:{id:'truesight',ability:'constitution'}});
  const sheet19=calculateWarlockOne(next.input,next.state);
  expect(sheet19.abilityScores.constitution).toBe(20);
  expect(sheet19.maximumHitPoints-sheet18.maximumHitPoints).toBe(29); // +18 por CON anterior, +5+5 por d8 y CON nuevo, +1 enano
  expect(next.state.hitPointsCurrent).toBe(sheet19.maximumHitPoints-12);
  expect(next.state.pactSlotSpent).toBe(true);
  expect(next.state.mysticArcanum9Used).toBe(true);
 },15000);
 it('permite una sustitución por repertorio y la opción de Pericia en combate',()=>{
  const next=advanceWarlockToLevelNineteen(l18.input,l18.state,{
   ...choices19,
   invocations:l18.input.invocations.map(id=>id==='eldritch_spear'?'armor_of_shadows':id),
   cantripIds:l18.input.cantripIds.map(id=>id==='prestidigitation'?'minor_illusion':id),
   preparedIds:l18.input.preparedIds.filter(id=>id!=='dream').concat(['dispel_magic','fear']),
   mysticArcanum9Id:'gate',
   epicBoon:{id:'combat_prowess',ability:'constitution'},
  });
  expect(next.input.invocations).toContain('armor_of_shadows');
  expect(next.input.cantripIds).toContain('minor_illusion');
  expect(next.input.mysticArcanum9Id).toBe('gate');
  expect(next.input.epicBoon?.id).toBe('combat_prowess');
 },15000);
 it('rechaza opciones ilegales de preparados, dote, Arcanum y prerequisitos',()=>{
  expect(()=>advanceWarlockToLevelNineteen(l18.input,l18.state,{...choices19,preparedIds:l18.input.preparedIds})).toThrow(/quince/);
  expect(()=>advanceWarlockToLevelNineteen(l18.input,l18.state,{...choices19,preparedIds:l18.input.preparedIds.slice(0,-2).concat(['dispel_magic','fear','tongues'])})).toThrow(/trece/);
  expect(()=>advanceWarlockToLevelNineteen(l18.input,l18.state,{...choices19,mysticArcanum6Id:'true_seeing',mysticArcanum9Id:'gate'})).toThrow(/Arcanum/);
  expect(()=>advanceWarlockToLevelNineteen(l18.input,l18.state,{...choices19,invocations:l18.input.invocations.map(id=>id==='pact_of_blade'?'armor_of_shadows':id)})).toThrow(/prerrequisitos/);
  expect(()=>advanceWarlockToLevelNineteen(l18.input,l18.state,{...choices19,epicBoon:{id:'spell_recall' as 'truesight',ability:'charisma'}})).toThrow(/dote épica/);
  expect(()=>applyWarlockEpicBoon({...calculateWarlockOne(l18.input).abilityScores,charisma:30},{id:'truesight',ability:'charisma'})).toThrow(/30/);
 },15000);
 it('valida el dado de golpe y rechaza beneficio épico antes del nivel 19',()=>{
  expect(()=>advanceWarlockToLevelNineteen(l18.input,l18.state,{...choices19,level19HitDieRoll:9})).toThrow(/dado/);
  expect(()=>makeWarlockCharacterSnapshot({...l18.input,epicBoon:choices19.epicBoon},l18.state)).toThrow(/prematuros/);
  expect(()=>advanceWarlockToLevelNineteen(l17.input,l17.state,choices19)).toThrow(/nivel 18/);
 },15000);
 it('guarda y restaura exactamente 19→18, eliminando la dote épica y sin reponer ranuras',()=>{
  const next=advanceWarlockToLevelNineteen(l18.input,l18.state,choices19);
  const spentState=spendWarlockMysticArcanum9(next.input,toggleWarlockPactSlot(next.state,19,3));
  const saved=validateWarlockCharacterSnapshot(JSON.parse(JSON.stringify(makeWarlockCharacterSnapshot(next.input,spentState))));
  expect(saved.input.level19History?.preparedIds).toHaveLength(14);
  const down=previewWarlockLevelDown(saved.input,saved.warlockState);
  expect(down.toLevel).toBe(18);
  expect(down.snapshot.input).toEqual(JSON.parse(JSON.stringify(makeWarlockCharacterSnapshot(l18.input,l18.state).input)));
  expect(down.snapshot.input.epicBoon).toBeUndefined();
  expect(down.snapshot.warlockState.fourthPactSlotSpent).toBe(true);
  expect(down.snapshot.warlockState.mysticArcanum9Used).toBe(true);
  expect(down.snapshot.warlockState.hitPointsCurrent).toBe(l18.state.hitPointsCurrent);
 },30000);
});
