import {describe,expect,it} from 'vitest';
import {DRUID_SPELL_RULES} from '../src/shared-spell-catalog';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,advanceDruidToLevelSix,advanceDruidToLevelSeven,advanceDruidToLevelEight,advanceDruidToLevelNine,advanceDruidToLevelTen,advanceDruidToLevelEleven,advanceDruidToLevelTwelve,advanceDruidToLevelThirteen,advanceDruidToLevelFourteen,advanceDruidToLevelFifteen,advanceDruidToLevelSixteen,lowerDruidToLevelFifteen,updateDruidSanctuary,druidSanctuaryCoverBonus,druidSlotLevel,calculateDruid,DRUID_DEFAULT_FORMS,initialDruidState,makeDruidSnapshot,validateDruidSnapshot,type GuidedDruidInput} from '../src/druid';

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

const choices16={improvement:{mode:'plus_two',first:'constitution'} as const,preparedIds:fifteen.input.preparedIds,cantripIds:fifteen.input.cantripIds,level16HitDieRoll:6};

describe('Paso 116 · Druida 16',()=>{
 it('acumula la cuarta mejora y recalcula los PG retroactivos conservando recursos y Santuario',()=>{
  const active=updateDruidSanctuary(fifteen.input,fifteen.state,'activate');
  const spent={...updateDruidSanctuary(fifteen.input,active,'enter'),hitPointsCurrent:fifteen.state.hitPointsCurrent-4,spellSlotsSpent:fifteen.state.spellSlotsSpent.map((_,i)=>i===0||i===17),wildShape:{remaining:1,activeShapeId:'ape'},naturalRecoverySlotsUsed:true};
  const sixteen=advanceDruidToLevelSixteen(fifteen.input,spent,choices16);
  const before=calculateDruid(fifteen.input),after=calculateDruid(sixteen.input);
  expect(after).toMatchObject({level:16,proficiencyBonus:5,slotCount:18,preparedCount:18,cantripCount:5,wildShapeMaximum:3});
  expect(after.abilityScores.constitution).toBe(before.abilityScores.constitution+2);
  expect(after.maximumHitPoints-before.maximumHitPoints).toBe(6+after.abilityModifiers.constitution+15+1);
  expect(after.maximumHitPoints-sixteen.state.hitPointsCurrent).toBe(4);
  expect(after.features).toContain('Mejora de característica de nivel 16');
  expect(druidSlotLevel(16,17)).toBe(8);
  expect(sixteen.state.spellSlotsSpent).toEqual(spent.spellSlotsSpent);
  expect(sixteen.state.wildShape).toEqual(spent.wildShape);
  expect(druidSanctuaryCoverBonus(sixteen.input,sixteen.state)).toBe(2);
  const loaded=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(sixteen.input,sixteen.state))));
  const down=lowerDruidToLevelFifteen(loaded.input,loaded.druidState);
  expect(JSON.parse(JSON.stringify(down.input))).toEqual(JSON.parse(JSON.stringify(fifteen.input)));
  expect(down.state).toEqual(spent);
 });
 it('acepta +1/+1 y aplica Alerta sin duplicar la competencia',()=>{
  const before=calculateDruid(fifteen.input);
  const split=advanceDruidToLevelSixteen(fifteen.input,fifteen.state,{...choices16,improvement:{mode:'two_ones',first:'wisdom',second:'constitution'}});
  const after=calculateDruid(split.input);
  expect(after.abilityScores.wisdom).toBe(20);expect(after.abilityScores.constitution).toBe(18);
  expect(after.spellSaveDC).toBe(before.spellSaveDC+1);
  const alert=advanceDruidToLevelSixteen(fifteen.input,fifteen.state,{...choices16,improvement:{mode:'feat',feat:'alert',first:'wisdom'}});
  expect(calculateDruid(alert.input).initiative).toBe(before.initiative+5);
  expect(calculateDruid(alert.input).featIds).toEqual(['alert']);
 });
 it('acumula cuatro dotes y distingue las concesiones mágicas por nivel',()=>{
  const wizardMagic={list:'wizard' as const,spellcastingAbility:'intelligence' as const,cantrips:['fire_bolt','mage_hand'],level1Spell:'magic_missile'};
  const prior:GuidedDruidInput={...fifteen.input,level4Improvement:{mode:'feat',feat:'magic_initiate',first:'wisdom',details:{magicInitiate:wizardMagic}},level8Improvement:{mode:'feat',feat:'skilled',first:'wisdom',details:{skilledProficiencies:['skill:stealth','skill:athletics','tool:alchemists_supplies']}},level12Improvement:{mode:'feat',feat:'alert',first:'wisdom'}};
  const state=initialDruidState(prior);
  const druidMagic={list:'druid' as const,spellcastingAbility:'wisdom' as const,cantrips:['druidcraft','guidance'],level1Spell:'goodberry'};
  const next=advanceDruidToLevelSixteen(prior,state,{...choices16,improvement:{mode:'feat',feat:'magic_initiate',first:'wisdom',details:{magicInitiate:druidMagic}}});
  const sheet=calculateDruid(next.input);
  expect(sheet.featIds).toEqual(['magic_initiate','skilled','alert','magic_initiate']);
  expect(sheet.featSpells.map(spell=>spell.sourceInstance)).toEqual(['nivel 4','nivel 4','nivel 4','nivel 16','nivel 16','nivel 16']);
  expect(sheet.featToolIds).toEqual(['alchemists_supplies']);
  expect(sheet.trainedSkills.has('stealth')).toBe(true);
  expect(calculateDruid(lowerDruidToLevelFifteen(next.input,next.state).input).featSpells.map(spell=>spell.id)).toEqual(['fire_bolt','mage_hand','magic_missile']);
  expect(()=>advanceDruidToLevelSixteen(prior,state,{...choices16,improvement:{mode:'feat',feat:'magic_initiate',first:'wisdom',details:{magicInitiate:wizardMagic}}})).toThrow(/otra lista/);
  const skilled=advanceDruidToLevelSixteen(prior,state,{...choices16,improvement:{mode:'feat',feat:'skilled',first:'wisdom',details:{skilledProficiencies:['skill:medicine','skill:survival','tool:herbalism_kit']}}});
  expect(calculateDruid(skilled.input).trainedSkills.has('medicine')).toBe(true);
  expect(calculateDruid(skilled.input).featToolIds).toEqual(['alchemists_supplies','herbalism_kit']);
  expect(()=>advanceDruidToLevelSixteen(prior,state,{...choices16,improvement:{mode:'feat',feat:'skilled',first:'wisdom',details:{skilledProficiencies:['skill:stealth','skill:medicine','skill:survival']}}})).toThrow(/repetir/);
 });
 it('valida requisitos acumulados, dado de golpe, historial y límites de nivel',()=>{
  const prior:GuidedDruidInput={...fifteen.input,level12Improvement:{mode:'feat',feat:'alert',first:'wisdom'}};
  expect(()=>advanceDruidToLevelSixteen(prior,initialDruidState(prior),{...choices16,improvement:{mode:'feat',feat:'alert',first:'wisdom'}})).toThrow(/Ya tienes/);
  expect(()=>advanceDruidToLevelSixteen(fifteen.input,fifteen.state,{...choices16,improvement:{mode:'plus_two',first:'wisdom'}})).toThrow(/20/);
  expect(()=>advanceDruidToLevelSixteen(fifteen.input,fifteen.state,{...choices16,level16HitDieRoll:9})).toThrow(/nivel 16/);
  expect(()=>calculateDruid({...fifteen.input,level16Improvement:choices16.improvement})).toThrow(/nivel 16/);
  const next=advanceDruidToLevelSixteen(fifteen.input,fifteen.state,choices16);
  expect(()=>calculateDruid({...next.input,previousLevel15PreparedIds:[]})).toThrow(/nivel 15/);
  expect(()=>calculateDruid({...next.input,previousLevel15PreparedIds:[...fifteen.input.preparedIds.slice(1),'foresight']})).toThrow(/conjuros/);
  expect(()=>advanceDruidToLevelSixteen(fifteen.input,fifteen.state,{...choices16,preparedIds:choices16.preparedIds.slice(1)})).toThrow(/18/);
 });
 it('restaura los repertorios y retira solamente una forma activa que deje de ser conocida',()=>{
  const preparedIds=[...fifteen.input.preparedIds.slice(1),oneMore(8,fifteen.input.preparedIds)];
  const cantripIds=[...fifteen.input.cantripIds.slice(1),oneMore(0,fifteen.input.cantripIds)];
  const next=advanceDruidToLevelSixteen(fifteen.input,fifteen.state,{...choices16,preparedIds,cantripIds});
  const changed={...next.input,knownForms:[...next.input.knownForms!.slice(0,7),'lion']};
  const transformed={...next.state,wildShape:{remaining:1,activeShapeId:'lion'}};
  const down=lowerDruidToLevelFifteen(changed,transformed);
  expect(down.input.preparedIds).toEqual(fifteen.input.preparedIds);expect(down.input.cantripIds).toEqual(fifteen.input.cantripIds);
  expect(down.state.spellSlotsSpent).toEqual(fifteen.state.spellSlotsSpent);
  expect(down.state.wildShape).toEqual({remaining:1,activeShapeId:null});
 });
});
