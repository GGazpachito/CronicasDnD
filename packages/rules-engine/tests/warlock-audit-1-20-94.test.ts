/** Auditoría transversal: tabla completa y continuidad, SRD 5.2.1, Warlock/Fiend. */
import {describe,expect,it} from 'vitest';
import {calculateWarlockOne,initialWarlockOneState,makeWarlockCharacterSnapshot,validateWarlockCharacterSnapshot,warlockMagicalCunning,warlockPactSlots,warlockShortRest,warlockLongRest,spendWarlockContactPatron} from '../src/warlock';
import {advanceWarlockToLevelTwo,advanceWarlockToLevelThree,advanceWarlockToLevelFour,advanceWarlockToLevelFive,advanceWarlockToLevelSix,advanceWarlockToLevelSeven,advanceWarlockToLevelEight,advanceWarlockToLevelNine,advanceWarlockToLevelTen,advanceWarlockToLevelEleven,advanceWarlockToLevelTwelve,advanceWarlockToLevelThirteen,advanceWarlockToLevelFourteen,advanceWarlockToLevelFifteen,advanceWarlockToLevelSixteen,advanceWarlockToLevelSeventeen,advanceWarlockToLevelEighteen,advanceWarlockToLevelNineteen,advanceWarlockToLevelTwenty,previewWarlockLevelDown} from '../src/warlock-level-up';
import {collectWarlockTraits} from '../src/warlock-traits';
import {WARLOCK_CANTRIP_IDS,WARLOCK_FIEND_ALWAYS_PREPARED_IDS,WARLOCK_FIEND_LEVEL_NINE_SPELLS,WARLOCK_SPELLS_THROUGH_LEVEL_FIVE,warlockSpellRule} from '../src/warlock-spells';
import {SHARED_CLASS_SPELL_LISTS,SHARED_SPELL_RULES} from '../src/shared-spell-catalog';

const one={classId:'warlock' as const,level:1 as const,name:'Brujo SRD 1–20',background:'acolyte' as const,species:'dwarf' as const,
 assignedAbilities:{strength:8,dexterity:14,constitution:13,intelligence:10,wisdom:12,charisma:15},increaseMode:'two_plus_one' as const,
 plusTwoAbility:'charisma' as const,plusOneAbility:'wisdom' as const,warlockSkills:['arcana','deception'] as const,equipmentChoice:'equipment' as const,
 cantripIds:['eldritch_blast','prestidigitation'],preparedIds:['hex','charm_person'],invocations:['pact_of_blade'] as const,pactWeaponId:'sickle' as const};
const first={input:one,state:initialWarlockOneState(one)};
const l2=advanceWarlockToLevelTwo(one,first.state,{invocations:['pact_of_blade','agonizing_blast','eldritch_spear'],cantripIds:one.cantripIds,preparedIds:['hex','charm_person','unseen_servant'],level2HitDieRoll:5});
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
const l19=advanceWarlockToLevelNineteen(l18.input,l18.state,{invocations:l18.input.invocations,cantripIds:l18.input.cantripIds,preparedIds:[...l18.input.preparedIds,'dispel_magic'],mysticArcanum6Id:'eyebite',mysticArcanum7Id:'forcecage',mysticArcanum8Id:'glibness',mysticArcanum9Id:'foresight',epicBoon:{id:'truesight',ability:'charisma'},level19HitDieRoll:5});
const l20=advanceWarlockToLevelTwenty(l19.input,l19.state,{invocations:l19.input.invocations,cantripIds:l19.input.cantripIds,preparedIds:l19.input.preparedIds,mysticArcanum6Id:'eyebite',mysticArcanum7Id:'forcecage',mysticArcanum8Id:'glibness',mysticArcanum9Id:'foresight',level20HitDieRoll:5});

const levels=[first,l2,l3,l4,l5,l6,l7,l8,l9,l10,l11,l12,l13,l14,l15,l16,l17,l18,l19,l20];
const table:readonly [number,number,number,number,number,number][]=[
 // Competencia, invocaciones, trucos, preparados, ranuras, nivel de ranura.
 [2,1,2,2,1,1],[2,3,2,3,2,1],[2,3,2,4,2,2],[2,3,3,5,2,2],
 [3,5,3,6,2,3],[3,5,3,7,2,3],[3,6,3,8,2,4],[3,6,3,9,2,4],
 [4,7,3,10,2,5],[4,7,4,10,2,5],[4,7,4,11,3,5],[4,8,4,11,3,5],
 [5,8,4,12,3,5],[5,8,4,12,3,5],[5,9,4,13,3,5],[5,9,4,13,3,5],
 [6,9,4,14,4,5],[6,10,4,14,4,5],[6,10,4,15,4,5],[6,10,4,15,4,5],
];

describe('Actualización 94 · auditoría transversal Brujo Infernal 1–20',()=>{
 it('coincide con las veinte filas del SRD: competencia, repertorio, ranuras y desbloqueos',()=>{
  expect(levels).toHaveLength(20);
  for(const [index,level] of levels.entries()){
   const n=index+1, [proficiency,invocations,cantrips,prepared,slots,slotLevel]=table[index];
   const sheet=calculateWarlockOne(level.input,level.state);
   expect(sheet.level).toBe(n);
   expect(sheet.proficiencyBonus).toBe(proficiency);
   expect(level.input.invocations).toHaveLength(invocations);
   expect(level.input.cantripIds).toHaveLength(cantrips);
   expect(level.input.preparedIds).toHaveLength(prepared);
   expect(warlockPactSlots(level.state,level.input.level)).toHaveLength(slots);
   expect(n>=9?5:n>=7?4:n>=5?3:n>=3?2:1).toBe(slotLevel);
   const traitIds=collectWarlockTraits(level.input,sheet).traits.map(trait=>trait.id);
   expect(new Set(traitIds).size).toBe(traitIds.length);
   for(const [unlock,id] of [[2,'warlock:magical_cunning'],[3,'warlock:fiend_patron'],[6,'warlock:dark_ones_own_luck'],[9,'warlock:contact_patron'],[10,'warlock:fiendish_resilience'],[11,'warlock:mystic_arcanum_6'],[13,'warlock:mystic_arcanum_7'],[14,'warlock:fiend:hurl_through_hell'],[15,'warlock:mystic_arcanum_8'],[17,'warlock:mystic_arcanum_9'],[20,'warlock:eldritch_master']] as const){
    expect(traitIds.includes(id)).toBe(n>=unlock);
   }
  }
 },60000);

 it('concede exactamente 4/6/8/10 conjuros del patrón y 1 Contactar con otro plano desde 9',()=>{
  expect(WARLOCK_CANTRIP_IDS).toHaveLength(7);
  expect(WARLOCK_FIEND_ALWAYS_PREPARED_IDS).toHaveLength(10);
  expect(WARLOCK_FIEND_LEVEL_NINE_SPELLS.map(spell=>spell.id)).toEqual(['geas','insect_plague']);
  expect(warlockSpellRule('insect_plague')).toEqual(expect.objectContaining({level:5,school:'conjuration'}));
  for(const [n,count] of [[3,4],[5,6],[7,8],[8,8],[9,10],[10,10],[20,10]]){
   const sheet=calculateWarlockOne(levels[n-1].input);
   const trait=collectWarlockTraits(levels[n-1].input,sheet).traits.find(t=>t.id==='warlock:fiend_patron');
   expect(trait?.details).toHaveLength(count);
   expect(levels[n-1].input.preparedIds).not.toContain('insect_plague');
   if(n>=9)expect(trait?.details).toEqual(expect.arrayContaining(['Geas (nivel 5)','Plaga de insectos (nivel 5)']));
  }
  expect(SHARED_CLASS_SPELL_LISTS.find(list=>list.id==='fiend')?.spellIds).toEqual([...WARLOCK_FIEND_ALWAYS_PREPARED_IDS]);
  expect(SHARED_SPELL_RULES.filter(spell=>spell.id==='insect_plague')).toHaveLength(1);
  expect(WARLOCK_SPELLS_THROUGH_LEVEL_FIVE.some(spell=>spell.id==='insect_plague')).toBe(false);
 },20000);

 it('guarda y restaura un personaje en cada nivel con esquema 4 sin perder elecciones',()=>{
  for(const {input,state} of levels){
   const loaded=validateWarlockCharacterSnapshot(JSON.parse(JSON.stringify(makeWarlockCharacterSnapshot(input,state))));
   expect(loaded.input.level).toBe(input.level);
   expect(loaded.input.invocations).toEqual(input.invocations);
   expect(loaded.input.preparedIds).toEqual(input.preparedIds);
   expect(loaded.input.epicBoon).toEqual(input.epicBoon);
   expect(loaded.warlockState.pactSlotSpent).toBe(false);
  }
 },75000);

 it('revierte 20→1 consecutivamente sin inventar elecciones ni recuperar ranuras gastadas',()=>{
  let snapshot=makeWarlockCharacterSnapshot(l20.input,{...l20.state,hitPointsCurrent:l20.state.hitPointsCurrent-1,pactSlotSpent:true,magicalCunningUsed:true,mysticArcanum9Used:true});
  for(let n=20;n>1;n--){
   const down=previewWarlockLevelDown(snapshot.input,snapshot.warlockState);
   const target=levels[n-2];
   expect(down.fromLevel).toBe(n);
   expect(down.toLevel).toBe(n-1);
   expect(down.snapshot.input.invocations).toEqual(target.input.invocations);
   expect(down.snapshot.input.cantripIds).toEqual(target.input.cantripIds);
   expect(down.snapshot.input.preparedIds).toEqual(target.input.preparedIds);
   expect(down.snapshot.warlockState.pactSlotSpent).toBe(true);
   snapshot=validateWarlockCharacterSnapshot(JSON.parse(JSON.stringify(down.snapshot)));
  }
  expect(snapshot.input.level).toBe(1);
  expect(snapshot.warlockState.magicalCunningUsed).toBeUndefined();
 },120000);

 it('distingue descansos, Astucia mágica y los Arcanum en los tramos 2/11/17/20',()=>{
  for(const n of [2,11,17,20]){
   const {input,state}=levels[n-1];
   const spent={...state,pactSlotSpent:true,secondPactSlotSpent:true,thirdPactSlotSpent:true,fourthPactSlotSpent:true};
   const before=warlockPactSlots(spent,input.level);
   const restored=warlockMagicalCunning(spent,input.level);
   const recovery=n===20?before.length:Math.ceil(before.length/2);
   expect(warlockPactSlots(restored,input.level).filter(Boolean)).toHaveLength(before.length-recovery);
   expect(restored.magicalCunningUsed).toBe(true);
   expect(warlockShortRest(restored).magicalCunningUsed).toBe(true);
   expect(warlockLongRest(restored,calculateWarlockOne(input).maximumHitPoints,false).magicalCunningUsed).toBe(false);
  }
  const contacted=spendWarlockContactPatron(l9.input,l9.state);
  expect(warlockShortRest(contacted).contactPatronUsed).toBe(true);
  expect(warlockLongRest(contacted,calculateWarlockOne(l9.input).maximumHitPoints,false).contactPatronUsed).toBe(false);
 },30000);
});
