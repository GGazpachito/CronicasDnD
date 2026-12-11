import {describe,expect,it} from 'vitest';
import {druidResurgeLevelOneSlotFromWildShape,druidSetResurgenceSlotSpent,druidResourceSlots,lowerDruidToLevelFour,lowerDruidToLevelOne,summonDruidWildCompanion,setDruidWildCompanionPresence,dismissDruidWildCompanion,activateDruidWildShape} from '../src/druid';
import {projectDruidActiveForm} from '../src/druid-active-form';
import {findBestiaryCreature} from '../src/bestiary';
import {DRUID_SPELLS_PENDING,DRUID_SPELL_RULES} from '../src/shared-spell-catalog';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,advanceDruidToLevelSix,advanceDruidToLevelSeven,advanceDruidToLevelEight,advanceDruidToLevelNine,advanceDruidToLevelTen,advanceDruidToLevelEleven,advanceDruidToLevelTwelve,advanceDruidToLevelThirteen,advanceDruidToLevelFourteen,advanceDruidToLevelFifteen,advanceDruidToLevelSixteen,advanceDruidToLevelSeventeen,advanceDruidToLevelEighteen,advanceDruidToLevelNineteen,advanceDruidToLevelTwenty,lowerDruidToLevelNineteen,druidEvergreenWildShape,druidCreateArchdruidSlot,druidSetArchdruidSlotSpent,druidResurgeWildShapeFromSlot,druidNaturalRecoveryRestoreSlots,druidResourceSlotLevel,longRestDruid,shortRestDruid,updateDruidSanctuary,druidSanctuaryCoverBonus,druidSlotLevel,calculateDruid,DRUID_DEFAULT_FORMS,initialDruidState,makeDruidSnapshot,validateDruidSnapshot,type GuidedDruidInput} from '../src/druid';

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

const nineteen=advanceDruidToLevelNineteen(eighteen.input,eighteen.state,{...choices19,epicBoon:{id:'dimensional_travel',ability:'wisdom'}});
const choices20={preparedIds:[...nineteen.input.preparedIds,oneMore(1,nineteen.input.preparedIds)],cantripIds:nineteen.input.cantripIds,level20HitDieRoll:6};
const twenty=advanceDruidToLevelTwenty(nineteen.input,nineteen.state,choices20);

describe('Paso 120 · Druida 20',()=>{
 it('inserta la ranura de nivel 7, conserva el beneficio épico y calcula PG',()=>{
  const active=updateDruidSanctuary(nineteen.input,nineteen.state,'activate');
  const spent={...updateDruidSanctuary(nineteen.input,active,'enter'),hitPointsCurrent:nineteen.state.hitPointsCurrent-4,spellSlotsSpent:nineteen.state.spellSlotsSpent.map((_,i)=>[0,16,18,19,20].includes(i))};
  const next=advanceDruidToLevelTwenty(nineteen.input,spent,choices20);
  const sheet=calculateDruid(next.input);
  expect(sheet).toMatchObject({level:20,preparedCount:22,slotCount:22,proficiencyBonus:6,wildShapeMaximum:4});
  expect(sheet.maximumHitPoints-calculateDruid(nineteen.input).maximumHitPoints).toBe(6+sheet.abilityModifiers.constitution+1);
  expect(next.state.spellSlotsSpent).toEqual([...spent.spellSlotsSpent.slice(0,19),false,...spent.spellSlotsSpent.slice(19)]);
  expect(Array.from({length:22},(_,i)=>druidSlotLevel(20,i))).toEqual([1,1,1,1,2,2,2,3,3,3,4,4,4,5,5,5,6,6,7,7,8,9]);
  expect(druidSanctuaryCoverBonus(next.input,next.state)).toBe(2);
  const down=lowerDruidToLevelNineteen(next.input,next.state);
  expect(JSON.parse(JSON.stringify(down.input))).toEqual(JSON.parse(JSON.stringify(nineteen.input)));
  expect(down.state).toEqual(spent);
 });
 it('recupera un uso al tirar iniciativa exclusivamente cuando no quedan cargas y en nivel 20',()=>{
  const empty={...twenty.state,wildShape:{...twenty.state.wildShape,remaining:0}};
  const recovered=druidEvergreenWildShape(twenty.input,empty);
  expect(recovered.wildShape.remaining).toBe(1);
  expect(druidEvergreenWildShape(twenty.input,recovered)).toBe(recovered);
  expect(druidEvergreenWildShape(nineteen.input,empty)).toBe(empty);
 });
 it('convierte de una a cuatro cargas en una sola ranura adicional, una vez por descanso largo',()=>{
  for(const uses of [1,2,3,4]){
   const converted=druidCreateArchdruidSlot(twenty.input,twenty.state,uses);
   expect(converted.archdruidSlot).toEqual({level:uses*2,spent:false});
   expect(converted.wildShape.remaining).toBe(4-uses);
   expect(converted.spellSlotsSpent).toEqual(twenty.state.spellSlotsSpent);
   const spent=druidSetArchdruidSlotSpent(twenty.input,converted,true);
   expect(spent.archdruidSlot?.spent).toBe(true);
   expect(()=>druidCreateArchdruidSlot(twenty.input,spent,1)).toThrow(/último descanso largo/);
   expect(shortRestDruid(twenty.input,spent).archdruidSlot).toEqual(spent.archdruidSlot);
   const rested=longRestDruid(twenty.input,spent);
   expect(rested.archdruidSlot).toBeUndefined();
   expect(rested.wildShape.remaining).toBe(4);
  }
  expect(()=>druidCreateArchdruidSlot(twenty.input,twenty.state,5)).toThrow(/cargas/);
  expect(()=>druidCreateArchdruidSlot(nineteen.input,nineteen.state,1)).toThrow(/nivel 20/);
 });
 it('guarda y carga la ranura adicional, y la retira al descender sin devolver cargas',()=>{
  const converted=druidCreateArchdruidSlot(twenty.input,twenty.state,3);
  const spent=druidSetArchdruidSlotSpent(twenty.input,converted,true);
  const saved=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(twenty.input,spent))));
  expect(saved.druidState.archdruidSlot).toEqual({level:6,spent:true});
  const down=lowerDruidToLevelNineteen(saved.input,saved.druidState);
  expect(down.state.archdruidSlot).toBeUndefined();
  expect(down.state.wildShape.remaining).toBe(1);
  expect(()=>makeDruidSnapshot(nineteen.input,{...nineteen.state,archdruidSlot:{level:2,spent:false}})).toThrow(/Archidruida/);
 });
 it('permite gastar y recuperar la ranura adicional desde recursos existentes sin alterar índices ordinarios',()=>{
  const converted=druidCreateArchdruidSlot(twenty.input,twenty.state,2);
  const empty={...converted,wildShape:{...converted.wildShape,remaining:0}};
  const extra=empty.spellSlotsSpent.length;
  expect(druidResourceSlotLevel(twenty.input.level,empty,extra)).toBe(4);
  const resurge=druidResurgeWildShapeFromSlot(twenty.input,empty,extra);
  expect(resurge.wildShape.remaining).toBe(1);
  expect(resurge.archdruidSlot?.spent).toBe(true);
  const recovered=druidNaturalRecoveryRestoreSlots(twenty.input,resurge,[extra]);
  expect(recovered.archdruidSlot?.spent).toBe(false);
  expect(recovered.spellSlotsSpent).toEqual(empty.spellSlotsSpent);
  expect(()=>druidCreateArchdruidSlot(twenty.input,recovered,1)).toThrow(/último descanso largo/);
  const high=druidSetArchdruidSlotSpent(twenty.input,druidCreateArchdruidSlot(twenty.input,twenty.state,3),true);
  expect(()=>druidNaturalRecoveryRestoreSlots(twenty.input,high,[extra])).toThrow(/nivel 6/);
 });

});

describe('Paso 121 · Auditoría transversal Druida',()=>{
 const levels=[{input:base,state:initialDruidState(base)},two,three,four,five,six,seven,eight,nine,ten,eleven,twelve,thirteen,fourteen,fifteen,sixteen,seventeen,eighteen,nineteen,twenty];
 const prepared=[4,5,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22];
 const slots=[[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2,1],[4,3,3,3,2,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1,1],[4,3,3,3,3,1,1,1,1],[4,3,3,3,3,2,1,1,1],[4,3,3,3,3,2,2,1,1]];
 it('contrasta todos los niveles contra la tabla SRD y restaura cada snapshot',()=>{
  for(const [i,{input,state}] of levels.entries()){
   const level=i+1;const sheet=calculateDruid(input);const expected=slots[i]!.flatMap((count,j)=>Array(count).fill(j+1));
   expect(sheet.preparedCount).toBe(prepared[i]);expect(sheet.cantripCount).toBe(level>=10?5:level>=4?4:3);expect(sheet.proficiencyBonus).toBe(2+Math.floor(i/4));
   expect(sheet.wildShapeMaximum).toBe(level>=17?4:level>=6?3:level>=2?2:0);
   expect(sheet.slotCount).toBe(expected.length);expect(state.spellSlotsSpent.map((_,j)=>druidSlotLevel(level,j))).toEqual(expected);
   expect(validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(input,state)))).input.level).toBe(level);
  }
 });
 it('el catálogo de clase resuelve las 124 referencias SRD por nivel',()=>{
  expect(DRUID_SPELLS_PENDING).toEqual([]);
  expect(Array.from({length:10},(_,i)=>DRUID_SPELL_RULES.filter(s=>s.level===i).length)).toEqual([11,18,21,13,18,15,10,6,8,4]);
 });
 it('cada dado posterior al primero aporta al menos un PG, antes de Dureza enana',()=>{
  const input={...two.input,assignedAbilities:{...two.input.assignedAbilities,strength:13,constitution:8},level2HitDieRoll:1};
  expect(calculateDruid(input).maximumHitPoints).toBe(10);
 });
 it('crea una ranura extra con todas las ordinarias libres; conserva guardados antiguos y descenso',()=>{
  const next=druidResurgeLevelOneSlotFromWildShape(five.input,five.state);
  expect(next.spellSlotsSpent).toEqual(five.state.spellSlotsSpent);expect(next.wildResurgenceSlotSpent).toBe(false);
  expect(next.wildShape.remaining).toBe(five.state.wildShape.remaining-1);
  expect(()=>druidResurgeLevelOneSlotFromWildShape(five.input,next)).toThrow(/descanso largo/);
  expect(validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(five.input,next)))).druidState).toEqual(next);
  expect(shortRestDruid(five.input,next).wildResurgenceSlotSpent).toBe(false);
  expect(longRestDruid(five.input,next).wildResurgenceSlotSpent).toBeUndefined();
  expect(lowerDruidToLevelFour(five.input,next).state.wildResurgenceSlotSpent).toBeUndefined();
  const legacy={...five.state,wildResurgenceSlotRestored:true};
  expect(validateDruidSnapshot(makeDruidSnapshot(five.input,legacy)).druidState.wildResurgenceSlotSpent).toBeUndefined();
  expect(()=>druidResurgeLevelOneSlotFromWildShape(five.input,legacy)).toThrow(/descanso largo/);
  expect(()=>makeDruidSnapshot(five.input,{...five.state,wildResurgenceSlotSpent:false})).toThrow(/Resurgimiento/);
 });
 it('gestiona ambas ranuras adicionales sin alterar las ordinarias y recupera la de nivel 1',()=>{
  const extra=druidCreateArchdruidSlot(twenty.input,twenty.state,1);
  const both=druidResurgeLevelOneSlotFromWildShape(twenty.input,extra);
  const index=both.spellSlotsSpent.length+1;
  expect(druidResourceSlots(20,both).slice(-2).map(s=>[s.index,s.level,s.source])).toEqual([[index-1,2,'archdruid'],[index,1,'resurgence']]);
  const spent=druidSetResurgenceSlotSpent(twenty.input,both,true);
  const recovered=druidNaturalRecoveryRestoreSlots(twenty.input,spent,[index]);
  expect(recovered.wildResurgenceSlotSpent).toBe(false);expect(recovered.spellSlotsSpent).toEqual(both.spellSlotsSpent);
  const zero={...recovered,wildShape:{...recovered.wildShape,remaining:0}};
  expect(druidResurgeWildShapeFromSlot(twenty.input,zero,index).wildResurgenceSlotSpent).toBe(true);
  const down=lowerDruidToLevelNineteen(twenty.input,both);expect(down.state.wildResurgenceSlotSpent).toBe(false);expect(down.state.archdruidSlot).toBeUndefined();
 });
 it('proyecta la forma activa sin alterar el bloque original y conserva las estadísticas mentales',()=>{
  const original=findBestiaryCreature('wolf')!.sheet;
  const before=JSON.stringify(original);
  const transformed=activateDruidWildShape(two.input,two.state,'wolf');
  const effective=projectDruidActiveForm(two.input,transformed)!;
  const natural=calculateDruid(two.input);
  expect(effective.sheet.abilities.strength).toBe(original.abilities.strength);
  expect(effective.sheet.abilities.wisdom).toBe(natural.abilityScores.wisdom);
  expect(effective.sheet.hitPoints).toBe(transformed.hitPointsCurrent);
  expect(effective.sheet.hitPointsMaximum).toBe(natural.maximumHitPoints);
  expect(effective.sheet.armorClass).toBe(original.armorClass);
  expect(effective.savingThrows.wisdom).toBeGreaterThanOrEqual(natural.savingThrowBonuses.wisdom);
  expect(JSON.stringify(original)).toBe(before);
  expect(projectDruidActiveForm(two.input,two.state)).toBeUndefined();
 });
 it('registra un familiar por carga o ranura, sin ocupar compañeros manuales',()=>{
  const familiar=summonDruidWildCompanion(two.input,two.state,'owl','wild_shape');
  expect(familiar.wildCompanion).toEqual({formId:'owl',dismissed:false});
  expect(familiar.wildShape.remaining).toBe(1);expect(familiar.spellSlotsSpent).toEqual(two.state.spellSlotsSpent);
  const hidden=setDruidWildCompanionPresence(two.input,familiar,false);
  expect(hidden.wildCompanion?.dismissed).toBe(true);
  expect(setDruidWildCompanionPresence(two.input,hidden,true).wildCompanion?.dismissed).toBe(false);
  const changed=summonDruidWildCompanion(two.input,hidden,'rat',0);
  expect(changed.wildCompanion?.formId).toBe('rat');expect(changed.spellSlotsSpent[0]).toBe(true);
  expect(validateDruidSnapshot(makeDruidSnapshot(two.input,changed)).druidState.wildCompanion).toEqual(changed.wildCompanion);
  expect(shortRestDruid(two.input,changed).wildCompanion).toEqual(changed.wildCompanion);
  expect(longRestDruid(two.input,changed).wildCompanion).toBeUndefined();
  expect(lowerDruidToLevelOne(two.input,changed).state.wildCompanion).toBeUndefined();
  expect(dismissDruidWildCompanion(two.input,changed).wildCompanion).toBeUndefined();
  expect(()=>summonDruidWildCompanion(two.input,two.state,'wolf',0)).toThrow(/Compañero salvaje/);
  expect(()=>summonDruidWildCompanion(two.input,changed,'rat',0)).toThrow(/ranura disponible/);
 });
});
