import {describe,it,expect} from 'vitest';
import {calculateRogue,defaultRogueInput,initialRogueState,makeRogueSnapshot,validateRogueSnapshot,consumeRogueStrokeOfLuck,shortRestRogue,longRestRogue,adjustRogueHealth,rogueTraits,rogueCunningStrikePlan,rollRogueSneakDamage,type GuidedRogueInput} from '../src/rogue';
import {advanceRogue,lowerRogue,previewRogueLevelDown} from '../src/rogue-level-two-three';
import {rogueScrollPlan,rollRogueScrollCheck} from '../src/rogue-magic-device';
import type {FighterAbilityImprovement} from '../src/progression';
const dex:FighterAbilityImprovement={mode:'plus_two',first:'dexterity'};
const con:FighterAbilityImprovement={mode:'plus_two',first:'constitution'};
const int:FighterAbilityImprovement={mode:'plus_two',first:'intelligence'};
const mixed:FighterAbilityImprovement={mode:'two_ones',first:'dexterity',second:'wisdom'};
function makeLevels(overrides:Partial<GuidedRogueInput>={}){
 const input:GuidedRogueInput={...defaultRogueInput(),name:'Auditoría Pícaro',...overrides};
 let current={input,state:initialRogueState(input)};
 const list=[current];
 for(let target=2;target<=20;target++){
  current=advanceRogue(current.input,current.state,{hitDieRoll:5,...(target===4?{improvement:dex}:target===8?{improvement:con}:target===10?{improvement:mixed}:target===12?{improvement:int}:target===16?{improvement:con}:{}),...(target===6?{additionalExpertise:['acrobatics','perception'] as const}:{}),...(target===19?{epicBoon:{id:'night_spirit',ability:'dexterity'} as const}:{})});
  list.push(current);
 }
 return list;
}
describe('Pícaro · regresión integrada 170',()=>{
 it('guarda y recupera las elecciones de cada nivel y vuelve a nivel 1 sin perder las iniciales',()=>{
  const list=makeLevels();
  for(const entry of list){const sheet=calculateRogue(entry.input);expect(sheet.hitDice).toEqual({total:entry.input.level,die:8});expect(validateRogueSnapshot(makeRogueSnapshot(entry.input,entry.state))).toEqual(makeRogueSnapshot(entry.input,entry.state));}
  let current=list[19]!;
  for(let level=20;level>1;level--){current=lowerRogue(current.input,current.state);expect(current.input).toEqual(list[level-2]!.input);}
  expect(current.input).toEqual(list[0]!.input);
 });
 it('la previsualización del descenso informa del total de dados, no de la reserva de sesión',()=>{
  const {input,state}=makeLevels()[19]!;
  const preview=previewRogueLevelDown(input,{...state,spentHitDice:8});
  expect(preview.changes.find(change=>change.title==='Dados de golpe')).toEqual({title:'Dados de golpe',description:'20d8 → 19d8'});
  expect(preview.snapshot.rogueState.spentHitDice).toBe(8);
 });
 it('descanso corto sin dados explícitos: restaura suerte, no cura ni gasta dados de golpe',()=>{
  const {input,state}=makeLevels()[19]!;
  const hurt={...consumeRogueStrokeOfLuck(input,state),hitPointsCurrent:state.hitPointsCurrent-9,temporaryHitPoints:3,spentHitDice:4};
  const rested=shortRestRogue(input,hurt);
  expect(rested.hitPointsCurrent).toBe(hurt.hitPointsCurrent);
  expect(rested.temporaryHitPoints).toBe(3);
  expect(rested.spentHitDice).toBe(4);
  expect(rested.strokeOfLuckUsed).toBeUndefined();
  const healed=adjustRogueHealth(input,rested,4);
  expect(healed.hitPointsCurrent).toBe(hurt.hitPointsCurrent+4);
  expect(healed.spentHitDice).toBe(4);
 });
 it('descanso largo restaura PG, suerte y reserva histórica; permite cambiar las maestrías',()=>{
  const {input,state}=makeLevels()[19]!;
  const hurt={...consumeRogueStrokeOfLuck(input,state),hitPointsCurrent:state.hitPointsCurrent-9,temporaryHitPoints:3,spentHitDice:4};
  const rested=longRestRogue(input,hurt,['dagger','shortsword']);
  expect(rested.state.hitPointsCurrent).toBe(calculateRogue(rested.input).maximumHitPoints);
  expect(rested.state.temporaryHitPoints).toBe(0);
  expect(rested.state.spentHitDice).toBe(0);
  expect(rested.state.strokeOfLuckUsed).toBeUndefined();
  expect(rested.input.weaponMasteries).toEqual(['dagger','shortsword']);
 });
 it('los rasgos descriptivos siguen en Rasgos aunque no aparezcan en Recursos',()=>{
  const {input}=makeLevels()[19]!;
  const ids=rogueTraits(input,calculateRogue(input)).traits.map(t=>t.id);
  for(const id of ['sneak_attack','cunning_action','fast_hands','uncanny_dodge','evasion','reliable_talent','elusive','epic_boon','stroke_of_luck'])expect(ids).toContain(`rogue:${id}`);
 });
 it('Golpe astuto conserva el presupuesto y duplica solo los dados restantes en crítico',()=>{
  const sheet=calculateRogue(makeLevels()[19]!.input);
  expect(rogueCunningStrikePlan(sheet,['knockout','obscure'])).toMatchObject({dice:1,cost:9});
  expect(rollRogueSneakDamage(sheet,true,()=>3,['knockout','obscure']).total).toBe(6);
  expect(()=>rogueCunningStrikePlan(sheet,['poison','poison'])).toThrow();
 });
 it('pergaminos mantienen el desbloqueo en nivel 13, CD y Talento fiable en Arcanos competente',()=>{
  const list=makeLevels({rogueSkills:['arcana','acrobatics','investigation','perception']});
  expect(()=>rogueScrollPlan(calculateRogue(list[11]!.input),2)).toThrow();
  const sheet=calculateRogue(list[12]!.input);
  for(const level of [0,1])expect(rogueScrollPlan(sheet,level).requiresCheck).toBe(false);
  for(let level=2;level<=9;level++)expect(rogueScrollPlan(sheet,level).dc).toBe(10+level);
  const result=rollRogueScrollCheck(sheet,2,'disadvantage',()=>1);
  expect(result.effectiveDie).toBe(10);
  expect(result.total).toBe(10+sheet.skillBonuses.arcana);
 });
});
