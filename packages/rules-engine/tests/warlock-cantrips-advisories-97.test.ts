import {describe,expect,it} from 'vitest';
import {warlockCantripEffect} from '../src/warlock-cantrip-effects';
import {rollSpellDamage,rollSpellDice} from '../src/spell-dice';
import {tomeRuleAdvisories} from '../src/rule-advisories';
import {calculateWarlockOne,initialWarlockOneState,makeWarlockCharacterSnapshot,validateWarlockCharacterSnapshot,type GuidedWarlockInput} from '../src/warlock';

const template:GuidedWarlockInput={classId:'warlock',level:1,name:'Libro libre',background:'acolyte',species:'dwarf',
 assignedAbilities:{strength:8,dexterity:14,constitution:13,intelligence:10,wisdom:12,charisma:15},
 increaseMode:'two_plus_one',plusTwoAbility:'charisma',plusOneAbility:'wisdom',warlockSkills:['arcana','deception'],
 equipmentChoice:'equipment',cantripIds:['eldritch_blast','chill_touch'],preparedIds:['hex','charm_person'],
 invocations:['pact_of_tome'],tomeCantripIds:['guidance','fire_bolt','light'],tomeRitualIds:['alarm','identify']};

describe('Paso 97: trucos con invocaciones y reglas orientativas',()=>{
 it('aplica simultáneamente Carisma, alcance y aviso de empuje al truco elegido, sin alterar otros',()=>{
  const chosen={level:5,invocations:['agonizing_blast','eldritch_spear','repelling_blast'] as const,
   invocationOptions:[{cantripId:'ray_of_frost'},{cantripId:'ray_of_frost'},{cantripId:'ray_of_frost'}]};
  const frost=warlockCantripEffect(chosen,'ray_of_frost',4);
  expect(frost.damageBonus).toBe(4);
  expect(frost.rangeFeet).toBe(210); // 60 + 30×5
  expect(frost.repelling).toBe(true);
  expect(frost.notes).toHaveLength(3);
  expect(warlockCantripEffect(chosen,'eldritch_blast',4)).toMatchObject({damageBonus:0,repelling:false});
  expect(warlockCantripEffect(chosen,'eldritch_blast',4).rangeFeet).toBeUndefined();
 });
 it('interpreta las invocaciones antiguas como dirigidas a Descarga sobrenatural',()=>{
  const legacy=warlockCantripEffect({level:11,invocations:['agonizing_blast','eldritch_spear','repelling_blast']},'eldritch_blast',3);
  expect(legacy).toMatchObject({damageBonus:3,rangeFeet:450,repelling:true});
  expect(warlockCantripEffect({level:11,invocations:['agonizing_blast']},'poison_spray',3).damageBonus).toBe(0);
 });
 it('añade Carisma a la tirada de daño sin modificar tiradas ordinarias ni recursos',()=>{
  expect(rollSpellDamage('2d8',4,()=>3)).toMatchObject({dice:[3,3],total:10});
  expect(rollSpellDamage('1d6',-5,()=>2).total).toBe(0);
  expect(rollSpellDice('2d8',()=>3).total).toBe(6);
  expect(()=>rollSpellDamage('1d6',Number.NaN,()=>2)).toThrow(/Bonificador/);
 });
 it('explica Golpe certero sin añadir una tirada de daño inventada',()=>{
  const effect=warlockCantripEffect({level:2,invocations:['agonizing_blast'],invocationOptions:[{cantripId:'true_strike'}]},'true_strike',-2);
  expect(effect.damageBonus).toBe(-2);
  expect(effect.notes.some(note=>note.includes('arma'))).toBe(true);
 });
 it('muestra la regla del descanso sin impedir editar el Tomo',()=>{
  const notices=tomeRuleAdvisories(template);
  expect(notices).toHaveLength(1);
  expect(notices[0].explanation).toContain('puedes editarlos sin esperar');
  const duplicate={...template,tomeCantripIds:['guidance','fire_bolt','eldritch_blast'],tomeRitualIds:['alarm','identify']};
  const warnings=tomeRuleAdvisories(duplicate);
  expect(warnings.map(w=>w.id)).toContain('warlock:tome:known-spells');
  expect(warnings[1].explanation).toContain('eldritch_blast');
  const snapshot=makeWarlockCharacterSnapshot(duplicate,initialWarlockOneState(duplicate));
  expect(validateWarlockCharacterSnapshot(JSON.parse(JSON.stringify(snapshot))).input.tomeCantripIds).toContain('eldritch_blast');
  expect(calculateWarlockOne(duplicate).level).toBe(1);
  const repeatedRitual={...template,preparedIds:['hex','comprehend_languages'],tomeRitualIds:['comprehend_languages','identify']};
  expect(tomeRuleAdvisories(repeatedRitual).map(w=>w.id)).toContain('warlock:tome:known-spells');
  expect(calculateWarlockOne(repeatedRitual).level).toBe(1);
 });
 it('mantiene errores técnicos reales: no se puede guardar un ritual inexistente',()=>{
  expect(()=>calculateWarlockOne({...template,tomeRitualIds:['hex','identify']})).toThrow();
  expect(tomeRuleAdvisories({...template,tomeRitualIds:['identify','alarm']})).toHaveLength(1);
 });
});
