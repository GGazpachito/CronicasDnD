import {describe,it,expect} from 'vitest';
import {rogueProgression,ROGUE_IMPLEMENTED_MAX_LEVEL,ROGUE_SUBCLASS} from '../src/rogue-progression';

// Valores independientes del cálculo de producción: SRD 5.2.1, pp. 61–64.
const proficiency=[2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,6,6,6,6];
const sneak=[1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10];
const gates={cunningAction:2,steadyAim:3,cunningStrike:5,uncannyDodge:5,evasion:7,reliableTalent:7,supremeSneak:9,improvedCunningStrike:11,useMagicDevice:13,deviousStrikes:14,slipperyMind:15,thiefReflexes:17,elusive:18,epicBoonAvailable:19,strokeOfLuck:20} as const;

describe('Pícaro · auditoría de la tabla SRD 5.2.1',()=>{
 for(let level=1;level<=20;level++)it(`nivel ${level}: valores y todos los umbrales de rasgos`,()=>{
  const actual=rogueProgression(level);
  expect(actual.level).toBe(level);
  expect(actual.implemented).toBe(true);
  expect(actual.proficiencyBonus).toBe(proficiency[level-1]);
  expect(actual.sneakAttackDice).toBe(sneak[level-1]);
  expect(actual.expertiseMaximum).toBe(level>=6?4:2);
  expect(actual.masteryMaximum).toBe(2);
  expect(actual.attunementMaximum).toBe(level>=13?4:3);
  for(const key of Object.keys(gates) as (keyof typeof gates)[])expect(actual[key]).toBe(level>=gates[key]);
 });
 it('límite y subclase del núcleo',()=>{
  expect(ROGUE_IMPLEMENTED_MAX_LEVEL).toBe(20);
  expect(ROGUE_SUBCLASS.id).toBe('thief');
  for(const level of [0,21,1.5,NaN,Infinity])expect(()=>rogueProgression(level)).toThrow();
 });
});
