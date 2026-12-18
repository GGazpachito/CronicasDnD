import {describe,it,expect} from 'vitest';
import {exhaustionEffects,optionalExhaustion,toggleExhaustionPoint,exhaustionAfterRest,ensureExhaustionRestAllowed} from '../src/exhaustion';
import {initialConditionLedger,conditionCapabilities,evaluateConditionRoll,longRestConditionUpdate} from '../src/conditions';
import {defaultBarbarianInput,initialBarbarianState,makeBarbarianSnapshot,shortRestBarbarian,longRestBarbarian} from '../src/barbarian';
import {defaultRogueInput,initialRogueState,makeRogueSnapshot,shortRestRogue,longRestRogue} from '../src/rogue';
import {defaultMonkInput,initialMonkState,makeMonkSnapshot,shortRestMonk,longRestMonk} from '../src/monk';
import {defaultPaladinInput,initialPaladinState,makePaladinSnapshot,shortRestPaladin,longRestPaladin} from '../src/paladin';
import {defaultRangerInput,initialRangerState,makeRangerSnapshot,shortRestRanger,longRestRanger} from '../src/ranger';
import {initialDruidState,makeDruidSnapshot,shortRestDruid,longRestDruid,DRUID_DEFAULT_CANTRIPS,DRUID_DEFAULT_PREPARED,type GuidedDruidInput} from '../src/druid';
import {initialWizardOneState,makeWizardCharacterSnapshot,WIZARD_LEVEL_ONE_DEFAULTS,type GuidedWizardInput} from '../src/wizard-creation';
import {resetWizardSlots} from '../src/wizard-slot-marks';
import {initialWarlockOneState,makeWarlockCharacterSnapshot,warlockShortRest,warlockLongRest,type GuidedWarlockInput} from '../src/warlock';
import {validateStoredSnapshot} from '../../../apps/web/src/lib/characters-api';
const wizard:GuidedWizardInput={classId:'wizard',level:1,name:'Neris',species:'dwarf',background:'sage',
 assignedAbilities:{strength:8,dexterity:13,constitution:14,intelligence:15,wisdom:12,charisma:10},
 increaseMode:'two_plus_one',plusTwoAbility:'intelligence',plusOneAbility:'constitution',
 wizardSkills:['insight','investigation'],equipmentChoice:'equipment',
 cantripIds:[...WIZARD_LEVEL_ONE_DEFAULTS.cantrips],spellbookIds:[...WIZARD_LEVEL_ONE_DEFAULTS.spellbook],preparedIds:[...WIZARD_LEVEL_ONE_DEFAULTS.prepared]};
const druid:GuidedDruidInput={classId:'druid',level:1,name:'Elaith',background:'acolyte',species:'dwarf',
 assignedAbilities:{strength:8,dexterity:14,constitution:13,intelligence:12,wisdom:15,charisma:10},
 increaseMode:'two_plus_one',plusTwoAbility:'wisdom',plusOneAbility:'intelligence',
 druidSkills:['nature','perception'],primalOrder:'magician',cantripIds:[...DRUID_DEFAULT_CANTRIPS,'guidance'],preparedIds:[...DRUID_DEFAULT_PREPARED]};
const warlock:GuidedWarlockInput={classId:'warlock',level:1,name:'Brujo del Tomo',background:'acolyte',species:'dwarf',
 assignedAbilities:{strength:8,dexterity:14,constitution:13,intelligence:10,wisdom:12,charisma:15},
 increaseMode:'two_plus_one',plusTwoAbility:'charisma',plusOneAbility:'wisdom',warlockSkills:['arcana','deception'],
 equipmentChoice:'equipment',cantripIds:['eldritch_blast','chill_touch'],preparedIds:['hex','charm_person'],invocations:['pact_of_blade']};

describe('Agotamiento transversal · paso 177',()=>{
 it.each([0,1,2,3,4,5,6])('regla acumulativa nivel %i',n=>{
  expect(exhaustionEffects(n)).toEqual({level:n,d20Penalty:n===0?0:-2*n,speedPenaltyFeet:n*5,dead:n===6});
  for(let i=0;i<6;i++)expect(toggleExhaustionPoint(n,i)).toBe(n+(i<n?-1:1));
 });
 it.each([-1,7,1.5,null,'3',NaN,Infinity])('rechaza valor inválido %s',n=>{expect(()=>optionalExhaustion(n)).toThrow();});
 it('descanso y guardados anteriores',()=>{
  expect(exhaustionAfterRest({})).toEqual({});
  expect(exhaustionAfterRest({exhaustion:0})).toEqual({exhaustion:0});
  expect(exhaustionAfterRest({exhaustion:3})).toEqual({exhaustion:2});
  expect(exhaustionAfterRest({exhaustion:3},false)).toEqual({exhaustion:3});
  expect(()=>ensureExhaustionRestAllowed({exhaustion:6})).toThrow();
  expect(()=>toggleExhaustionPoint(1,6)).toThrow();
 });
 it('Guerrero usa los mismos cálculos en su registro preexistente',()=>{
  const ledger={...initialConditionLedger(),exhaustion:3};
  expect(conditionCapabilities(ledger).speedPenaltyFeet).toBe(15);
  expect(evaluateConditionRoll(ledger,{kind:'attack'}).d20Penalty).toBe(-6);
  expect(longRestConditionUpdate(ledger).exhaustion).toBe(2);
  expect(conditionCapabilities({...ledger,exhaustion:6}).deadByExhaustion).toBe(true);
 });
 it('Bárbaro: persiste, valida y descansa',()=>{
  const input={...defaultBarbarianInput(),name:'Prueba'},old=initialBarbarianState(input),s={...old,exhaustion:3};
  expect(makeBarbarianSnapshot(input,old).barbarianState.exhaustion??0).toBe(0);
  const snap=makeBarbarianSnapshot(input,s);expect(snap.barbarianState.exhaustion).toBe(3);
  expect(validateStoredSnapshot(JSON.parse(JSON.stringify(snap)))).toEqual(snap);
  for(const n of [-1,7,1.5])expect(()=>makeBarbarianSnapshot(input,{...s,exhaustion:n})).toThrow();
  expect((shortRestBarbarian(input,s)).exhaustion).toBe(3);expect((longRestBarbarian(input,s).state).exhaustion).toBe(2);
 });
 it('Pícaro: persiste, valida y descansa',()=>{
  const input={...defaultRogueInput(),name:'Prueba'},old=initialRogueState(input),s={...old,exhaustion:3};
  expect(makeRogueSnapshot(input,old).rogueState.exhaustion??0).toBe(0);
  const snap=makeRogueSnapshot(input,s);expect(snap.rogueState.exhaustion).toBe(3);
  expect(validateStoredSnapshot(JSON.parse(JSON.stringify(snap)))).toEqual(snap);
  for(const n of [-1,7,1.5])expect(()=>makeRogueSnapshot(input,{...s,exhaustion:n})).toThrow();
  expect((shortRestRogue(input,s)).exhaustion).toBe(3);expect((longRestRogue(input,s).state).exhaustion).toBe(2);
 });
 it('Monje: persiste, valida y descansa',()=>{
  const input={...defaultMonkInput(),name:'Prueba'},old=initialMonkState(input),s={...old,exhaustion:3};
  expect(makeMonkSnapshot(input,old).monkState.exhaustion??0).toBe(0);
  const snap=makeMonkSnapshot(input,s);expect(snap.monkState.exhaustion).toBe(3);
  expect(validateStoredSnapshot(JSON.parse(JSON.stringify(snap)))).toEqual(snap);
  for(const n of [-1,7,1.5])expect(()=>makeMonkSnapshot(input,{...s,exhaustion:n})).toThrow();
  expect((shortRestMonk(input,s)).exhaustion).toBe(3);expect((longRestMonk(input,s)).exhaustion).toBe(2);
 });
 it('Paladín: persiste, valida y descansa',()=>{
  const input={...defaultPaladinInput(),name:'Prueba'},old=initialPaladinState(input),s={...old,exhaustion:3};
  expect(makePaladinSnapshot(input,old).paladinState.exhaustion??0).toBe(0);
  const snap=makePaladinSnapshot(input,s);expect(snap.paladinState.exhaustion).toBe(3);
  expect(validateStoredSnapshot(JSON.parse(JSON.stringify(snap)))).toEqual(snap);
  for(const n of [-1,7,1.5])expect(()=>makePaladinSnapshot(input,{...s,exhaustion:n})).toThrow();
  expect((shortRestPaladin(input,s)).exhaustion).toBe(3);expect((longRestPaladin(input,s)).exhaustion).toBe(2);
 });
 it('Explorador: persiste, valida y descansa',()=>{
  const input={...defaultRangerInput(),name:'Prueba'},old=initialRangerState(input),s={...old,exhaustion:3};
  expect(makeRangerSnapshot(input,old).rangerState.exhaustion??0).toBe(0);
  const snap=makeRangerSnapshot(input,s);expect(snap.rangerState.exhaustion).toBe(3);
  expect(validateStoredSnapshot(JSON.parse(JSON.stringify(snap)))).toEqual(snap);
  for(const n of [-1,7,1.5])expect(()=>makeRangerSnapshot(input,{...s,exhaustion:n})).toThrow();
  expect((shortRestRanger(input,s)).exhaustion).toBe(3);expect((longRestRanger(input,s).state).exhaustion).toBe(2);
 });
 it('Druida: persiste, valida y descansa',()=>{
  const input=druid,old=initialDruidState(input),s={...old,exhaustion:3};
  expect(makeDruidSnapshot(input,old).druidState.exhaustion??0).toBe(0);
  const snap=makeDruidSnapshot(input,s);expect(snap.druidState.exhaustion).toBe(3);
  expect(validateStoredSnapshot(JSON.parse(JSON.stringify(snap)))).toEqual(snap);
  for(const n of [-1,7,1.5])expect(()=>makeDruidSnapshot(input,{...s,exhaustion:n})).toThrow();
  expect((shortRestDruid(input,s)).exhaustion).toBe(3);expect((longRestDruid(input,s)).exhaustion).toBe(2);
 });
 it('Brujo: persiste, valida y descansa',()=>{
  const input=warlock,old=initialWarlockOneState(input),s={...old,exhaustion:3};
  expect(makeWarlockCharacterSnapshot(input,old).warlockState.exhaustion??0).toBe(0);
  const snap=makeWarlockCharacterSnapshot(input,s);expect(snap.warlockState.exhaustion).toBe(3);
  expect(validateStoredSnapshot(JSON.parse(JSON.stringify(snap)))).toEqual(snap);
  for(const n of [-1,7,1.5])expect(()=>makeWarlockCharacterSnapshot(input,{...s,exhaustion:n})).toThrow();
  expect((warlockShortRest(s)).exhaustion).toBe(3);expect((warlockLongRest(s,old.hitPointsCurrent,false)).exhaustion).toBe(2);
 });
 it('Mago: persiste, valida y descansa',()=>{
  const input=wizard,old=initialWizardOneState(input),s={...old,exhaustion:3};
  expect(makeWizardCharacterSnapshot(input,old).wizardState.exhaustion??0).toBe(0);
  const snap=makeWizardCharacterSnapshot(input,s);expect(snap.wizardState.exhaustion).toBe(3);
  expect(validateStoredSnapshot(JSON.parse(JSON.stringify(snap)))).toEqual(snap);
  for(const n of [-1,7,1.5])expect(()=>makeWizardCharacterSnapshot(input,{...s,exhaustion:n})).toThrow();
  expect((s).exhaustion).toBe(3);expect((({...resetWizardSlots(s,input.level),...exhaustionAfterRest(s)})).exhaustion).toBe(2);
 });
});
