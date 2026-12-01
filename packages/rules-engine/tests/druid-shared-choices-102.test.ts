import {describe,it,expect} from 'vitest';
import {CLASS_HIT_DICE} from '../src/level-hit-points';
import {DRUID_SPELL_RULES,SHARED_SPELL_RULES,SHARED_CLASS_SPELL_LISTS,sharedSpellRule} from '../src/shared-spell-catalog';
import {advanceDruidToLevelTwo,calculateDruid,DRUID_DEFAULT_FORMS,initialDruidState,type GuidedDruidInput} from '../src/druid';

const base:GuidedDruidInput={classId:'druid',level:1,name:'Roble de Prueba',background:'acolyte',species:'dwarf',
 assignedAbilities:{strength:8,dexterity:14,constitution:13,intelligence:12,wisdom:15,charisma:10},
 increaseMode:'two_plus_one',plusTwoAbility:'wisdom',plusOneAbility:'intelligence',
 druidSkills:['nature','perception'],primalOrder:'magician',
 cantripIds:['druidcraft','produce_flame','guidance'],preparedIds:['charm_person','detect_magic','jump','thunderwave']};

describe('Paso 102 · catálogo maestro y selectores comunes del Druida',()=>{
 it('cualquier selección del Druida se resuelve en la misma ficha que el libro maestro',()=>{
  const druid=SHARED_CLASS_SPELL_LISTS.find(list=>list.id==='druid');
  expect(druid).toBeDefined();
  expect(SHARED_SPELL_RULES.length).toBeGreaterThan(DRUID_SPELL_RULES.length);
  expect(SHARED_SPELL_RULES.some(rule=>!druid!.spellIds.includes(rule.id))).toBe(true);
  expect(SHARED_SPELL_RULES.some(rule=>rule.id==='druidcraft')).toBe(true);
  for(const rule of DRUID_SPELL_RULES)expect(sharedSpellRule(rule.id)).toBe(rule);
  for(const id of [...base.cantripIds,...base.preparedIds])expect(sharedSpellRule(id)).toBeDefined();
 });
 it('Druida usa el dado compartido d8 tanto con promedio como con tirada validada',()=>{
  expect(CLASS_HIT_DICE.druid).toEqual({sides:8,average:5});
  const fifth=DRUID_SPELL_RULES.find(rule=>rule.level===1&&!base.preparedIds.includes(rule.id)&&rule.id!=='speak_with_animals')!;
  const choices={knownForms:DRUID_DEFAULT_FORMS,preparedIds:[...base.preparedIds,fifth.id]};
  const average=advanceDruidToLevelTwo(base,initialDruidState(base),{...choices,level2HitDieRoll:CLASS_HIT_DICE.druid.average});
  const rolled=advanceDruidToLevelTwo(base,initialDruidState(base),{...choices,level2HitDieRoll:8});
  expect(average.input.preparedIds).toHaveLength(5);
  expect(calculateDruid(rolled.input).maximumHitPoints-calculateDruid(average.input).maximumHitPoints).toBe(3);
  expect(()=>advanceDruidToLevelTwo(base,initialDruidState(base),{...choices,level2HitDieRoll:9})).toThrow(/d8/);
 });
 it('las alternativas de preparación mantienen el número exacto, sin copiar ni modificar reglas',()=>{
  const other=DRUID_SPELL_RULES.filter(rule=>rule.level===1&&rule.id!=='speak_with_animals').slice(0,5).map(rule=>rule.id);
  const next=advanceDruidToLevelTwo(base,initialDruidState(base),{knownForms:DRUID_DEFAULT_FORMS,preparedIds:other});
  expect(next.input.preparedIds).toEqual(other);
  expect(next.input.preparedIds.every(id=>sharedSpellRule(id)===DRUID_SPELL_RULES.find(rule=>rule.id===id))).toBe(true);
 });
});
