import {describe,expect,it} from 'vitest';
import {DRUID_SPELL_RULES} from '../src/shared-spell-catalog';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,advanceDruidToLevelSix,advanceDruidToLevelSeven,advanceDruidToLevelEight,advanceDruidToLevelNine,advanceDruidToLevelTen,advanceDruidToLevelEleven,advanceDruidToLevelTwelve,lowerDruidToLevelEleven,calculateDruid,DRUID_DEFAULT_FORMS,initialDruidState,makeDruidSnapshot,validateDruidSnapshot,type GuidedDruidInput} from '../src/druid';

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
describe('Paso 112 · Druida 12',()=>{
 it('acumula la tercera mejora, recalcula PG retroactivos y conserva recursos',()=>{
  const spent={...eleven.state,hitPointsCurrent:eleven.state.hitPointsCurrent-4,spellSlotsSpent:eleven.state.spellSlotsSpent.map((_,i)=>i===0||i===15),wildShape:{remaining:1,activeShapeId:'ape'},naturalRecoverySlotsUsed:true};
  const twelve=advanceDruidToLevelTwelve(eleven.input,spent,choices12);
  const before=calculateDruid(eleven.input),after=calculateDruid(twelve.input);
  expect(after).toMatchObject({level:12,proficiencyBonus:4,slotCount:16,preparedCount:16,cantripCount:5,wildShapeMaximum:3});
  expect(after.abilityScores.wisdom).toBe(before.abilityScores.wisdom);
  expect(after.abilityScores.constitution).toBe(before.abilityScores.constitution+2);
  expect(after.maximumHitPoints-before.maximumHitPoints).toBe(6+after.abilityModifiers.constitution+11+1);
  expect(after.maximumHitPoints-twelve.state.hitPointsCurrent).toBe(4);
  expect(twelve.state.spellSlotsSpent).toEqual(spent.spellSlotsSpent);
  expect(twelve.state.wildShape).toEqual(spent.wildShape);
  const loaded=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(twelve.input,twelve.state))));
  const down=lowerDruidToLevelEleven(loaded.input,loaded.druidState);
  expect(JSON.parse(JSON.stringify(down.input))).toEqual(JSON.parse(JSON.stringify(eleven.input)));
  expect(down.state).toEqual(spent);
 });
 it('acepta +1/+1 y aplica Alerta sin duplicar la competencia',()=>{
  const split=advanceDruidToLevelTwelve(eleven.input,eleven.state,{...choices12,improvement:{mode:'two_ones',first:'wisdom',second:'constitution'}});
  const before=calculateDruid(eleven.input),after=calculateDruid(split.input);
  expect(after.abilityScores.wisdom).toBe(20);expect(after.abilityScores.constitution).toBe(16);
  expect(after.spellSaveDC).toBe(before.spellSaveDC+1);
  const alert=advanceDruidToLevelTwelve(eleven.input,eleven.state,{...choices12,improvement:{mode:'feat',feat:'alert',first:'wisdom'}});
  expect(calculateDruid(alert.input).initiative).toBe(before.initiative+4);
  expect(calculateDruid(alert.input).featIds).toEqual(['alert']);
 });
 it('acumula dotes Competente e Iniciado en la Magia de diferentes niveles',()=>{
  const wizardMagic={list:'wizard' as const,spellcastingAbility:'intelligence' as const,cantrips:['fire_bolt','mage_hand'],level1Spell:'magic_missile'};
  const prior:GuidedDruidInput={...eleven.input,level4Improvement:{mode:'feat',feat:'magic_initiate',first:'wisdom',details:{magicInitiate:wizardMagic}},level8Improvement:{mode:'feat',feat:'skilled',first:'wisdom',details:{skilledProficiencies:['skill:stealth','skill:athletics','tool:alchemists_supplies']}}};
  const state=initialDruidState(prior);
  const druidMagic={list:'druid' as const,spellcastingAbility:'wisdom' as const,cantrips:['druidcraft','guidance'],level1Spell:'goodberry'};
  const twelve=advanceDruidToLevelTwelve(prior,state,{...choices12,improvement:{mode:'feat',feat:'magic_initiate',first:'wisdom',details:{magicInitiate:druidMagic}}});
  const sheet=calculateDruid(twelve.input);
  expect(sheet.featIds).toEqual(['magic_initiate','skilled','magic_initiate']);
  expect(sheet.featSpells.map(spell=>spell.sourceInstance)).toEqual(['nivel 4','nivel 4','nivel 4','nivel 12','nivel 12','nivel 12']);
  expect(sheet.trainedSkills.has('stealth')).toBe(true);
  expect(sheet.featToolIds).toEqual(['alchemists_supplies']);
  expect(calculateDruid(lowerDruidToLevelEleven(twelve.input,twelve.state).input).featSpells.map(spell=>spell.id)).toEqual(['fire_bolt','mage_hand','magic_missile']);
  expect(()=>advanceDruidToLevelTwelve(prior,state,{...choices12,improvement:{mode:'feat',feat:'magic_initiate',first:'wisdom',details:{magicInitiate:wizardMagic}}})).toThrow(/otra lista/);
  const skilled=advanceDruidToLevelTwelve(prior,state,{...choices12,improvement:{mode:'feat',feat:'skilled',first:'wisdom',details:{skilledProficiencies:['skill:medicine','skill:survival','tool:herbalism_kit']}}});
  expect(calculateDruid(skilled.input).trainedSkills.has('medicine')).toBe(true);
  expect(()=>advanceDruidToLevelTwelve(prior,state,{...choices12,improvement:{mode:'feat',feat:'skilled',first:'wisdom',details:{skilledProficiencies:['skill:stealth','skill:medicine','skill:survival']}}})).toThrow(/repetir/);
 });
 it('rechaza una dote no repetible, superar 20, un d8 inválido y campos adelantados',()=>{
  const prior:GuidedDruidInput={...eleven.input,level8Improvement:{mode:'feat',feat:'alert',first:'wisdom'}};
  expect(()=>advanceDruidToLevelTwelve(prior,initialDruidState(prior),{...choices12,improvement:{mode:'feat',feat:'alert',first:'wisdom'}})).toThrow(/Ya tienes/);
  expect(()=>advanceDruidToLevelTwelve(eleven.input,eleven.state,{...choices12,improvement:{mode:'plus_two',first:'wisdom'}})).toThrow(/20/);
  expect(()=>advanceDruidToLevelTwelve(eleven.input,eleven.state,{...choices12,level12HitDieRoll:9})).toThrow(/nivel 12/);
  expect(()=>calculateDruid({...eleven.input,level12Improvement:choices12.improvement})).toThrow(/nivel 12/);
 });
 it('restaura los repertorios y una forma activa compatible sin retirar ranuras',()=>{
  const preparedIds=[...eleven.input.preparedIds.slice(1),oneMore(6,eleven.input.preparedIds)];
  const cantripIds=[...eleven.input.cantripIds.slice(1),oneMore(0,eleven.input.cantripIds)];
  const twelve=advanceDruidToLevelTwelve(eleven.input,eleven.state,{...choices12,preparedIds,cantripIds});
  const down=lowerDruidToLevelEleven(twelve.input,twelve.state);
  expect(down.input.preparedIds).toEqual(eleven.input.preparedIds);expect(down.input.cantripIds).toEqual(eleven.input.cantripIds);
  expect(down.state.spellSlotsSpent).toEqual(eleven.state.spellSlotsSpent);
  const changed={...twelve.input,knownForms:[...twelve.input.knownForms!.slice(0,7),'lion']};
  const transformed={...twelve.state,wildShape:{remaining:1,activeShapeId:'lion'}};
  expect(lowerDruidToLevelEleven(changed,transformed).state.wildShape).toEqual({remaining:1,activeShapeId:null});
 });
});
