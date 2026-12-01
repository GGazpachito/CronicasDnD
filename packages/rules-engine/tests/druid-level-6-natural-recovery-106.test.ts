import {describe,expect,it} from 'vitest';
import {DRUID_SPELL_RULES,sharedSpellRule} from '../src/shared-spell-catalog';
import {circleLandSpellIds,DRUID_LANDS} from '../src/druid-circle-land';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,advanceDruidToLevelSix,calculateDruid,druidNaturalRecoveryFreeCast,druidNaturalRecoveryRestoreSlots,DRUID_DEFAULT_FORMS,initialDruidState,longRestDruid,lowerDruidToLevelFive,makeDruidSnapshot,shortRestDruid,validateDruidSnapshot,wildShapeLimits,type GuidedDruidInput} from '../src/druid';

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

describe('Paso 106 · Druida 6 y Recuperación natural del Círculo de la Tierra',()=>{
 it('admite diez preparados, ranuras 4+3+3, competencia +3 y tres cargas sin ampliar VD ni formas',()=>{
  const damaged={...five.state,hitPointsCurrent:five.state.hitPointsCurrent-4,spellSlotsSpent:[true,false,true,false,false,true,false,false,true],wildShape:{remaining:0,activeShapeId:'ape'}};
  const six=advanceDruidToLevelSix(five.input,damaged,levelSixChoices);
  const before=calculateDruid(five.input),after=calculateDruid(six.input);
  expect(after).toMatchObject({level:6,proficiencyBonus:3,slotCount:10,preparedCount:10,cantripCount:4,wildShapeMaximum:3});
  expect(after.features).toContain('Recuperación natural');
  expect(wildShapeLimits(6)).toMatchObject({maximum:3,known:6,maxChallengeRating:0.5,fly:false});
  expect(after.maximumHitPoints-before.maximumHitPoints).toBe(6+after.abilityModifiers.constitution+1);
  expect(after.maximumHitPoints-six.state.hitPointsCurrent).toBe(4);
  expect(six.input.knownForms).toEqual(five.input.knownForms);
  expect(six.state.spellSlotsSpent).toEqual([...damaged.spellSlotsSpent,false]);
  expect(six.state.wildShape).toEqual({remaining:1,activeShapeId:'ape'});
  expect(six.state.naturalRecoveryFreeCastUsed).toBe(false);
  expect(six.state.naturalRecoverySlotsUsed).toBe(false);
  expect(shortRestDruid(six.input,six.state).wildShape.remaining).toBe(2);
  const previous=lowerDruidToLevelFive(six.input,six.state);
  expect(previous.input).toEqual(five.input);
  expect(previous.state.spellSlotsSpent).toEqual(damaged.spellSlotsSpent);
  expect(previous.state.wildShape).toEqual(damaged.wildShape);
  expect(previous.state.naturalRecoveryFreeCastUsed).toBeUndefined();
  expect(previous.state.naturalRecoverySlotsUsed).toBeUndefined();
  expect(before.maximumHitPoints-previous.state.hitPointsCurrent).toBe(4);
 });

 it('el lanzamiento gratuito exige un conjuro de nivel 1+ del terreno activo y no gasta ranuras',()=>{
  const six=advanceDruidToLevelSix(five.input,five.state,levelSixChoices);
  expect(circleLandSpellIds('arid',6)).toEqual(['blur','burning_hands','fire_bolt','fireball']);
  expect(()=>druidNaturalRecoveryFreeCast(six.input,six.state,'fire_bolt')).toThrow(/nivel 1/);
  expect(()=>druidNaturalRecoveryFreeCast(six.input,six.state,'call_lightning')).toThrow(/terreno/);
  const cast=druidNaturalRecoveryFreeCast(six.input,six.state,'fireball');
  expect(cast.naturalRecoveryFreeCastUsed).toBe(true);
  expect(cast.spellSlotsSpent).toEqual(six.state.spellSlotsSpent);
  expect(()=>druidNaturalRecoveryFreeCast(six.input,cast,'blur')).toThrow(/descanso largo/);
  expect(longRestDruid(six.input,cast).naturalRecoveryFreeCastUsed).toBe(false);
  for(const land of DRUID_LANDS){
   const terrainInput={...six.input,circleLand:land};
   const terrainSpell=circleLandSpellIds(land,6).find(id=>(sharedSpellRule(id)?.level??0)>=1)!;
   expect(druidNaturalRecoveryFreeCast(terrainInput,six.state,terrainSpell).naturalRecoveryFreeCastUsed).toBe(true);
  }
 });

 it('recupera hasta tres niveles de ranuras gastadas una vez por descanso largo',()=>{
  const six=advanceDruidToLevelSix(five.input,five.state,levelSixChoices);
  const spent={...six.state,spellSlotsSpent:[true,true,false,false,true,false,false,true,false,false]};
  expect(()=>druidNaturalRecoveryRestoreSlots(six.input,spent,[])).toThrow(/Selecciona/);
  expect(()=>druidNaturalRecoveryRestoreSlots(six.input,spent,[0,0])).toThrow(/distintas/);
  expect(()=>druidNaturalRecoveryRestoreSlots(six.input,spent,[0,2])).toThrow(/gastadas/);
  expect(()=>druidNaturalRecoveryRestoreSlots(six.input,spent,[7,0])).toThrow(/superar 3/);
  const restored=druidNaturalRecoveryRestoreSlots(six.input,spent,[0,4]);
  expect(restored.spellSlotsSpent[0]).toBe(false);
  expect(restored.spellSlotsSpent[4]).toBe(false);
  expect(restored.spellSlotsSpent[7]).toBe(true);
  expect(restored.naturalRecoverySlotsUsed).toBe(true);
  expect(()=>druidNaturalRecoveryRestoreSlots(six.input,restored,[7])).toThrow(/descanso largo/);
  const rested=longRestDruid(six.input,restored);
  expect(rested.naturalRecoverySlotsUsed).toBe(false);
  expect(rested.spellSlotsSpent).toEqual(Array(10).fill(false));
  const another=druidNaturalRecoveryRestoreSlots(six.input,spent,[7]);
  expect(another.spellSlotsSpent[7]).toBe(false);
  expect(another.spellSlotsSpent[0]).toBe(true);
  const singles=druidNaturalRecoveryRestoreSlots(six.input,spent,[0,1]);
  expect(singles.spellSlotsSpent[0]).toBe(false);
  expect(singles.spellSlotsSpent[1]).toBe(false);
 });

 it('los dos beneficios tienen usos independientes y respetan guardados antiguos del esquema 5',()=>{
  const six=advanceDruidToLevelSix(five.input,five.state,levelSixChoices);
  const spent={...six.state,spellSlotsSpent:six.state.spellSlotsSpent.map((slot,index)=>index===7||slot)};
  const cast=druidNaturalRecoveryFreeCast(six.input,spent,'blur');
  const recovered=druidNaturalRecoveryRestoreSlots(six.input,cast,[7]);
  expect(recovered).toMatchObject({naturalRecoveryFreeCastUsed:true,naturalRecoverySlotsUsed:true});
  const saved=JSON.parse(JSON.stringify(makeDruidSnapshot(six.input,recovered)));
  expect(validateDruidSnapshot(saved).input.level).toBe(6);
  saved.druidState.naturalRecoverySlotsUsed='yes';
  expect(()=>validateDruidSnapshot(saved)).toThrow(/Recuperación natural/);
  expect(validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(five.input,five.state)))).input.level).toBe(5);
  expect(()=>druidNaturalRecoveryFreeCast(five.input,five.state,'blur')).toThrow(/nivel 6/);
  expect(()=>druidNaturalRecoveryRestoreSlots(five.input,five.state,[0])).toThrow(/nivel 6/);
 });

 it('rechaza preparaciones incompletas, tiradas ilegales y campos de nivel 6 antes de tiempo',()=>{
  expect(()=>advanceDruidToLevelSix(five.input,five.state,{...levelSixChoices,preparedIds:five.input.preparedIds})).toThrow(/10/);
  expect(()=>advanceDruidToLevelSix(five.input,five.state,{...levelSixChoices,level6HitDieRoll:9})).toThrow(/nivel 6/);
  expect(()=>calculateDruid({...five.input,level6HitDieRoll:5})).toThrow(/nivel 6/);
 });
});
