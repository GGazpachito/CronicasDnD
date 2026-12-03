import {describe,expect,it} from 'vitest';
import {DRUID_SPELL_RULES} from '../src/shared-spell-catalog';
import {BESTIARY_ENTRIES,findBestiaryCreature,challengeRatingValue} from '../src/bestiary';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,advanceDruidToLevelSix,advanceDruidToLevelSeven,advanceDruidToLevelEight,lowerDruidToLevelSeven,calculateDruid,DRUID_DEFAULT_FORMS,initialDruidState,makeDruidSnapshot,validateDruidSnapshot,wildShapeLimits,druidShapeAdvice,druidBestiaryBeasts,druidSlotLevel,activateDruidWildShape,type GuidedDruidInput} from '../src/druid';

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
describe('Paso 108 · Druida 8',()=>{
 it('recalcula PG retroactivos, suma una ranura y conserva heridas y recursos',()=>{
  const spent={...seven.state,hitPointsCurrent:seven.state.hitPointsCurrent-4,spellSlotsSpent:[true,...seven.state.spellSlotsSpent.slice(1)],wildShape:{remaining:1,activeShapeId:'ape'},naturalRecoverySlotsUsed:true};
  const eight=advanceDruidToLevelEight(seven.input,spent,eighth);
  const before=calculateDruid(seven.input),after=calculateDruid(eight.input);
  expect(after).toMatchObject({level:8,proficiencyBonus:3,slotCount:12,preparedCount:12,cantripCount:4,wildShapeMaximum:3});
  expect(after.abilityScores.constitution).toBe(before.abilityScores.constitution+2);
  expect(after.maximumHitPoints-before.maximumHitPoints).toBe(7+5+after.abilityModifiers.constitution+1);
  expect(after.maximumHitPoints-eight.state.hitPointsCurrent).toBe(4);
  expect(eight.state.spellSlotsSpent).toEqual([...spent.spellSlotsSpent,false]);
  expect(eight.state.wildShape).toEqual(spent.wildShape);
  expect(Array.from({length:12},(_,i)=>druidSlotLevel(8,i))).toEqual([1,1,1,1,2,2,2,3,3,3,4,4]);
  const loaded=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(eight.input,eight.state))));
  const down=lowerDruidToLevelSeven(loaded.input,loaded.druidState);
  expect(JSON.parse(JSON.stringify(down.input))).toEqual(JSON.parse(JSON.stringify(seven.input)));
  expect(down.state).toEqual(spent);
 });
 it('aplica Alerta y evita repetir una dote no repetible de nivel 4',()=>{
  const alert={mode:'feat',feat:'alert',first:'wisdom'} as const;
  const eight=advanceDruidToLevelEight(seven.input,seven.state,{...eighth,improvement:alert});
  expect(calculateDruid(eight.input).initiative).toBe(calculateDruid(seven.input).initiative+3);
  const prior={...seven.input,level4Improvement:alert};
  expect(()=>advanceDruidToLevelEight(prior,initialDruidState(prior),{...eighth,improvement:alert})).toThrow(/Ya tienes/);
 });
 it('registra ocho formas, permite vuelo y mantiene avisos en niveles anteriores',()=>{
  expect(wildShapeLimits(8)).toEqual({known:8,maximum:3,maxChallengeRating:1,fly:true});
  for(const id of ['brown_bear','giant_bat','eagle','pteranodon']){
   const entry=findBestiaryCreature(id)!;
   expect(entry.sheet.creatureType).toBe('Bestia');
   expect(druidShapeAdvice(7,entry).length).toBeGreaterThan(0);
   expect(druidShapeAdvice(8,entry)).toEqual([]);
  }
  const eight=advanceDruidToLevelEight(seven.input,seven.state,eighth);
  const transformed=activateDruidWildShape(eight.input,eight.state,'giant_bat');
  expect(transformed.wildShape.activeShapeId).toBe('giant_bat');
  expect(lowerDruidToLevelSeven(eight.input,transformed).state.wildShape.activeShapeId).toBeNull();
 });
 it('incluye las ocho bestias de VD 1 sin duplicados ni criaturas de otros tipos',()=>{
  expect(druidBestiaryBeasts().filter(b=>challengeRatingValue(b.sheet.challengeRating)===1).map(b=>b.id).sort()).toEqual(['brown_bear','dire_wolf','giant_hyena','giant_octopus','giant_spider','giant_toad','lion','tiger'].sort());
  expect(new Set(BESTIARY_ENTRIES.map(b=>b.id)).size).toBe(BESTIARY_ENTRIES.length);
  expect(druidBestiaryBeasts().some(b=>['giant_eagle','giant_vulture'].includes(b.id))).toBe(false);
 });
 it('rechaza formas repetidas, preparados insuficientes y d8 inválido',()=>{
  expect(()=>advanceDruidToLevelEight(seven.input,seven.state,{...eighth,knownForms:[...seven.input.knownForms!,'ape','ape']})).toThrow(/ocho formas/);
  expect(()=>advanceDruidToLevelEight(seven.input,seven.state,{...eighth,preparedIds:seven.input.preparedIds})).toThrow(/12 conjuros/);
  expect(()=>advanceDruidToLevelEight(seven.input,seven.state,{...eighth,level8HitDieRoll:9})).toThrow(/nivel 8/);
 });
});
