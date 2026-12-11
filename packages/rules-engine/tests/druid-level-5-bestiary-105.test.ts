import {describe,expect,it} from 'vitest';
import {challengeRatingValue,findBestiaryCreature} from '../src/bestiary';
import {CIRCLE_LAND_SPELLS,DRUID_LANDS,circleLandSpellIds} from '../src/druid-circle-land';
import {DRUID_THIRD_LEVEL_NEW_RULES} from '../src/druid-third-level';
import {DRUID_SPELL_RULES,SHARED_CLASS_SPELL_LISTS,SHARED_SPELL_RULES,sharedSpellRule} from '../src/shared-spell-catalog';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,calculateDruid,druidBestiaryBeasts,druidShapeAdvice,druidResurgeLevelOneSlotFromWildShape,druidResurgeWildShapeFromSlot,DRUID_DEFAULT_FORMS,initialDruidState,longRestDruid,lowerDruidToLevelFour,makeDruidSnapshot,validateDruidSnapshot,wildShapeLimits,type GuidedDruidInput} from '../src/druid';

const base:GuidedDruidInput={classId:'druid',level:1,name:'Sauce de la Tundra',background:'acolyte',species:'dwarf',
 assignedAbilities:{strength:8,dexterity:14,constitution:13,intelligence:12,wisdom:15,charisma:10},
 increaseMode:'two_plus_one',plusTwoAbility:'wisdom',plusOneAbility:'intelligence',
 druidSkills:['nature','perception'],primalOrder:'magician',
 cantripIds:['druidcraft','produce_flame','guidance'],preparedIds:['charm_person','detect_magic','jump','thunderwave']};
const nextSpell=(level:number,prepared:readonly string[])=>DRUID_SPELL_RULES.find(rule=>rule.level===level&&!prepared.includes(rule.id))!.id;
const two=advanceDruidToLevelTwo(base,initialDruidState(base),{knownForms:DRUID_DEFAULT_FORMS,preparedIds:[...base.preparedIds,nextSpell(1,base.preparedIds)],level2HitDieRoll:6});
const three=advanceDruidToLevelThree(two.input,two.state,{circleLand:'temperate',preparedIds:[...two.input.preparedIds,nextSpell(2,two.input.preparedIds)],level3HitDieRoll:7});
const four=advanceDruidToLevelFour(three.input,three.state,{improvement:{mode:'plus_two',first:'wisdom'},knownForms:[...three.input.knownForms!,'ape','black_bear'],cantripIds:[...three.input.cantripIds,'shillelagh'],preparedIds:[...three.input.preparedIds,nextSpell(2,three.input.preparedIds)],level4HitDieRoll:5});
const levelThreeSpells=DRUID_SPELL_RULES.filter(rule=>rule.level===3).map(rule=>rule.id);
const fiveChoices={preparedIds:[...four.input.preparedIds,levelThreeSpells[0],levelThreeSpells[1]],level5HitDieRoll:8};

describe('Paso 105 · Druida 5, Bestiario VD 1/2 y Resurgimiento salvaje',()=>{
 it('registra las ocho bestias de VD 1/2 del SRD en el mismo Bestiario y permite siete sin vuelo en nivel 4',()=>{
  const expected=['ape','black_bear','crocodile','giant_goat','giant_seahorse','giant_wasp','reef_shark','warhorse'];
  const half=druidBestiaryBeasts().filter(entry=>challengeRatingValue(entry.sheet.challengeRating)===0.5);
  expect(half.map(entry=>entry.id).sort()).toEqual([...expected].sort());
  for(const id of expected){
   const entry=findBestiaryCreature(id)!;
   expect(entry.sheet.creatureType).toBe('Bestia');
   expect(entry.sheet.challengeRating).toBe('1/2');
   expect(entry.sheet.hitPoints).toBeGreaterThan(0);
   expect(entry.sheet.attacks.length).toBeGreaterThan(0);
   expect(druidShapeAdvice(4,entry)).toEqual(id==='giant_wasp'?[expect.stringMatching(/vuelo/)]:[]);
  }
  expect(wildShapeLimits(4)).toMatchObject({maxChallengeRating:0.5,fly:false});
  expect(druidShapeAdvice(8,findBestiaryCreature('giant_wasp')!)).toEqual([]);
 });

 it('comparte los trece conjuros SRD de nivel 3, sin duplicados, con terreno ampliado en nivel 5',()=>{
  expect(levelThreeSpells).toHaveLength(13);
  expect(DRUID_THIRD_LEVEL_NEW_RULES).toHaveLength(9);
  expect(SHARED_SPELL_RULES.map(rule=>rule.id).filter(id=>id==='dispel_magic')).toHaveLength(1);
  for(const rule of DRUID_THIRD_LEVEL_NEW_RULES)expect(sharedSpellRule(rule.id)).toBe(rule);
  for(const land of DRUID_LANDS){
   expect(circleLandSpellIds(land)).toHaveLength(3);
   expect(circleLandSpellIds(land,4)).toHaveLength(3);
   expect(circleLandSpellIds(land,5)).toHaveLength(4);
   expect(circleLandSpellIds(land,5)[3]).toBe(CIRCLE_LAND_SPELLS[land].later[5][0]);
   expect(sharedSpellRule(CIRCLE_LAND_SPELLS[land].later[5][0])?.level).toBe(3);
   expect(SHARED_CLASS_SPELL_LISTS.find(list=>list.id===`land_${land}`)?.spellIds).toEqual(circleLandSpellIds(land,9));
  }
  expect(SHARED_CLASS_SPELL_LISTS.find(list=>list.id==='druid')?.spellIds).toContain('call_lightning');
 });

 it('sube a nivel 5, conserva la mejora de nivel 4, PG heridos, cargas y recursos antiguos',()=>{
  const injured={...four.state,hitPointsCurrent:four.state.hitPointsCurrent-4,spellSlotsSpent:[true,false,true,false,true,false,true],wildShape:{remaining:1,activeShapeId:'ape'}};
  const five=advanceDruidToLevelFive(four.input,injured,fiveChoices);
  const before=calculateDruid(four.input),after=calculateDruid(five.input);
  expect(after).toMatchObject({level:5,proficiencyBonus:3,slotCount:9,preparedCount:9,cantripCount:4,wildShapeMaximum:2});
  expect(after.features).toContain('Resurgimiento salvaje');
  expect(after.abilityScores.wisdom).toBe(before.abilityScores.wisdom);
  expect(after.maximumHitPoints-before.maximumHitPoints).toBe(8+after.abilityModifiers.constitution+1);
  expect(after.spellSaveDC-before.spellSaveDC).toBe(1);
  expect(after.maximumHitPoints-five.state.hitPointsCurrent).toBe(4);
  expect(five.state.spellSlotsSpent).toEqual([...injured.spellSlotsSpent,false,false]);
  expect(five.state.wildShape).toEqual(injured.wildShape);
  expect(five.state.wildResurgenceSlotRestored).toBe(false);
  const snapshot=JSON.parse(JSON.stringify(makeDruidSnapshot(five.input,five.state)));
  expect(validateDruidSnapshot(snapshot).input.level).toBe(5);
  const previous=lowerDruidToLevelFour(five.input,five.state);
  expect(previous.input).toEqual(four.input);
  expect(previous.state.spellSlotsSpent).toEqual(injured.spellSlotsSpent);
  expect(previous.state.wildShape).toEqual(injured.wildShape);
  expect(previous.state.wildResurgenceSlotRestored).toBeUndefined();
  expect(before.maximumHitPoints-previous.state.hitPointsCurrent).toBe(4);
 });

 it('intercambia recursos explícitamente; aplica límites y reinicia el uso diario tras descanso largo',()=>{
  const five=advanceDruidToLevelFive(four.input,four.state,fiveChoices);
  const spent={...five.state,wildShape:{...five.state.wildShape,remaining:0},spellSlotsSpent:[true,false,false,false,false,false,false,false,false]};
  const recovered=druidResurgeWildShapeFromSlot(five.input,spent,7);
  expect(recovered.wildShape.remaining).toBe(1);
  expect(recovered.spellSlotsSpent[7]).toBe(true);
  expect(()=>druidResurgeWildShapeFromSlot(five.input,recovered,8)).toThrow(/no te quedan usos/);
  expect(()=>druidResurgeWildShapeFromSlot(five.input,spent,0)).toThrow(/disponible/);
  const slotRestored=druidResurgeLevelOneSlotFromWildShape(five.input,recovered);
  expect(slotRestored.spellSlotsSpent).toEqual(recovered.spellSlotsSpent);
  expect(slotRestored.wildResurgenceSlotSpent).toBe(false);
  expect(slotRestored.wildShape.remaining).toBe(0);
  expect(slotRestored.wildResurgenceSlotRestored).toBe(true);
  expect(()=>druidResurgeLevelOneSlotFromWildShape(five.input,slotRestored)).toThrow(/descanso largo/);
  const rested=longRestDruid(five.input,slotRestored);
  expect(rested.wildResurgenceSlotRestored).toBe(false);
  expect(rested.wildShape.remaining).toBe(2);
  expect(rested.spellSlotsSpent.every(spent=>!spent)).toBe(true);
  expect(()=>druidResurgeWildShapeFromSlot(four.input,four.state,0)).toThrow(/nivel 5/);
 });

 it('rechaza preparaciones incompletas, tiradas ilegales y guardados manipulados sin romper los antiguos',()=>{
  expect(()=>advanceDruidToLevelFive(four.input,four.state,{...fiveChoices,preparedIds:four.input.preparedIds})).toThrow(/nueve|9/);
  expect(()=>advanceDruidToLevelFive(four.input,four.state,{...fiveChoices,level5HitDieRoll:9})).toThrow(/nivel 5/);
  const five=advanceDruidToLevelFive(four.input,four.state,fiveChoices);
  const snapshot=JSON.parse(JSON.stringify(makeDruidSnapshot(five.input,five.state)));
  snapshot.druidState.wildResurgenceSlotRestored='yes';
  expect(()=>validateDruidSnapshot(snapshot)).toThrow(/Resurgimiento/);
  expect(validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(four.input,four.state)))).input.level).toBe(4);
 });
});
