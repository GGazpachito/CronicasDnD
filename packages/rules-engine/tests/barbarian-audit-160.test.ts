import {describe,it,expect} from 'vitest';
import {barbarianSameAttack,barbarianBrutalEffectOptions,barbarianBrutalDice,barbarianFrenzyDice,barbarianRageDamageBonus,adjustBarbarianRageUses,barbarianBrutalAttackMode,activateBarbarianIntimidatingPresence,restoreBarbarianIntimidatingPresence,calculateBarbarian,defaultBarbarianInput,initialBarbarianState,startBarbarianRage,barbarianPrimalCheck,barbarianAttackProfiles,barbarianIndomitableTotal,barbarianPersistentRageAvailable,barbarianIrresistibleDamage,resolveBarbarianInitiativeResources,shortRestBarbarian,longRestBarbarian,makeBarbarianSnapshot,validateBarbarianSnapshot,barbarianTraits,adjustBarbarianHealth,rollBarbarianRelentless,type GuidedBarbarianInput} from '../src/barbarian';
import {advanceBarbarian,lowerBarbarian} from '../src/barbarian-level-two-three';
import {barbarianProgression} from '../src/barbarian-progression';
import {validateStoredSnapshot} from '../../../apps/web/src/lib/characters-api';
import type {Level19Choice} from '../src/level19-feats';
const base:GuidedBarbarianInput={...defaultBarbarianInput(),name:'Berserker auditoría 160'};
const recommended:Level19Choice={epicBoon:{id:'irresistible_offense',ability:'strength'}};
function at(level:number,choice:Level19Choice=recommended){
 let t={input:base,state:initialBarbarianState(base)};
 while(t.input.level<level){const target=t.input.level+1;t=advanceBarbarian(t.input,t.state,{hitDieRoll:7,...(target===3?{primalSkill:'animal_handling' as const}:{}),...(target===4?{mastery:'greatsword' as const}:target===10?{mastery:'battleaxe' as const}:{}),...(target===4||target===8?{improvement:{mode:'plus_two' as const,first:'constitution' as const}}:target===12?{improvement:{mode:'plus_two' as const,first:'strength' as const}}:target===16?{improvement:{mode:'two_ones' as const,first:'constitution' as const,second:'strength' as const}}:{}),...(target===19?choice:{})});}
 return t;
}
// Valores transcritos de la tabla oficial p. 28; independientes de las fórmulas del motor.
const rows=[
 [1,2,2,2,2],[2,2,2,2,2],[3,2,3,2,2],[4,2,3,2,3],[5,3,3,2,3],
 [6,3,4,2,3],[7,3,4,2,3],[8,3,4,2,3],[9,4,4,3,3],[10,4,4,3,4],
 [11,4,4,3,4],[12,4,5,3,4],[13,5,5,3,4],[14,5,5,3,4],[15,5,5,3,4],
 [16,5,5,4,4],[17,6,6,4,4],[18,6,6,4,4],[19,6,6,4,4],[20,6,6,4,4],
] as const;
const marks={successes:[true,false,false],failures:[true,true,false]} as const;
describe('Paso 160: auditoría del Bárbaro y Berserker',()=>{
 for(const [level,pb,uses,damage,masteries] of rows){
  it(`SRD p. 28: nivel ${level}, tabla, rasgos, recursos y guardado`,()=>{
   const t=at(level),s=calculateBarbarian(t.input,t.state);
   expect(barbarianProgression(level)).toMatchObject({level,proficiencyBonus:pb,rageMaximum:uses,rageDamage:damage,masteryMaximum:masteries});
   expect(s).toMatchObject({proficiencyBonus:pb,rageMaximum:uses,rageDamage:damage,masteryMaximum:masteries,hitDice:{total:level,die:12},attacksPerAction:level>=5?2:1,recklessAttack:level>=2,frenzy:level>=3,primalKnowledge:level>=3,mindlessRage:level>=6,feralInstinct:level>=7,brutalStrike:level>=9,retaliation:level>=10,relentlessRage:level>=11,improvedBrutalStrike:level>=13,intimidatingPresence:level>=14,persistentRage:level>=15,indomitableMight:level>=18,primalChampion:level===20});
   expect(t.input.weaponMasteries).toHaveLength(masteries);
   const active=startBarbarianRage(t.input,t.state),a=calculateBarbarian(t.input,active);
   expect(active.rageRemaining).toBe(uses);
   expect(a.conditionImmunities).toEqual(level>=6?['Hechizado','Asustado']:[]);
   expect(barbarianRageDamageBonus(a,'strength')).toBe(damage);
   expect(barbarianRageDamageBonus(a,'dexterity')).toBe(0);
   expect(a.saveModes.strength).toBe('advantage');
   expect(a.spellcastingBlocked).toBe(true);
   if(level>=3)expect(barbarianFrenzyDice(a,true,'strength',true,()=>6).total).toBe(damage*12);
   const snapshot=makeBarbarianSnapshot(t.input,active);
   expect(validateStoredSnapshot(JSON.parse(JSON.stringify(snapshot)))).toEqual(snapshot);
   expect(barbarianTraits(t.input,s).traits.length).toBeGreaterThan(0);
  });
 }
 it('reinicia ambas marcas al curarse, no al recibir PG temporales ni ajustar 0',()=>{const t=at(11),s={...t.state,hitPointsCurrent:0,manualDeathMarks:marks};expect(adjustBarbarianHealth(t.input,s,5,true).manualDeathMarks).toEqual(marks);expect(adjustBarbarianHealth(t.input,s,0).manualDeathMarks).toEqual(marks);const h=adjustBarbarianHealth(t.input,s,1);expect(h.hitPointsCurrent).toBe(1);expect(h.manualDeathMarks).toBeUndefined();});
 it('no borra marcas por curación que no aumenta PG',()=>{const t=at(1),s={...t.state,manualDeathMarks:marks};expect(adjustBarbarianHealth(t.input,s,5).manualDeathMarks).toEqual(marks);});
 it('descanso con curación y Furia implacable exitosa limpian las marcas',()=>{const t=at(11),s={...t.state,hitPointsCurrent:1,manualDeathMarks:marks};expect(shortRestBarbarian(t.input,s,[]).manualDeathMarks).toEqual(marks);expect(shortRestBarbarian(t.input,s,[6]).manualDeathMarks).toBeUndefined();const pending=adjustBarbarianHealth(t.input,startBarbarianRage(t.input,s),-1);expect(pending.relentlessPending).toBe(true);expect(rollBarbarianRelentless(t.input,pending,'normal',()=>20).state.manualDeathMarks).toBeUndefined();expect(rollBarbarianRelentless(t.input,pending,'normal',()=>1).state.manualDeathMarks).toEqual(marks);});
 it('identidad de ataque distingue Tajo, arma, característica y tipo de daño',()=>{const a={selectionId:'greataxe',ability:'strength',damageType:'Cortante',cleave:false,lightExtra:false} as const;expect(barbarianSameAttack(a,{...a})).toBe(true);expect(barbarianSameAttack(a,{...a,cleave:true})).toBe(false);expect(barbarianSameAttack(a,{...a,lightExtra:true})).toBe(false);expect(barbarianSameAttack({...a,cleave:true},{...a,cleave:true})).toBe(true);expect(barbarianSameAttack(a,{...a,selectionId:'handaxe'})).toBe(false);expect(barbarianSameAttack(a,{...a,ability:'dexterity'})).toBe(false);expect(barbarianSameAttack(a,{...a,damageType:'Radiante'})).toBe(false);expect(barbarianSameAttack(null,a)).toBe(false);});
 it('Golpe brutal respeta los límites y desventajas con o sin Furia',()=>{for(const n of [9,13,17,20]){const t=at(n),s=calculateBarbarian(t.input,t.state);expect(barbarianBrutalEffectOptions(s)).toHaveLength(n<13?2:4);expect(barbarianBrutalAttackMode(s,true,'strength','advantage')).toBe('normal');expect(()=>barbarianBrutalAttackMode(s,true,'strength','advantage','disadvantage')).toThrow();expect(()=>barbarianBrutalAttackMode(s,true,'dexterity')).toThrow();expect(barbarianBrutalDice(s,true,'strength','forceful',true,()=>10).total).toBe(n>=17?40:20);}});
 it('presencia intimidatoria y Furia persistente conservan consumos independientes',()=>{const t=at(20);let s=activateBarbarianIntimidatingPresence(t.input,t.state);s=restoreBarbarianIntimidatingPresence(t.input,s);expect(s.rageRemaining).toBe(5);expect(s.intimidatingPresenceUsed).toBeUndefined();s=activateBarbarianIntimidatingPresence(t.input,s);s=resolveBarbarianInitiativeResources(t.input,s,true);expect(s.rageRemaining).toBe(6);expect(s.intimidatingPresenceUsed).toBe(true);expect(barbarianPersistentRageAvailable(t.input,s)).toBe(false);const short=shortRestBarbarian(t.input,s);expect(short.intimidatingPresenceUsed).toBe(true);expect(short.persistentRageUsed).toBe(true);const long=longRestBarbarian(t.input,short).state;expect(long.intimidatingPresenceUsed).toBeUndefined();expect(long.persistentRageUsed).toBeUndefined();});
 it('ciclo de descenso completo con equipo y recursos gastados',()=>{let t=at(20);t={...t,state:adjustBarbarianRageUses(t.input,{...t.state,hitPointsCurrent:t.state.hitPointsCurrent-4,temporaryHitPoints:3},-1)};const inventory=calculateBarbarian(t.input).inventory;while(t.input.level>1){t=lowerBarbarian(t.input,t.state);const s=calculateBarbarian(t.input);expect(s.maximumHitPoints-t.state.hitPointsCurrent).toBe(4);expect(t.state.temporaryHitPoints).toBe(3);expect(t.state.rageRemaining).toBe(s.rageMaximum-1);expect(s.inventory).toEqual(inventory);expect(validateBarbarianSnapshot(makeBarbarianSnapshot(t.input,t.state)).input.level).toBe(t.input.level);}});
 it('Poder indomable y ofensiva usan puntuación real tras Campeón primigenio',()=>{const t=at(20),s=calculateBarbarian(t.input,startBarbarianRage(t.input,t.state));expect(barbarianIrresistibleDamage(s,20)).toBe(25);expect(barbarianIrresistibleDamage(s,19)).toBe(0);expect(barbarianIndomitableTotal(s,'strength',1)).toBe(25);expect(barbarianIndomitableTotal(s,'dexterity',1)).toBe(1);expect(barbarianPrimalCheck(s,'perception').ability).toBe('strength');expect(barbarianAttackProfiles(s).find(p=>p.weaponId==='unarmed')?.attackBonus).toBe(13);});
});
