import {describe,it,expect} from 'vitest';
import * as m from '../src/monk';
import {monkProgression} from '../src/monk-progression';

type Character={input:m.GuidedMonkInput;state:m.MonkState};
const base:m.GuidedMonkInput={...m.defaultMonkInput(),name:'Auditoría del Monje'};
const initial=():Character=>({input:base,state:m.initialMonkState(base)});
const up:readonly ((c:Character)=>Character)[]=[
 c=>m.advanceMonkToLevelTwo(c.input,c.state),c=>m.advanceMonkToLevelThree(c.input,c.state),
 c=>m.advanceMonkToLevelFour(c.input,c.state,{mode:'plus_two',first:'dexterity'}),
 c=>m.advanceMonkToLevelFive(c.input,c.state),c=>m.advanceMonkToLevelSix(c.input,c.state),
 c=>m.advanceMonkToLevelSeven(c.input,c.state),c=>m.advanceMonkToLevelEight(c.input,c.state,{mode:'plus_two',first:'wisdom'}),
 c=>m.advanceMonkToLevelNine(c.input,c.state),c=>m.advanceMonkToLevelTen(c.input,c.state),
 c=>m.advanceMonkToLevelEleven(c.input,c.state),c=>m.advanceMonkToLevelTwelve(c.input,c.state,{mode:'plus_two',first:'wisdom'}),
 c=>m.advanceMonkToLevelThirteen(c.input,c.state),c=>m.advanceMonkToLevelFourteen(c.input,c.state),
 c=>m.advanceMonkToLevelFifteen(c.input,c.state),c=>m.advanceMonkToLevelSixteen(c.input,c.state,{mode:'plus_two',first:'wisdom'}),
 c=>m.advanceMonkToLevelSeventeen(c.input,c.state),c=>m.advanceMonkToLevelEighteen(c.input,c.state),
 c=>m.advanceMonkToLevelNineteen(c.input,c.state,{epicBoon:{id:'fate',ability:'dexterity'}}),c=>m.advanceMonkToLevelTwenty(c.input,c.state),
];
const down:readonly ((input:m.GuidedMonkInput,state:m.MonkState)=>Character)[]=[
 m.lowerMonkToLevelOne,m.lowerMonkToLevelTwo,m.lowerMonkToLevelThree,m.lowerMonkToLevelFour,m.lowerMonkToLevelFive,
 m.lowerMonkToLevelSix,m.lowerMonkToLevelSeven,m.lowerMonkToLevelEight,m.lowerMonkToLevelNine,m.lowerMonkToLevelTen,
 m.lowerMonkToLevelEleven,m.lowerMonkToLevelTwelve,m.lowerMonkToLevelThirteen,m.lowerMonkToLevelFourteen,m.lowerMonkToLevelFifteen,
 m.lowerMonkToLevelSixteen,m.lowerMonkToLevelSeventeen,m.lowerMonkToLevelEighteen,m.lowerMonkToLevelNineteen,
];
function at(level:number):Character{return up.slice(0,level-1).reduce((c,advance)=>advance(c),initial());}
const rows=Array.from({length:20},(_,i)=>i+1);
const proficiency=[2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,6,6,6,6];
const die=[6,6,6,6,8,8,8,8,8,8,10,10,10,10,10,10,12,12,12,12];
const movement=[0,10,10,10,10,15,15,15,15,20,20,20,20,25,25,25,25,30,30,30];

describe('Paso 138 · auditoría integral del Monje',()=>{
 it('contrasta las 20 filas de la tabla SRD 5.2.1, p. 50',()=>{
  for(const n of rows)expect(monkProgression(n)).toMatchObject({level:n,implemented:true,proficiencyBonus:proficiency[n-1],martialArtsDie:die[n-1],focusMaximum:n===1?0:n,unarmoredMovement:movement[n-1],subclass:n>=3?'open_hand':undefined});
 });
 it('recorre los 19 ascensos y 19 descensos, con guardado válido en cada nivel',()=>{
  let c=initial();c={...c,state:{...c.state,hitPointsCurrent:7,temporaryHitPoints:3,spentHitDice:1,heroicInspiration:false}};
  const start=m.makeMonkSnapshot(c.input,c.state);
  for(const n of rows){
   if(n>1)c=up[n-2](c);
   const s=m.calculateMonk(c.input);expect(s.level).toBe(n);expect(s.maximumHitPoints).toBe(10+7*(n-1));
   expect(s.maximumHitPoints-c.state.hitPointsCurrent).toBe(3);expect(s.hitDice.total).toBe(n);
   expect(s.trainedSaves.size).toBe(n>=14?6:2);expect(c.state.temporaryHitPoints).toBe(3);expect(c.state.spentHitDice).toBe(1);expect(c.state.heroicInspiration).toBe(false);
   const snap=m.makeMonkSnapshot(c.input,c.state);expect(m.validateMonkSnapshot(JSON.parse(JSON.stringify(snap)))).toEqual(snap);
  }
  for(let n=20;n>1;n--){expect(m.previewMonkLevelDown(c.input,c.state)).toMatchObject({fromLevel:n,toLevel:n-1});c=down[n-2](c.input,c.state);const s=m.calculateMonk(c.input);expect(s.maximumHitPoints-c.state.hitPointsCurrent).toBe(3);m.makeMonkSnapshot(c.input,c.state);}
  expect(m.makeMonkSnapshot(c.input,c.state)).toEqual(start);
 });
 it('conserva 0 PG al editar Constitución y no crea una curación',()=>{
  const c=at(6);const low={...c.input,assignedAbilities:{...c.input.assignedAbilities,strength:13,constitution:10}};
  const damaged={...m.initialMonkState(low),hitPointsCurrent:0,temporaryHitPoints:3,focusRemaining:1,uncannyMetabolismUsed:true,wholenessOfBodySpent:1,spentHitDice:2};
  expect(m.reconcileMonkEditedState(low,c.input,damaged)).toEqual(damaged);
 });
 it('conserva PG perdidos y valida el estado de una edición de origen',()=>{
  const c=at(6);const low={...c.input,assignedAbilities:{...c.input.assignedAbilities,strength:13,constitution:10}};
  const damaged={...m.initialMonkState(low),hitPointsCurrent:m.calculateMonk(low).maximumHitPoints-4,focusRemaining:1,wholenessOfBodySpent:1};
  const next=m.reconcileMonkEditedState(low,c.input,damaged);expect(next).toEqual({...damaged,hitPointsCurrent:m.calculateMonk(c.input).maximumHitPoints-4});
  expect(()=>m.reconcileMonkEditedState(low,at(7).input,damaged)).toThrow();
 });
 it('el dardo usa la mejor característica por Sutileza aun sin Artes marciales',()=>{
  const input:m.GuidedMonkInput={...base,assignedAbilities:{strength:15,dexterity:10,constitution:13,intelligence:8,wisdom:14,charisma:12},inventoryActions:[{type:'add',itemId:'dart',quantity:1},{type:'equip_weapon',weaponId:'dart',equipped:true}]};
  const s=m.calculateMonk(input);expect(s.martialArts).toBe(false);expect(m.isMonkWeapon('dart')).toBe(false);expect(m.monkWeaponTrained('dart')).toBe(true);
  expect(m.monkAttackProfiles(s).find(p=>p.weaponId==='dart')).toMatchObject({ability:'strength',trained:true,attackBonus:4,damageBonus:2,damageDice:{count:1,sides:4}});
 });
 it('distingue competencia de ballesta de mano y elegibilidad marcial',()=>{
  expect(m.monkWeaponTrained('hand_crossbow')).toBe(true);expect(m.isMonkWeapon('hand_crossbow')).toBe(false);
  expect(m.monkWeaponTrained('shortbow')).toBe(true);expect(m.isMonkWeapon('shortbow')).toBe(false);
  expect(m.monkWeaponTrained('greatsword')).toBe(false);expect(m.isMonkWeapon('shortsword')).toBe(true);
 });
 it('iniciativa normal de nivel 2 no recupera concentración; metabolismo sí',()=>{
  const c=at(2);const spent={...c.state,focusRemaining:0,hitPointsCurrent:3};
  expect(m.resolveMonkInitiativeFocus(c.input,spent)).toEqual(spent);
  const activated=m.resolveMonkInitiativeFocus(c.input,spent,4);expect(activated).toMatchObject({focusRemaining:2,hitPointsCurrent:9,uncannyMetabolismUsed:true});
  expect(()=>m.resolveMonkInitiativeFocus(c.input,activated,1)).toThrow();
 });
 it('iniciativa de nivel 15 mantiene al menos cuatro sin duplicar metabolismo',()=>{
  const c=at(15),spent={...c.state,focusRemaining:1,hitPointsCurrent:3};
  expect(m.resolveMonkInitiativeFocus(c.input,spent)).toEqual({...spent,focusRemaining:4});
  expect(m.resolveMonkInitiativeFocus(c.input,{...spent,focusRemaining:6})).toEqual({...spent,focusRemaining:6});
  expect(m.resolveMonkInitiativeFocus(c.input,spent,10)).toMatchObject({focusRemaining:15,hitPointsCurrent:28,uncannyMetabolismUsed:true});
 });
 it('revisa disponibilidad de rasgos de subclase en los cuatro niveles',()=>{
  const unlocks=[['monk:level3:open_hand',3],['monk:level6:wholeness',6],['monk:level11:fleet_step',11],['monk:level17:quivering_palm',17]] as const;
  for(const n of rows){const c=at(n);const traits=m.monkTraits(c.input,m.calculateMonk(c.input)).traits;for(const [id,level] of unlocks)expect(traits.some(t=>t.id===id&&t.group==='subclass')).toBe(n>=level);}
 });
 it('Paso del viento intensificado explicita el coste de transportar a otra criatura',()=>{
  const c=at(10);const traits=m.monkTraits(c.input,m.calculateMonk(c.input)).traits;
  expect(traits.find(t=>t.id==='monk:level2:wind')?.details.some(t=>t.includes('Al gastar ese punto'))).toBe(true);
 });
});
