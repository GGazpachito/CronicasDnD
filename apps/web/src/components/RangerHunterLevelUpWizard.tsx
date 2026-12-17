'use client';
import {useState} from 'react';
import {calculateRanger,RANGER_PREPARABLE_IDS,type GuidedRangerInput,type RangerState} from '../../../../packages/rules-engine/src/ranger';
import {advanceRangerToLevelThree,defaultRangerLevelThreePrepared} from '../../../../packages/rules-engine/src/ranger-level-three';
import {HUNTER_PREY,type HunterPrey} from '../../../../packages/rules-engine/src/ranger-hunter';
import {sharedSpellRule} from '../../../../packages/rules-engine/src/shared-spell-catalog';
import LevelUpDialogFrame from './LevelUpDialogFrame';
import LevelUpHitPointsPicker from './LevelUpHitPointsPicker';
import CompactSpellPicker from './CompactSpellPicker';
const spellRules=[...RANGER_PREPARABLE_IDS,'hunters_mark'].flatMap(id=>{const rule=sharedSpellRule(id);return rule?[rule]:[];});
export default function RangerHunterLevelUpWizard({input,state,onClose,onConfirm}:{input:GuidedRangerInput;state:RangerState;onClose:()=>void;onConfirm:(input:GuidedRangerInput,state:RangerState)=>void}){
 const before=calculateRanger(input);
 const [stage,setStage]=useState<0|1|2>(0),[hitDieRoll,setHitDieRoll]=useState(6),[hunterPrey,setHunterPrey]=useState<HunterPrey>('colossus_slayer'),[preparedIds,setPrepared]=useState(()=>defaultRangerLevelThreePrepared(input));
 let preview:ReturnType<typeof advanceRangerToLevelThree>|null=null,error='';
 try{preview=advanceRangerToLevelThree(input,state,{hitDieRoll,hunterPrey,preparedIds});}catch(e){error=e instanceof Error?e.message:'Elecciones inválidas';}
 const after=preview?calculateRanger(preview.input):null;
 return <LevelUpDialogFrame eyebrow="PROGRESIÓN · EXPLORADOR" title="Subir al nivel 3" subtitle="Subclase Cazador" stage={stage} onClose={onClose} footer={<><button type="button" className="level-wizard-cancel" onClick={onClose}>Cancelar</button><div className="level-wizard-actions-right">{stage>0&&<button type="button" onClick={()=>setStage(stage===2?1:0)}>Atrás</button>}{stage<2?<button type="button" disabled={stage===1&&!preview} onClick={()=>setStage(stage===0?1:2)}>Continuar</button>:<button type="button" disabled={!preview} onClick={()=>{if(preview)onConfirm(preview.input,preview.state);}}>Confirmar subida al nivel 3</button>}</div></>}>
 {stage===0&&<section className="level-wizard-section"><h3>Nuevos rasgos</h3><ul className="level-wizard-milestones"><li><strong>Cazador</strong><p>Subclase del SRD.</p></li><li><strong>Conocimiento del cazador</strong><p>Conoces las inmunidades, resistencias y vulnerabilidades de la criatura marcada.</p></li><li><strong>Presa del cazador</strong><p>Elige una opción; puedes cambiarla al terminar un descanso corto o largo.</p></li><li><strong>Conjuros</strong><p>Cuatro preparados ordinarios; tres espacios de nivel 1 y dos usos gratuitos de Marca del cazador.</p></li></ul></section>}
 {stage===1&&<><LevelUpHitPointsPicker characterClass="ranger" value={hitDieRoll} onChange={setHitDieRoll}/><fieldset className="level-wizard-fieldset"><legend>Presa del cazador</legend><label className="field"><span>Opción</span><select value={hunterPrey} onChange={e=>setHunterPrey(e.target.value as HunterPrey)}>{(Object.keys(HUNTER_PREY) as HunterPrey[]).map(id=><option key={id} value={id}>{HUNTER_PREY[id].name}</option>)}</select></label><p>{HUNTER_PREY[hunterPrey].description}</p></fieldset><fieldset className="level-wizard-fieldset"><legend>Conjuros de Explorador</legend><CompactSpellPicker rules={spellRules} selected={preparedIds} onChange={setPrepared} reference={4} lockedIds={['hunters_mark']}/></fieldset></>}
 {stage===2&&preview&&after&&<section className="level-wizard-section"><h3>Resumen de cambios</h3><ul className="level-wizard-milestones"><li>PG máximos: {before.maximumHitPoints} → {after.maximumHitPoints}</li><li>PG actuales: {state.hitPointsCurrent} → {preview.state.hitPointsCurrent}</li><li>Subclase: Cazador</li><li>{HUNTER_PREY[hunterPrey].name}</li><li>{preparedIds.length} preparados ordinarios + Marca del cazador.</li><li>Espacios: {state.spellSlotsRemaining}/{before.slotMaximum} → {preview.state.spellSlotsRemaining}/{after.slotMaximum}; se conservan los gastos anteriores.</li><li>Usos gratuitos de Marca: {preview.state.favoredEnemyRemaining}/2.</li></ul></section>}
 {stage>0&&error&&<p role="alert" className="level-wizard-error">{error}</p>}
 </LevelUpDialogFrame>;
}
