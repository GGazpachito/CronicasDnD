import {describe,it,expect} from 'vitest';
import {BACKGROUNDS} from '../src/guided';
import {BESTIARY_ENTRIES,findBestiaryCreature} from '../src/bestiary';
import {DRUID_SPELL_IDS,DRUID_SPELL_RULES,DRUID_SPELLS_PENDING,SHARED_SPELL_RULES,SHARED_CLASS_SPELL_LISTS} from '../src/shared-spell-catalog';
import {
 DRUID_DEFAULT_CANTRIPS,DRUID_DEFAULT_PREPARED,DRUID_DEFAULT_FORMS,
 calculateDruid,initialDruidState,advanceDruidToLevelTwo,lowerDruidToLevelOne,
 druidBestiaryBeasts,druidShapeAdvice,wildShapeLimits,activateDruidWildShape,adjustDruidWildShapeUses,shortRestDruid,longRestDruid,
 makeDruidSnapshot,validateDruidSnapshot,type GuidedDruidInput,
} from '../src/druid';

const base:GuidedDruidInput={classId:'druid',level:1,name:'Elaith',background:'acolyte',species:'dwarf',
 assignedAbilities:{strength:8,dexterity:14,constitution:13,intelligence:12,wisdom:15,charisma:10},
 increaseMode:'two_plus_one',plusTwoAbility:'wisdom',plusOneAbility:'intelligence',
 druidSkills:['nature','perception'],primalOrder:'magician',cantripIds:[...DRUID_DEFAULT_CANTRIPS,'guidance'],preparedIds:[...DRUID_DEFAULT_PREPARED]};
const nextSpell=DRUID_SPELL_RULES.find(spell=>spell.level===1&&!base.preparedIds.includes(spell.id))!.id;

describe('Paso 100: Druida 1–2 y Forma salvaje sobre Bestiario compartido',()=>{
 it('calcula el Druida de nivel 1 con magia, orden primordial, habilidades y PG',()=>{
  expect(Object.hasOwn(BACKGROUNDS,'acolyte')).toBe(true);
  const sheet=calculateDruid(base);
  expect(sheet.level).toBe(1);
  expect(sheet.abilityScores.wisdom).toBe(17);
  expect(sheet.spellSaveDC).toBe(13);
  expect(sheet.spellAttackBonus).toBe(5);
  expect(sheet.maximumHitPoints).toBe(10); // 8 + CON 1 + Tenacidad enana 1
  expect(sheet.skillBonuses.nature).toBeGreaterThan(sheet.abilityModifiers.intelligence+sheet.proficiencyBonus);
  expect(sheet.wildShapeMaximum).toBe(0);
  expect(initialDruidState(base).spellSlotsSpent).toEqual([false,false]);
 });
 it('forma conocida del nivel 2: cuatro bestias del catálogo central, no duplicadas',()=>{
  const beasts=druidBestiaryBeasts();
  expect(beasts.map(beast=>beast.id)).toEqual(expect.arrayContaining(['rat','spider','wolf','riding_horse']));
  expect(beasts.every(beast=>beast.sheet.creatureType==='Bestia')).toBe(true);
  expect(new Set(beasts.map(beast=>beast.id)).size).toBe(beasts.length);
  expect(wildShapeLimits(2)).toEqual({known:4,maximum:2,maxChallengeRating:0.25,fly:false});
  expect(wildShapeLimits(4).known).toBe(6);
  expect(wildShapeLimits(8)).toEqual({known:8,maximum:3,maxChallengeRating:1,fly:true});
  expect(wildShapeLimits(17).maximum).toBe(4);
  expect(druidShapeAdvice(2,findBestiaryCreature('bat')!).some(note=>note.includes('vuelo'))).toBe(true);
  expect(druidShapeAdvice(2,findBestiaryCreature('wolf')!)).toHaveLength(0);
  expect(findBestiaryCreature('wolf')?.sheet.hitPoints).toBe(11);
  expect(findBestiaryCreature('riding_horse')?.sheet.armorClass).toBe(11);
  expect(BESTIARY_ENTRIES.some(entry=>entry.category==='bestia')).toBe(true);
 });
 it('18 puntos de golpe máximos en nivel 2, transformación manual y descansos correctos',()=>{
  const level1=initialDruidState(base);
  const next=advanceDruidToLevelTwo(base,level1,{knownForms:DRUID_DEFAULT_FORMS,preparedIds:[...base.preparedIds,nextSpell],level2HitDieRoll:6});
  expect(next.input.level).toBe(2);
  expect(next.state.spellSlotsSpent).toHaveLength(3);
  expect(calculateDruid(next.input).maximumHitPoints).toBe(18);
  const transformed=activateDruidWildShape(next.input,next.state,'wolf');
  expect(transformed.wildShape).toEqual({remaining:1,activeShapeId:'wolf'});
  expect(transformed.temporaryHitPoints).toBe(2);
  expect(transformed.hitPointsCurrent).toBe(next.state.hitPointsCurrent);
  const twice=activateDruidWildShape(next.input,transformed,'rat');
  expect(twice.wildShape.remaining).toBe(0);
  expect(()=>activateDruidWildShape(next.input,twice,'spider')).toThrow(/usos/);
  expect(shortRestDruid(next.input,twice).wildShape.remaining).toBe(1);
  expect(adjustDruidWildShapeUses(next.input,twice,1).wildShape.remaining).toBe(1);
  expect(adjustDruidWildShapeUses(next.input,next.state,-1).wildShape.remaining).toBe(1);
  expect(longRestDruid(next.input,twice).wildShape).toEqual({remaining:2,activeShapeId:null});
 });
 it('guarda y carga la transformación y revierte nivel 2→1 sin borrar heridas',()=>{
  const original=initialDruidState(base);
  const next=advanceDruidToLevelTwo(base,original,{knownForms:DRUID_DEFAULT_FORMS,preparedIds:[...base.preparedIds,nextSpell]});
  const active=activateDruidWildShape(next.input,{...next.state,hitPointsCurrent:next.state.hitPointsCurrent-4},'wolf');
  const saved=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(next.input,active))));
  expect(saved.input.knownForms).toEqual(DRUID_DEFAULT_FORMS);
  expect(saved.druidState.wildShape.activeShapeId).toBe('wolf');
  const down=lowerDruidToLevelOne(saved.input,saved.druidState);
  expect(down.input.level).toBe(1);
  expect(down.input.knownForms).toBeUndefined();
  expect(down.state.wildShape.remaining).toBe(0);
  expect(down.state.wildShape.activeShapeId).toBeNull();
  expect(calculateDruid(down.input).maximumHitPoints-down.state.hitPointsCurrent).toBe(4);
  expect(validateDruidSnapshot(makeDruidSnapshot(down.input,down.state)).input.level).toBe(1);
 });
 it('resuelve toda la lista de nivel 1 sin copiar fichas fuera del catálogo compartido',()=>{
  expect(SHARED_CLASS_SPELL_LISTS.some(list=>list.id==='druid')).toBe(true);
  expect(new Set(SHARED_SPELL_RULES.map(spell=>spell.id)).size).toBe(SHARED_SPELL_RULES.length);
  expect(DRUID_SPELL_IDS).toContain('druidcraft');
  expect(DRUID_SPELL_IDS).toContain('thunderwave');
  expect(DRUID_SPELL_IDS).toContain('speak_with_animals');
  expect(DRUID_SPELL_RULES.every(spell=>SHARED_SPELL_RULES.some(shared=>shared===spell))).toBe(true);
  expect(DRUID_SPELLS_PENDING).toEqual([]);
  expect(DRUID_SPELL_RULES.filter(spell=>spell.level===1)).toHaveLength(18);
  const added=['animal_friendship','create_or_destroy_water','cure_wounds','entangle','faerie_fire','goodberry','healing_word'];
  for(const id of added){
   expect(DRUID_SPELL_RULES.find(rule=>rule.id===id)?.level).toBe(1);
   expect(SHARED_SPELL_RULES.filter(rule=>rule.id===id)).toHaveLength(1);
  }
  expect(DRUID_SPELL_RULES.find(rule=>rule.id==='cure_wounds')?.rolls).toEqual([{label:'Curación',formula:'2d8'}]);
  expect(DRUID_SPELL_RULES.find(rule=>rule.id==='healing_word')?.rolls).toEqual([{label:'Curación',formula:'2d4'}]);
  expect(DRUID_SPELL_RULES.find(rule=>rule.id==='goodberry')?.rolls).toEqual([]);
  expect(calculateDruid({...base,preparedIds:['cure_wounds','healing_word','entangle','goodberry']}).preparedCount).toBe(4);
 });
 it('rechaza estructuras de guardado y elecciones inválidas, sin mutar el input original',()=>{
  expect(()=>calculateDruid({...base,cantripIds:['druidcraft']})).toThrow(/trucos/);
  expect(()=>calculateDruid({...base,knownForms:DRUID_DEFAULT_FORMS})).toThrow(/nivel 1/);
  expect(()=>advanceDruidToLevelTwo(base,initialDruidState(base),{knownForms:['wolf','wolf','rat','spider'],preparedIds:[...base.preparedIds,nextSpell]})).toThrow(/cuatro formas/);
  expect(()=>validateDruidSnapshot({schemaVersion:5,ruleset:'dnd-2024',input:{...base,injected:true},druidState:initialDruidState(base)})).toThrow(/desconocidas/);
  expect(base.level).toBe(1);
 });
});
