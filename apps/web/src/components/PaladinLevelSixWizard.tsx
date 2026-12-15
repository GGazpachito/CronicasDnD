'use client';
import {useState} from 'react';
import {calculatePaladin,type GuidedPaladinInput,type PaladinState} from '../../../../packages/rules-engine/src/paladin';
import {advancePaladinToLevelSix} from '../../../../packages/rules-engine/src/paladin-level-six';
import {paladinAlwaysPreparedIds} from '../../../../packages/rules-engine/src/paladin-progression';
import {BLESSED_WARRIOR_RULES} from '../../../../packages/rules-engine/src/paladin-spells';
import {paladinPreparedRules} from '../../../../packages/rules-engine/src/paladin-second-level-spells';
import {sharedSpellRule} from '../../../../packages/rules-engine/src/shared-spell-catalog';
import CompactSpellPicker,{spellChoiceRule} from './CompactSpellPicker';
import LevelUpDialogFrame from './LevelUpDialogFrame';
import LevelUpHitPointsPicker from './LevelUpHitPointsPicker';

export default function PaladinLevelSixWizard({input,state,onClose,onConfirm}:{input:GuidedPaladinInput;state:PaladinState;onClose:()=>void;onConfirm:(input:GuidedPaladinInput,state:PaladinState)=>void}){
 const [stage,setStage]=useState<0|1|2>(0),[hitDieRoll,setHitDieRoll]=useState(6);
 const [preparedIds,setPrepared]=useState(()=>[...input.preparedIds]);
 const [replacementIndex,setReplacementIndex]=useState<-1|0|1>(-1),[replacement,setReplacement]=useState('');
 const oldCantrips=input.blessedCantripIds??[];
 const cantrips=oldCantrips.map((id,i)=>i===replacementIndex?(replacement||id):id);
 const before=calculatePaladin(input,state);let preview:ReturnType<typeof advancePaladinToLevelSix>|null=null,error='';
 try{preview=advancePaladinToLevelSix(input,state,{preparedIds,hitDieRoll,...(input.fightingStyle==='blessed_warrior'?{blessedCantripIds:cantrips}:{})});}catch(e){error=e instanceof Error?e.message:'Elecciones inválidas';}
 const after=preview?calculatePaladin(preview.input,preview.state):null;
 return <LevelUpDialogFrame eyebrow="PROGRESIÓN · PALADÍN" title="Subir al nivel 6" subtitle="Aura de protección" stage={stage} onClose={onClose} footer={<><button type="button" className="level-wizard-cancel" onClick={onClose}>Cancelar</button><div className="level-wizard-actions-right">{stage>0&&<button type="button" onClick={()=>setStage(stage===2?1:0)}>Atrás</button>}{stage<2?<button type="button" disabled={stage===1&&!preview} onClick={()=>setStage(stage===0?1:2)}>Continuar</button>:<button type="button" disabled={!preview} onClick={()=>{if(preview)onConfirm(preview.input,preview.state);}}>Confirmar subida al nivel 6</button>}</div></>}>
 {stage===0&&<section className="level-wizard-section"><h3>Nuevos rasgos</h3><ul className="level-wizard-milestones"><li><strong>Aura de protección</strong><p>Emanación de 10 pies; suma Carisma (mínimo +1) a las salvaciones propias y de aliados dentro del aura. Inactiva mientras estés Incapacitado.</p></li><li><strong>Progresión</strong><p>30 puntos de Imposición de manos. Se mantienen los seis preparados ordinarios, los espacios 4/2 y los dos usos de Canalizar divinidad.</p></li></ul></section>}
 {stage===1&&<><LevelUpHitPointsPicker characterClass="paladin" value={hitDieRoll} onChange={setHitDieRoll}/>
 {input.fightingStyle==='blessed_warrior'&&<fieldset className="level-wizard-fieldset"><legend>Guerrero bendecido</legend><label className="field"><span>Truco que deseas sustituir (opcional)</span><select value={replacementIndex} onChange={e=>{setReplacementIndex(Number(e.target.value) as -1|0|1);setReplacement('');}}><option value={-1}>Conservar ambos</option>{oldCantrips.map((id,i)=><option key={id} value={i}>{sharedSpellRule(id)?.name??id}</option>)}</select></label>{replacementIndex!==-1&&<label className="field"><span>Nuevo truco</span><select value={replacement||oldCantrips[replacementIndex]} onChange={e=>setReplacement(e.target.value)}>{BLESSED_WARRIOR_RULES.filter(s=>s.id!==oldCantrips[1-replacementIndex]).map(s=><option key={s.id} value={s.id}>{sharedSpellRule(s.id)?.name??s.name}</option>)}</select></label>}<p className="muted-note">Puedes conservar ambos o cambiar únicamente uno al subir.</p></fieldset>}
 <fieldset className="level-wizard-fieldset"><legend>Conjuros de Paladín</legend><CompactSpellPicker rules={paladinPreparedRules(6).map(s=>spellChoiceRule(s,sharedSpellRule(s.id)))} selected={preparedIds} onChange={setPrepared} reference={6} lockedIds={paladinAlwaysPreparedIds(6)}/></fieldset></>}
 {stage===2&&preview&&after&&<section className="level-wizard-section"><h3>Resumen de cambios</h3><ul className="level-wizard-milestones"><li>PG máximos: {before.maximumHitPoints} → {after.maximumHitPoints}</li><li>PG actuales: {state.hitPointsCurrent} → {preview.state.hitPointsCurrent}</li><li>Imposición de manos: {preview.state.layOnHandsRemaining}/30</li><li>Espacios de nivel 1: {preview.state.spellSlotsRemaining}/4 (se conservan los gastos)</li><li>Espacios de nivel 2: {preview.state.spellSlotsLevelTwoRemaining}/2</li><li>Competencia: +{before.proficiencyBonus} → +{after.proficiencyBonus}</li><li>Canalizar divinidad: {preview.state.channelDivinityRemaining}/2</li><li>{preparedIds.length} preparados ordinarios + 6 siempre preparados.</li><li>Aura de protección: +{after.auraProtection.maximumBonus} a las salvaciones mientras esté activa ({after.auraProtection.radiusFeet} pies).</li><li>Estado al ascender: {after.auraProtection.active?'activa':'inactiva (0 PG)'}.</li><li>Salvación de Carisma: {before.savingThrowBonuses.charisma} → {after.savingThrowBonuses.charisma}</li><li>CD de conjuros: {before.spellSaveDC} → {after.spellSaveDC}</li></ul></section>}
 {stage>0&&error&&<p role="alert" className="level-wizard-error">{error}</p>}
 </LevelUpDialogFrame>;
}
