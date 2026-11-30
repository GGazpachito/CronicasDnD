import {describe,expect,it} from 'vitest';
import {calculateWarlockOne,initialWarlockOneState,makeWarlockCharacterSnapshot,validateWarlockCharacterSnapshot,type GuidedWarlockInput} from '../src/warlock';
import {advanceWarlockToLevelTwo,advanceWarlockToLevelThree,previewWarlockLevelDown} from '../src/warlock-level-up';
import {TOME_CANTRIP_OPTIONS,TOME_RITUAL_OPTIONS,warlockSpellRule} from '../src/warlock-spells';
import {collectWarlockTraits} from '../src/warlock-traits';

const initial:GuidedWarlockInput={classId:'warlock',level:1,name:'Brujo del Tomo',background:'acolyte',species:'dwarf',
 assignedAbilities:{strength:8,dexterity:14,constitution:13,intelligence:10,wisdom:12,charisma:15},
 increaseMode:'two_plus_one',plusTwoAbility:'charisma',plusOneAbility:'wisdom',warlockSkills:['arcana','deception'],
 equipmentChoice:'equipment',cantripIds:['eldritch_blast','chill_touch'],preparedIds:['hex','charm_person'],invocations:['pact_of_blade']};
const repeated=[{},{cantripId:'eldritch_blast'},{cantripId:'chill_touch'}] as const;
const repeatedLevelTwo={
 invocations:['pact_of_blade','agonizing_blast','agonizing_blast'] as const,
 invocationOptions:repeated,cantripIds:initial.cantripIds,
 preparedIds:['hex','charm_person','unseen_servant'],level2HitDieRoll:5,
};

describe('Paso 96: invocaciones repetibles y Pacto del Tomo',()=>{
 it('amplía el Tomo con trucos de Clérigo y Druida, y rituales de nivel 1 exclusivamente',()=>{
  expect(TOME_CANTRIP_OPTIONS.map(spell=>spell.id)).toEqual(expect.arrayContaining(['guidance','sacred_flame','druidcraft','produce_flame','starry_wisp','eldritch_blast','true_strike']));
  expect(TOME_RITUAL_OPTIONS.map(spell=>spell.id)).toEqual(expect.arrayContaining(['detect_poison_and_disease','purify_food_and_drink','find_familiar','speak_with_animals']));
  expect(TOME_CANTRIP_OPTIONS.every(spell=>spell.level===0)).toBe(true);
  expect(TOME_RITUAL_OPTIONS.every(spell=>spell.level===1&&spell.ritual)).toBe(true);
  expect(new Set(TOME_CANTRIP_OPTIONS.map(spell=>spell.id)).size).toBe(TOME_CANTRIP_OPTIONS.length);
  expect(new Set(TOME_RITUAL_OPTIONS.map(spell=>spell.id)).size).toBe(TOME_RITUAL_OPTIONS.length);
  const input:GuidedWarlockInput={...initial,invocations:['pact_of_tome'],tomeCantripIds:['guidance','starry_wisp','sacred_flame'],tomeRitualIds:['purify_food_and_drink','detect_poison_and_disease']};
  const state={...initialWarlockOneState(input),tomePresent:true};
  expect(calculateWarlockOne(input).level).toBe(1);
  expect(warlockSpellRule(input.tomeCantripIds![0])?.level).toBe(0);
  expect(validateWarlockCharacterSnapshot(JSON.parse(JSON.stringify(makeWarlockCharacterSnapshot(input,state)))).input.tomeRitualIds).toEqual(input.tomeRitualIds);
  expect(()=>calculateWarlockOne({...input,tomeRitualIds:['hex','purify_food_and_drink']})).toThrow();
 });
 it('permite repetir Descarga agonizante con trucos distintos, con historial y carga completos',()=>{
  const two=advanceWarlockToLevelTwo(initial,initialWarlockOneState(initial),repeatedLevelTwo);
  expect(two.input.invocations).toEqual(repeatedLevelTwo.invocations);
  expect(two.input.invocationOptions).toEqual(repeated);
  const traits=collectWarlockTraits(two.input,calculateWarlockOne(two.input)).traits.filter(trait=>trait.title==='Descarga agonizante');
  expect(traits).toHaveLength(2);
  expect(traits[0].id).not.toBe(traits[1].id);
  expect(traits.map(trait=>trait.details?.join(' '))).toEqual([expect.stringContaining('Descarga sobrenatural'),expect.stringContaining('Toque')]);
  expect(validateWarlockCharacterSnapshot(JSON.parse(JSON.stringify(makeWarlockCharacterSnapshot(two.input,two.state)))).input.invocationOptions).toEqual(repeated);
  const three=advanceWarlockToLevelThree(two.input,two.state,{subclassId:'fiend',invocations:two.input.invocations,
   invocationOptions:two.input.invocationOptions,cantripIds:two.input.cantripIds,preparedIds:[...two.input.preparedIds,'misty_step'],level3HitDieRoll:5});
  expect(three.input.level3History?.invocationOptions).toEqual(repeated);
  expect(previewWarlockLevelDown(three.input,three.state).snapshot.input.invocationOptions).toEqual(repeated);
 });
 it('rechaza repetir opciones sin parámetros distintos y conserva la limitación a una sustitución',()=>{
  expect(()=>advanceWarlockToLevelTwo(initial,initialWarlockOneState(initial),{...repeatedLevelTwo,invocationOptions:[{},{cantripId:'eldritch_blast'},{cantripId:'eldritch_blast'}]})).toThrow(/diferente/);
  expect(()=>advanceWarlockToLevelTwo(initial,initialWarlockOneState(initial),{...repeatedLevelTwo,invocationOptions:undefined})).toThrow(/instancia/);
  expect(()=>advanceWarlockToLevelTwo(initial,initialWarlockOneState(initial),{...repeatedLevelTwo,invocations:['pact_of_blade','pact_of_blade','agonizing_blast']})).toThrow(/repetibles/);
  expect(()=>advanceWarlockToLevelTwo(initial,initialWarlockOneState(initial),{...repeatedLevelTwo,invocations:['pact_of_blade','eldritch_spear','agonizing_blast'],invocationOptions:[{},{cantripId:'chill_touch'},{cantripId:'eldritch_blast'}]})).toThrow(/requisito/);
  const two=advanceWarlockToLevelTwo(initial,initialWarlockOneState(initial),repeatedLevelTwo);
  expect(()=>advanceWarlockToLevelThree(two.input,two.state,{subclassId:'fiend',invocations:['pact_of_chain','eldritch_mind','mask_of_many_faces'],
   cantripIds:two.input.cantripIds,preparedIds:[...two.input.preparedIds,'misty_step'],level3HitDieRoll:5})).toThrow(/sustituir/);
 });
 it('Lecciones de los Primeros puede repetirse para dotes distintas con competencias y magia',()=>{
  const opts=[{},{featId:'skilled' as const,featDetails:{skilledProficiencies:['skill:perception','tool:thieves_tools','tool:flute']}},
   {featId:'magic_initiate' as const,featDetails:{magicInitiate:{list:'druid' as const,spellcastingAbility:'wisdom' as const,cantrips:['guidance','druidcraft'],level1Spell:'goodberry'}}}];
  const two=advanceWarlockToLevelTwo(initial,initialWarlockOneState(initial),{...repeatedLevelTwo,
   invocations:['pact_of_blade','lessons_of_the_first_ones','lessons_of_the_first_ones'],invocationOptions:opts});
  const sheet=calculateWarlockOne(two.input);
  expect(sheet.skillProficiencies).toContain('perception');
  expect(sheet.featToolIds).toEqual(expect.arrayContaining(['thieves_tools','flute']));
  expect(sheet.featSpells?.map(spell=>spell.id)).toEqual(expect.arrayContaining(['goodberry','guidance','druidcraft']));
  expect(sheet.featIds).toEqual(['skilled','magic_initiate']);
  expect(()=>calculateWarlockOne({...two.input,invocationOptions:[opts[0],opts[1],opts[1]]})).toThrow(/diferente/);
 });
 it('los guardados anteriores sin parámetros siguen siendo válidos',()=>{
  const two=advanceWarlockToLevelTwo(initial,initialWarlockOneState(initial),{
   ...repeatedLevelTwo,invocations:['pact_of_blade','agonizing_blast','eldritch_spear'],invocationOptions:undefined});
  expect(two.input.invocationOptions).toBeUndefined();
  expect(calculateWarlockOne(two.input).level).toBe(2);
 });
});
