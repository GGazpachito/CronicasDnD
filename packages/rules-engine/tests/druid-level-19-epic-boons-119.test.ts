import {EPIC_BOONS,epicBoonAbilities,type EpicBoonId} from '../src/epic-boons';
import {wizardSpellRecallResult} from '../src/wizard-epic-boons';
import {describe,expect,it} from 'vitest';
import {DRUID_SPELL_RULES} from '../src/shared-spell-catalog';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,advanceDruidToLevelSix,advanceDruidToLevelSeven,advanceDruidToLevelEight,advanceDruidToLevelNine,advanceDruidToLevelTen,advanceDruidToLevelEleven,advanceDruidToLevelTwelve,advanceDruidToLevelThirteen,advanceDruidToLevelFourteen,advanceDruidToLevelFifteen,advanceDruidToLevelSixteen,advanceDruidToLevelSeventeen,advanceDruidToLevelEighteen,advanceDruidToLevelNineteen,lowerDruidToLevelEighteen,druidEffectiveDamageResistances,druidNaturalRecoveryRestoreSlots,updateDruidSanctuary,druidSanctuaryCoverBonus,druidSlotLevel,calculateDruid,DRUID_DEFAULT_FORMS,initialDruidState,makeDruidSnapshot,validateDruidSnapshot,type GuidedDruidInput} from '../src/druid';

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

const sixteen=advanceDruidToLevelSixteen(fifteen.input,fifteen.state,choices16);
const choices17={preparedIds:[...sixteen.input.preparedIds,'storm_of_vengeance'],cantripIds:sixteen.input.cantripIds,level17HitDieRoll:6};

const seventeen=advanceDruidToLevelSeventeen(sixteen.input,sixteen.state,choices17);
const choices18={preparedIds:[...seventeen.input.preparedIds,oneMore(9,seventeen.input.preparedIds)],cantripIds:seventeen.input.cantripIds,level18HitDieRoll:6};

const eighteen=advanceDruidToLevelEighteen(seventeen.input,seventeen.state,choices18);
const choices19={preparedIds:[...eighteen.input.preparedIds,oneMore(1,eighteen.input.preparedIds)],cantripIds:eighteen.input.cantripIds,level19HitDieRoll:6};

describe('Paso 119 · Druida 19',()=>{
 it('admite los siete beneficios épicos y aplica +1 a la característica elegida',()=>{
  const before=calculateDruid(eighteen.input);
  for(const id of Object.keys(EPIC_BOONS) as EpicBoonId[]){
   const ability=epicBoonAbilities(id)[0]!;
   const next=advanceDruidToLevelNineteen(eighteen.input,eighteen.state,{...choices19,epicBoon:{id,ability}});
   const sheet=calculateDruid(next.input);
   expect(sheet).toMatchObject({level:19,proficiencyBonus:6,slotCount:21,preparedCount:21,wildShapeMaximum:4,truesightFeet:id==='truesight'?60:0});
   expect(sheet.abilityScores[ability]).toBe(before.abilityScores[ability]+1);
   expect(sheet.features).toContain(EPIC_BOONS[id]);
  }
  expect(()=>advanceDruidToLevelNineteen(eighteen.input,eighteen.state,choices19)).toThrow(/exclusivamente/);
  expect(()=>advanceDruidToLevelNineteen(eighteen.input,eighteen.state,{...choices19,epicBoon:{id:'truesight',ability:'wisdom'},level19Feat:{mode:'plus_two',first:'strength'}})).toThrow(/exclusivamente/);
  expect(()=>advanceDruidToLevelNineteen(eighteen.input,eighteen.state,{...choices19,epicBoon:{id:'spell_recall',ability:'strength'}})).toThrow(/Inteligencia/);
 });
 it('permite una quinta mejora alternativa, incluido Alerta y Constitución retroactiva',()=>{
  const before=calculateDruid(eighteen.input);
  const alert=advanceDruidToLevelNineteen(eighteen.input,eighteen.state,{...choices19,level19Feat:{mode:'feat',feat:'alert',first:'wisdom'}});
  expect(calculateDruid(alert.input).initiative).toBe(before.initiative+6);
  expect(calculateDruid(alert.input).featIds).toContain('alert');
  const con=advanceDruidToLevelNineteen(eighteen.input,eighteen.state,{...choices19,epicBoon:{id:'truesight',ability:'constitution'}});
  const sheet=calculateDruid(con.input);
  expect(sheet.maximumHitPoints-before.maximumHitPoints).toBe(6+sheet.abilityModifiers.constitution+1+18*(sheet.abilityModifiers.constitution-before.abilityModifiers.constitution));
  const alternative=advanceDruidToLevelNineteen(eighteen.input,eighteen.state,{...choices19,level19Feat:{mode:'plus_two',first:'strength'}});
  expect(calculateDruid(alternative.input).abilityScores.strength).toBe(before.abilityScores.strength+2);
 });
 it('inserta la segunda ranura de nivel 6 y conserva el gasto en el descenso reversible',()=>{
  const active=updateDruidSanctuary(eighteen.input,eighteen.state,'activate');
  const spent={...updateDruidSanctuary(eighteen.input,active,'enter'),hitPointsCurrent:eighteen.state.hitPointsCurrent-4,spellSlotsSpent:eighteen.state.spellSlotsSpent.map((_,i)=>[0,15,16,18,19].includes(i)),wildShape:{remaining:2,activeShapeId:'ape'},naturalRecoverySlotsUsed:true};
  const next=advanceDruidToLevelNineteen(eighteen.input,spent,{...choices19,epicBoon:{id:'truesight',ability:'constitution'}});
  expect(next.state.spellSlotsSpent).toEqual([...spent.spellSlotsSpent.slice(0,17),false,...spent.spellSlotsSpent.slice(17)]);
  expect(Array.from({length:21},(_,i)=>druidSlotLevel(19,i))).toEqual([1,1,1,1,2,2,2,3,3,3,4,4,4,5,5,5,6,6,7,8,9]);
  expect(druidSanctuaryCoverBonus(next.input,next.state)).toBe(2);
  const loaded=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(next.input,next.state))));
  const down=lowerDruidToLevelEighteen(loaded.input,{...loaded.druidState,spellSlotsSpent:loaded.druidState.spellSlotsSpent.map((v,i)=>i===17?true:v)});
  expect(JSON.parse(JSON.stringify(down.input))).toEqual(JSON.parse(JSON.stringify(eighteen.input)));
  expect(down.state).toEqual(spent);
 });
 it('proyecta Espíritu nocturno solo en penumbra declarada, sin perder la resistencia de terreno',()=>{
  const next=advanceDruidToLevelNineteen(eighteen.input,eighteen.state,{...choices19,epicBoon:{id:'night_spirit',ability:'wisdom'}});
  expect(druidEffectiveDamageResistances(next.input,next.state)).toEqual(['Fuego']);
  const dark={...next.state,nightSpiritDimLight:true};
  const types=druidEffectiveDamageResistances(next.input,dark);
  expect(types.length).toBe(11);expect(types.includes('Psíquico')).toBe(false);expect(types.includes('Radiante')).toBe(false);
  expect(validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(next.input,dark)))).druidState.nightSpiritDimLight).toBe(true);
  expect(lowerDruidToLevelEighteen(next.input,dark).state.nightSpiritDimLight).toBeUndefined();
 });
 it('Recuperación natural admite diez niveles combinados pero no la nueva ranura de nivel 6',()=>{
  const next=advanceDruidToLevelNineteen(eighteen.input,eighteen.state,{...choices19,epicBoon:{id:'spell_recall',ability:'wisdom'}});
  const spent={...next.state,spellSlotsSpent:Array(21).fill(true),naturalRecoverySlotsUsed:false};
  const recovered=druidNaturalRecoveryRestoreSlots(next.input,spent,[13,14]);
  expect(recovered.spellSlotsSpent[13]).toBe(false);expect(recovered.spellSlotsSpent[14]).toBe(false);
  expect(()=>druidNaturalRecoveryRestoreSlots(next.input,spent,[13,14,0])).toThrow(/10/);
  expect(()=>druidNaturalRecoveryRestoreSlots(next.input,spent,[17])).toThrow(/nivel 6/);
  expect(wizardSpellRecallResult(4,4).keepsSlot).toBe(true);expect(wizardSpellRecallResult(4,3).keepsSlot).toBe(false);
 });
});
