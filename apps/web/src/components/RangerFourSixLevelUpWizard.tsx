'use client';
import {useState} from 'react';
import {calculateRanger,rangerPreparableIds,type GuidedRangerInput,type RangerState} from '../../../../packages/rules-engine/src/ranger';
import {advanceRangerFourSix,defaultRangerNextPrepared} from '../../../../packages/rules-engine/src/ranger-level-four-six';
import {rangerProgression} from '../../../../packages/rules-engine/src/ranger-progression';
import {DRUIDIC_WARRIOR_RULES} from '../../../../packages/rules-engine/src/ranger-styles';
import {sharedSpellRule} from '../../../../packages/rules-engine/src/shared-spell-catalog';
import {ABILITIES} from '../../../../packages/rules-engine/src/abilities';
import type {FighterAbilityImprovement} from '../../../../packages/rules-engine/src/progression';
import LevelUpDialogFrame from './LevelUpDialogFrame';
import LevelUpHitPointsPicker from './LevelUpHitPointsPicker';
import CompactSpellPicker from './CompactSpellPicker';
import FeatChoicePicker from './FeatChoicePicker';
export default function RangerFourSixLevelUpWizard({input,state,onClose,onConfirm}:{input:GuidedRangerInput;state:RangerState;onClose:()=>void;onConfirm:(input:GuidedRangerInput,state:RangerState)=>void}){
 const target=input.level+1,before=calculateRanger(input),progress=rangerProgression(target);
 const [stage,setStage]=useState<0|1|2>(0),[hitDieRoll,setHitDieRoll]=useState(6),[preparedIds,setPrepared]=useState(()=>defaultRangerNextPrepared(input)),[cantrips,setCantrips]=useState(input.druidicCantripIds??[]),[improvement,setImprovement]=useState<FighterAbilityImprovement>(()=>({mode:'plus_two',first:before.abilityScores.dexterity<=18?'dexterity':ABILITIES.find(a=>before.abilityScores[a]<=18)??'dexterity'}));
 let preview:ReturnType<typeof advanceRangerFourSix>|null=null,error='';
 try{preview=advanceRangerFourSix(input,state,{hitDieRoll,preparedIds,...(target===4?{improvement}:{}),...(input.fightingStyle==='druidic_warrior'?{druidicCantripIds:cantrips}:{})});}catch(e){error=e instanceof Error?e.message:'Elecciones inválidas';}
 const after=preview?calculateRanger(preview.input):null;
 const rules=[...rangerPreparableIds(target),'hunters_mark'].flatMap(id=>{const rule=sharedSpellRule(id);return rule?[rule]:[];});
 const feature=target===4?'Mejora de característica o dote':target===5?'Ataque adicional y conjuros de nivel 2':'Errante';
 return <LevelUpDialogFrame eyebrow="PROGRESIÓN · EXPLORADOR" title={`Subir al nivel ${target}`} subtitle={feature} stage={stage} onClose={onClose} footer={<><button type="button" className="level-wizard-cancel" onClick={onClose}>Cancelar</button><div className="level-wizard-actions-right">{stage>0&&<button type="button" onClick={()=>setStage(stage===2?1:0)}>Atrás</button>}{stage<2?<button type="button" disabled={stage===1&&!preview} onClick={()=>setStage(stage===0?1:2)}>Continuar</button>:<button type="button" disabled={!preview} onClick={()=>{if(preview)onConfirm(preview.input,preview.state);}}>Confirmar subida</button>}</div></>}>
 {stage===0&&<section className="level-wizard-section"><h3>Nuevos rasgos</h3><ul className="level-wizard-milestones">{target===4?<li><strong>Mejora de característica o dote</strong><p>Elige una mejora o dote del SRD.</p></li>:target===5?<><li><strong>Ataque adicional</strong><p>Dos ataques por acción Atacar durante tu turno.</p></li><li><strong>Competencia y Enemigo predilecto</strong><p>Competencia +3 y tres usos gratuitos de Marca del cazador.</p></li></>:<li><strong>Errante</strong><p>+10 pies sin armadura pesada; escalada y natación iguales a tu velocidad.</p></li>}<li><strong>Conjuros</strong><p>{progress.prepared} preparados ordinarios; Marca del cazador adicional. Espacios de nivel 1: {progress.slots[0]}; nivel 2: {progress.slots[1]}.</p></li></ul></section>}
 {stage===1&&<section className="level-wizard-section"><LevelUpHitPointsPicker characterClass="ranger" value={hitDieRoll} onChange={setHitDieRoll}/>{target===4&&<FeatChoicePicker classId="ranger" value={improvement} onChange={setImprovement} scores={before.abilityScores}/>}<CompactSpellPicker rules={rules} selected={preparedIds} reference={progress.prepared} lockedIds={['hunters_mark']} onChange={setPrepared}/>{input.fightingStyle==='druidic_warrior'&&<><h3>Guerrero druídico</h3><p>Puedes sustituir hasta un truco al subir de nivel.</p><CompactSpellPicker rules={DRUIDIC_WARRIOR_RULES} selected={cantrips} reference={2} strict onChange={setCantrips} title="Trucos de Guerrero druídico"/></>}</section>}
 {stage===2&&after&&preview&&<section className="level-wizard-section"><h3>Confirmación</h3><ul className="level-wizard-milestones"><li>PG máximos: {before.maximumHitPoints} → {after.maximumHitPoints}</li><li>Competencia: +{before.proficiencyBonus} → +{after.proficiencyBonus}</li><li>CA: {before.armorClass} → {after.armorClass}</li><li>CD de conjuros: {before.spellSaveDC} → {after.spellSaveDC}</li><li>Velocidad: {before.speedFeet} → {after.speedFeet} pies</li><li>Espacios de nivel 1: {state.spellSlotsRemaining}/{before.slotMaximum} → {preview.state.spellSlotsRemaining}/{after.slotMaximum}</li><li>Espacios de nivel 2: {state.spellSlotsLevel2Remaining??0}/{before.slotLevel2Maximum} → {preview.state.spellSlotsLevel2Remaining??0}/{after.slotLevel2Maximum}</li><li>Marca del cazador: {state.favoredEnemyRemaining} → {preview.state.favoredEnemyRemaining} disponibles</li></ul></section>}
 {stage>0&&error&&<p role="alert" className="level-wizard-error">{error}</p>}
 </LevelUpDialogFrame>;
}
