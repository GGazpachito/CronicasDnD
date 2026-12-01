import {describe,expect,it} from 'vitest';
import {challengeRatingValue} from '../src/bestiary';
import {DRUID_SPELL_RULES} from '../src/shared-spell-catalog';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,calculateDruid,druidBestiaryBeasts,DRUID_DEFAULT_FORMS,initialDruidState,longRestDruid,lowerDruidToLevelThree,makeDruidSnapshot,validateDruidSnapshot,wildShapeLimits,type GuidedDruidInput} from '../src/druid';
import {basicEquippedWeaponProfiles} from '../src/basic-weapon-profile';

const base:GuidedDruidInput={classId:'druid',level:1,name:'Roble de Tierra',background:'acolyte',species:'dwarf',
 assignedAbilities:{strength:8,dexterity:14,constitution:13,intelligence:12,wisdom:15,charisma:10},
 increaseMode:'two_plus_one',plusTwoAbility:'wisdom',plusOneAbility:'intelligence',
 druidSkills:['nature','perception'],primalOrder:'magician',
 cantripIds:['druidcraft','produce_flame','guidance'],preparedIds:['charm_person','detect_magic','jump','thunderwave']};
const nextSpell=(ids:readonly string[])=>DRUID_SPELL_RULES.find(rule=>rule.level===2&&!ids.includes(rule.id))!.id;
const fifth=DRUID_SPELL_RULES.find(rule=>rule.level===1&&!base.preparedIds.includes(rule.id)&&rule.id!=='speak_with_animals')!.id;
const two=advanceDruidToLevelTwo(base,initialDruidState(base),{knownForms:DRUID_DEFAULT_FORMS,preparedIds:[...base.preparedIds,fifth],level2HitDieRoll:6});
const three=advanceDruidToLevelThree(two.input,two.state,{circleLand:'polar',preparedIds:[...two.input.preparedIds,nextSpell(two.input.preparedIds)],level3HitDieRoll:7});
const newForms=druidBestiaryBeasts().filter(beast=>!three.input.knownForms?.includes(beast.id)&&challengeRatingValue(beast.sheet.challengeRating)<=0.5&&!/vuelo/i.test(beast.sheet.speed)).slice(0,2).map(beast=>beast.id);
const choices={knownForms:[...three.input.knownForms!,...newForms],preparedIds:[...three.input.preparedIds,nextSpell(three.input.preparedIds)],cantripIds:[...three.input.cantripIds,'shillelagh'],level4HitDieRoll:5};

describe('Paso 104 · Druida 4, dotes, magia y Forma salvaje (SRD 5.2.1)',()=>{
 it('amplía Forma salvaje a seis formas y VD 1/2 sin vuelo, con siete preparados y 4+3 ranuras',()=>{
  expect(newForms).toHaveLength(2);
  expect(wildShapeLimits(4)).toMatchObject({known:6,maxChallengeRating:0.5,fly:false,maximum:2});
  const damaged={...three.state,hitPointsCurrent:three.state.hitPointsCurrent-4,spellSlotsSpent:[true,false,true,false,true,false]};
  const four=advanceDruidToLevelFour(three.input,damaged,{...choices,improvement:{mode:'two_ones',first:'wisdom',second:'constitution'}});
  const before=calculateDruid(three.input),after=calculateDruid(four.input);
  expect(after.level).toBe(4);
  expect(after.abilityScores.wisdom).toBe(before.abilityScores.wisdom+1);
  expect(after.abilityScores.constitution).toBe(before.abilityScores.constitution+1);
  expect(after.maximumHitPoints).toBe(before.maximumHitPoints+5+after.abilityModifiers.constitution+1+3);
  expect(after.spellSaveDC).toBe(before.spellSaveDC+1);
  expect(after.preparedCount).toBe(7);
  expect(after.cantripCount).toBe(4);
  expect(after.slotCount).toBe(7);
  expect(four.state.spellSlotsSpent).toEqual([true,false,true,false,true,false,false]);
  expect(after.maximumHitPoints-four.state.hitPointsCurrent).toBe(4);
  expect(four.state.wildShape).toEqual(damaged.wildShape);
  expect(four.input.knownForms).toHaveLength(6);
  expect(longRestDruid(four.input,four.state).spellSlotsSpent).toEqual(Array(7).fill(false));
  expect(validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(four.input,four.state)))).input.level).toBe(4);
 });

 it('baja de 4 a 3 restaurando preparados, trucos, formas y gastos sin perder el terreno',()=>{
  const four=advanceDruidToLevelFour(three.input,three.state,{...choices,improvement:{mode:'plus_two',first:'wisdom'}});
  const lowered=lowerDruidToLevelThree(four.input,{...four.state,hitPointsCurrent:four.state.hitPointsCurrent-3,spellSlotsSpent:[false,true,false,true,false,true,true]});
  expect(lowered.input.level).toBe(3);
  expect(lowered.input.cantripIds).toEqual(three.input.cantripIds);
  expect(lowered.input.preparedIds).toEqual(three.input.preparedIds);
  expect(lowered.input.knownForms).toEqual(three.input.knownForms);
  expect(lowered.input.circleLand).toBe('polar');
  expect(lowered.input.level4Improvement).toBeUndefined();
  expect(lowered.state.spellSlotsSpent).toEqual([false,true,false,true,false,true]);
  expect(calculateDruid(lowered.input).maximumHitPoints-lowered.state.hitPointsCurrent).toBe(3);
  expect(calculateDruid(lowered.input).abilityScores.wisdom).toBe(calculateDruid(three.input).abilityScores.wisdom);
 });

 it('aplica Alerta a iniciativa y Competente a habilidades, y refleja mejoras en armas equipadas',()=>{
  const alert=advanceDruidToLevelFour(three.input,three.state,{...choices,improvement:{mode:'feat',feat:'alert',first:'wisdom'}});
  const alertSheet=calculateDruid(alert.input);
  expect(alertSheet.initiative).toBe(calculateDruid(three.input).initiative+alertSheet.proficiencyBonus);
  expect(alertSheet.featIds).toEqual(['alert']);
  const skilled=advanceDruidToLevelFour(three.input,three.state,{...choices,improvement:{mode:'feat',feat:'skilled',first:'wisdom',details:{skilledProficiencies:['skill:stealth','skill:athletics','tool:alchemists_supplies']}}});
  const skilledSheet=calculateDruid(skilled.input);
  expect(skilledSheet.trainedSkills.has('stealth')).toBe(true);
  expect(skilledSheet.trainedSkills.has('athletics')).toBe(true);
  expect(skilledSheet.featToolIds).toEqual(['alchemists_supplies']);
  const improved=advanceDruidToLevelFour(three.input,three.state,{...choices,improvement:{mode:'plus_two',first:'strength'}});
  const weaponBefore=basicEquippedWeaponProfiles(calculateDruid(three.input).inventory,calculateDruid(three.input).abilityScores,2)[0];
  const weaponAfter=basicEquippedWeaponProfiles(calculateDruid(improved.input).inventory,calculateDruid(improved.input).abilityScores,2)[0];
  expect(weaponAfter.attackBonus).toBe(weaponBefore.attackBonus+1);
  expect(weaponAfter.damageBonus).toBe(weaponBefore.damageBonus+1);
 });

 it('añade Iniciado en la Magia a la fuente transversal y valida los requisitos del SRD',()=>{
  const selection={list:'wizard' as const,spellcastingAbility:'intelligence' as const,cantrips:['fire_bolt','mage_hand'],level1Spell:'magic_missile'};
  const selected=advanceDruidToLevelFour(three.input,three.state,{...choices,improvement:{mode:'feat',feat:'magic_initiate',first:'wisdom',details:{magicInitiate:selection}}});
  const sheet=calculateDruid(selected.input);
  expect(sheet.featSpells.map(spell=>spell.id)).toEqual(['fire_bolt','mage_hand','magic_missile']);
  expect(sheet.featSpells[2].freeCastPerLongRest).toBe(true);
  expect(sheet.featSpells[2].spellcastingAbility).toBe('intelligence');
  expect(()=>advanceDruidToLevelFour(three.input,three.state,{...choices,improvement:{mode:'feat',feat:'magic_initiate',first:'wisdom',details:{magicInitiate:{...selection,list:'cleric',cantrips:['guidance','light'],level1Spell:'bless'}}}})).toThrow(/otra lista/);
  expect(()=>advanceDruidToLevelFour(three.input,three.state,{...choices,improvement:{mode:'feat',feat:'grappler',first:'wisdom'}})).toThrow(/Presa/);
 });

 it('rechaza omisiones estructurales y mantiene intactos los guardados anteriores',()=>{
  expect(()=>calculateDruid({...three.input,level4Improvement:{mode:'plus_two',first:'wisdom'}})).toThrow(/nivel 4/);
  expect(()=>advanceDruidToLevelFour(three.input,three.state,{...choices,knownForms:three.input.knownForms!,improvement:{mode:'plus_two',first:'wisdom'}})).toThrow(/seis formas/);
  expect(()=>advanceDruidToLevelFour(three.input,three.state,{...choices,cantripIds:three.input.cantripIds,improvement:{mode:'plus_two',first:'wisdom'}})).toThrow(/truco adicional/);
  expect(()=>advanceDruidToLevelFour(three.input,three.state,{...choices,improvement:{mode:'plus_two',first:'wisdom'},level4HitDieRoll:9})).toThrow(/nivel 4/);
  expect(validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(three.input,three.state)))).input.level).toBe(3);
 });
});
