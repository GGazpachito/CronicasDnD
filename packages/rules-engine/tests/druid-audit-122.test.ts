import {describe,it,expect} from 'vitest';
import {findBestiaryCreature,challengeRatingValue} from '../src/bestiary';
import {DRUID_SRD_SPELL_IDS} from '../src/druid-spell-list';
import {DRUID_LANDS,circleLandSpellIds} from '../src/druid-circle-land';
import {DRUID_SPELLS_PENDING,SHARED_SPELL_RULES} from '../src/shared-spell-catalog';
import {DRUID_RESTRICTED_MATERIALS,druidBeastSpellAdvice} from '../src/druid-beast-spells';
import {DRUID_DEFAULT_CANTRIPS,DRUID_DEFAULT_PREPARED,DRUID_DEFAULT_FORMS,calculateDruid,initialDruidState,advanceDruidToLevelTwo,advanceDruidToLevelThree,lowerDruidToLevelTwo,lowerDruidToLevelOne,activateDruidWildShape,dismissDruidWildShape,shortRestDruid,longRestDruid,druidBestiaryBeasts,druidShapeAdvice,setDruidWildShapeEquipment,makeDruidSnapshot,validateDruidSnapshot,type GuidedDruidInput} from '../src/druid';
import {projectDruidActiveForm} from '../src/druid-active-form';

const base:GuidedDruidInput={classId:'druid',level:1,name:'Elaith',background:'acolyte',species:'dwarf',
 assignedAbilities:{strength:8,dexterity:14,constitution:13,intelligence:12,wisdom:15,charisma:10},
 increaseMode:'two_plus_one',plusTwoAbility:'wisdom',plusOneAbility:'intelligence',
 druidSkills:['nature','perception'],primalOrder:'magician',cantripIds:[...DRUID_DEFAULT_CANTRIPS,'guidance'],preparedIds:[...DRUID_DEFAULT_PREPARED]};
function level2(){return advanceDruidToLevelTwo(base,initialDruidState(base),{knownForms:DRUID_DEFAULT_FORMS,preparedIds:[...base.preparedIds,'cure_wounds']});}
const materials={protection_from_evil_and_good:[25,true],augury:[25,false],continual_flame:[50,true],revivify:[300,true],divination:[25,true],stoneskin:[100,true],awaken:[1000,true],greater_restoration:[100,true],planar_binding:[1000,true],reincarnate:[1000,true],scrying:[1000,false],find_the_path:[100,false],heroes_feast:[1000,true],plane_shift:[250,false],symbol:[1000,true],shapechange:[1500,false],true_resurrection:[25000,true],find_familiar:[10,true]} as const;

describe('Paso 122 · Bestiario y conjuros de bestia',()=>{
 it('conserva 64 bestias del capítulo de animales y añade el bloque de Mosca gigante sin duplicar alias',()=>{
  const beasts=druidBestiaryBeasts();
  expect(beasts).toHaveLength(65);expect(new Set(beasts.map(b=>b.id)).size).toBe(65);
  expect([0,1/8,1/4,1/2,1].map(cr=>beasts.filter(b=>challengeRatingValue(b.sheet.challengeRating)===cr).length)).toEqual([25,9,15,8,8]);
  expect([2,4,8].map(level=>beasts.filter(b=>!druidShapeAdvice(level,b).length).length)).toEqual([39,46,65]);
  expect(beasts.some(b=>['poisonous_snake','giant_eagle','giant_vulture','giant_owl','flying_snake'].includes(b.id))).toBe(false);
  const fly=findBestiaryCreature('giant_fly')!;expect(fly.sheet).toMatchObject({creatureType:'Bestia',size:'Grande',armorClass:11,hitPoints:19,challengeRating:'0',attacks:[]});
  expect(druidShapeAdvice(7,fly).some(w=>w.includes('vuelo'))).toBe(true);expect(druidShapeAdvice(8,fly)).toEqual([]);
 });
 it('recupera rasgos y acciones omitidos en los bloques compartidos',()=>{
  expect(findBestiaryCreature('cat')!.sheet.traits).toContain('Saltador');
  expect(findBestiaryCreature('crab')!.sheet.traits).toContain('Anfibio');
  expect(findBestiaryCreature('lizard')!.sheet.traits).toContain('techos');
  expect(findBestiaryCreature('rat')!.sheet.traits).toContain('ataques de oportunidad');
  expect(findBestiaryCreature('spider')!.sheet.traits).toContain('misma red');
  expect(findBestiaryCreature('frog')!.sheet.traits).toContain('10 pies de longitud');
  expect(findBestiaryCreature('raven')!.sheet.traits).toContain('CD 10');
  expect(findBestiaryCreature('octopus')!.sheet.actions).toContain('1 minuto');
  expect(findBestiaryCreature('giant_frog')!.sheet.actions).toContain('deja de estar agarrada');
 });
 it('contrasta los 17 conjuros de coste indicado del Druida más Encontrar familiar',()=>{
  expect(Object.keys(DRUID_RESTRICTED_MATERIALS).sort()).toEqual(Object.keys(materials).sort());
  for(const [id,[costGp,consumed]] of Object.entries(materials)){
   expect(DRUID_RESTRICTED_MATERIALS[id]).toMatchObject({costGp,consumed});
   expect(druidBeastSpellAdvice(18,true,{id})?.status).toBe('restricted');
  }
  expect(druidBeastSpellAdvice(18,true,{id:'find_familiar'})?.message).toContain('Compañero salvaje');
 });
 it('clasifica las 137 referencias únicas de clase y terrenos sin huecos',()=>{
  expect(DRUID_SPELLS_PENDING).toEqual([]);
  const ids=new Set<string>([...DRUID_SRD_SPELL_IDS,...DRUID_LANDS.flatMap(land=>circleLandSpellIds(land,9))]);expect(ids.size).toBe(137);
  for(const id of ids){const spell=SHARED_SPELL_RULES.find(rule=>rule.id===id);expect(spell,`Falta ${id}`).toBeDefined();
   const expected=Object.hasOwn(materials,id)?'restricted':'allowed';
   expect(druidBeastSpellAdvice(18,true,spell!)?.status,id).toBe(expected);
  }
  expect(druidBeastSpellAdvice(18,true,{id:'unknown',components:'V, S, M'})?.status).toBe('review');
  expect(druidBeastSpellAdvice(17,true,{id:'cure_wounds'})?.status).toBe('restricted');
  expect(druidBeastSpellAdvice(18,false,{id:'cure_wounds'})).toBeUndefined();
 });
});

describe('Paso 122 · Declaraciones de equipo de Forma salvaje',()=>{
 it('deriva CA por equipo confirmado sin acumular fórmulas ni cambiar el inventario',()=>{
  const two=level2(),active=activateDruidWildShape(two.input,two.state,'wolf');
  const inventory=JSON.stringify(calculateDruid(two.input).inventory),original=JSON.stringify(findBestiaryCreature('wolf')!.sheet);
  expect(projectDruidActiveForm(two.input,active)!.sheet.armorClass).toBe(12);
  const armor=setDruidWildShapeEquipment(two.input,active,{armor:'worn',shield:'merged'});
  expect(projectDruidActiveForm(two.input,armor)!.sheet.armorClass).toBe(13);
  const shield=setDruidWildShapeEquipment(two.input,active,{armor:'dropped',shield:'worn'});
  expect(projectDruidActiveForm(two.input,shield)!.sheet.armorClass).toBe(14);
  const both=setDruidWildShapeEquipment(two.input,active,{armor:'worn',shield:'worn'});
  expect(projectDruidActiveForm(two.input,both)!.sheet.armorClass).toBe(15);
  expect(both.wildShape.remaining).toBe(active.wildShape.remaining);expect(both.hitPointsCurrent).toBe(active.hitPointsCurrent);
  expect(JSON.stringify(calculateDruid(two.input).inventory)).toBe(inventory);expect(JSON.stringify(findBestiaryCreature('wolf')!.sheet)).toBe(original);
 });
 it('conserva declaraciones en el esquema 5, limpia al terminar y mantiene guardados antiguos',()=>{
  const two=level2(),active=activateDruidWildShape(two.input,two.state,'wolf');
  const both=setDruidWildShapeEquipment(two.input,active,{armor:'worn',shield:'worn'});
  expect(validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(two.input,both)))).druidState).toEqual(both);
  expect(validateDruidSnapshot(makeDruidSnapshot(two.input,active)).druidState.wildShape.equipment).toBeUndefined();
  expect(shortRestDruid(two.input,both).wildShape.equipment).toEqual(both.wildShape.equipment);
  expect(dismissDruidWildShape(both).wildShape.equipment).toBeUndefined();
  expect(longRestDruid(two.input,both).wildShape.equipment).toBeUndefined();
  expect(activateDruidWildShape(two.input,both,'rat').wildShape.equipment).toBeUndefined();
  expect(lowerDruidToLevelOne(two.input,both).state.wildShape.equipment).toBeUndefined();
 });
 it('conserva la declaración en una transición de nivel compatible',()=>{
  const two=level2(),active=activateDruidWildShape(two.input,two.state,'wolf');
  const both=setDruidWildShapeEquipment(two.input,active,{armor:'worn',shield:'worn'});
  const three=advanceDruidToLevelThree(two.input,both,{circleLand:'arid',preparedIds:[...two.input.preparedIds,'moonbeam']});
  expect(three.state.wildShape.equipment).toEqual(both.wildShape.equipment);
  const down=lowerDruidToLevelTwo(three.input,three.state);
  expect(down.state.wildShape.equipment).toEqual(both.wildShape.equipment);
 });
 it('no concede bonificadores de objetos inexistentes y rechaza declaraciones inválidas',()=>{
  const two=level2(),input={...two.input,equipmentChoice:'gold' as const},active=activateDruidWildShape(input,initialDruidState(input),'wolf');
  const both=setDruidWildShapeEquipment(input,active,{armor:'worn',shield:'worn'});
  expect(both.wildShape.equipment).toEqual({armorId:null,armor:'merged',shield:'merged'});
  expect(projectDruidActiveForm(input,both)!.sheet.armorClass).toBe(12);
  expect(()=>setDruidWildShapeEquipment(input,dismissDruidWildShape(active),{armor:'worn',shield:'worn'})).toThrow(/Equipo de Forma salvaje/);
  const invalid=JSON.parse(JSON.stringify(makeDruidSnapshot(input,both)));invalid.druidState.wildShape.equipment.armor='invented';
  expect(()=>validateDruidSnapshot(invalid)).toThrow(/Equipo de Forma salvaje/);
 });
});
