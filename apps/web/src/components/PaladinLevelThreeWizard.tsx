'use client';
import {useState} from 'react';
import {calculatePaladin,type GuidedPaladinInput,type PaladinState} from '../../../../packages/rules-engine/src/paladin';
import {advancePaladinToLevelThree,defaultLevelThreePrepared} from '../../../../packages/rules-engine/src/paladin-level-three';
import {PALADIN_SUBCLASS,paladinAlwaysPreparedIds} from '../../../../packages/rules-engine/src/paladin-progression';
import {PALADIN_FIRST_LEVEL_RULES,BLESSED_WARRIOR_RULES} from '../../../../packages/rules-engine/src/paladin-spells';
import {sharedSpellRule} from '../../../../packages/rules-engine/src/shared-spell-catalog';
import CompactSpellPicker,{spellChoiceRule} from './CompactSpellPicker';
import LevelUpDialogFrame from './LevelUpDialogFrame';
import LevelUpHitPointsPicker from './LevelUpHitPointsPicker';

export default function PaladinLevelThreeWizard({input,state,onClose,onConfirm}:{input:GuidedPaladinInput;state:PaladinState;onClose:()=>void;onConfirm:(input:GuidedPaladinInput,state:PaladinState)=>void}){
 const [stage,setStage]=useState<0|1|2>(0),[hitDieRoll,setHitDieRoll]=useState(6);
 const [preparedIds,setPrepared]=useState(()=>defaultLevelThreePrepared(input));
 const [replacementIndex,setReplacementIndex]=useState<-1|0|1>(-1),[replacement,setReplacement]=useState('');
 const oldCantrips=input.blessedCantripIds??[];
 const cantrips=oldCantrips.map((id,i)=>i===replacementIndex?(replacement||id):id);
 const before=calculatePaladin(input);let preview:ReturnType<typeof advancePaladinToLevelThree>|null=null,error='';
 try{preview=advancePaladinToLevelThree(input,state,{preparedIds,hitDieRoll,...(input.fightingStyle==='blessed_warrior'?{blessedCantripIds:cantrips}:{})});}catch(e){error=e instanceof Error?e.message:'Elecciones inválidas';}
 const after=preview?calculatePaladin(preview.input):null;
 return <LevelUpDialogFrame eyebrow="PROGRESIÓN · PALADÍN" title="Subir al nivel 3" subtitle={PALADIN_SUBCLASS.name+' y Canalizar divinidad'} stage={stage} onClose={onClose} footer={<><button type="button" className="level-wizard-cancel" onClick={onClose}>Cancelar</button><div className="level-wizard-actions-right">{stage>0&&<button type="button" onClick={()=>setStage(stage===2?1:0)}>Atrás</button>}{stage<2?<button type="button" disabled={stage===1&&!preview} onClick={()=>setStage(stage===0?1:2)}>Continuar</button>:<button type="button" disabled={!preview} onClick={()=>{if(preview)onConfirm(preview.input,preview.state);}}>Confirmar subida al nivel 3</button>}</div></>}>
 {stage===0&&<section className="level-wizard-section"><h3>Nuevos rasgos</h3><ul className="level-wizard-milestones"><li><strong>{PALADIN_SUBCLASS.name}</strong><p>Subclase incluida en el SRD 5.2.1: compromiso con la justicia y protección de los débiles.</p></li><li><strong>Canalizar divinidad · Sentido divino</strong><p>Dos usos compartidos. Recuperas uno tras descanso corto y todos tras descanso largo. Sentido divino permite detectar determinadas criaturas y lugares u objetos consagrados o profanados.</p></li><li><strong>Arma sagrada</strong><p>Al tomar la acción Atacar puedes gastar un uso para potenciar un arma cuerpo a cuerpo durante hasta 10 minutos.</p></li><li><strong>Conjuros del juramento</strong><p>Protección contra el bien y el mal y Escudo de fe siempre preparados, además de Castigo divino.</p></li><li><strong>Progresión</strong><p>15 puntos de Imposición de manos, cuatro preparados ordinarios, tres espacios de nivel 1.</p></li></ul></section>}
 {stage===1&&<><LevelUpHitPointsPicker characterClass="paladin" value={hitDieRoll} onChange={setHitDieRoll}/><fieldset className="level-wizard-fieldset"><legend>Subclase SRD</legend><strong>{PALADIN_SUBCLASS.name}</strong><p>Única subclase del Paladín incluida en el núcleo autorizado.</p></fieldset>
 {input.fightingStyle==='blessed_warrior'&&<fieldset className="level-wizard-fieldset"><legend>Guerrero bendecido</legend><label className="field"><span>Truco que deseas sustituir (opcional)</span><select value={replacementIndex} onChange={e=>{setReplacementIndex(Number(e.target.value) as -1|0|1);setReplacement('');}}><option value={-1}>Conservar ambos</option>{oldCantrips.map((id,i)=><option key={id} value={i}>{sharedSpellRule(id)?.name??id}</option>)}</select></label>{replacementIndex!==-1&&<label className="field"><span>Nuevo truco</span><select value={replacement||oldCantrips[replacementIndex]} onChange={e=>setReplacement(e.target.value)}>{BLESSED_WARRIOR_RULES.filter(s=>s.id!==oldCantrips[1-replacementIndex]).map(s=><option key={s.id} value={s.id}>{sharedSpellRule(s.id)?.name??s.name}</option>)}</select></label>}<p className="muted-note">Puedes conservar ambos o cambiar únicamente uno al subir.</p></fieldset>}
 <fieldset className="level-wizard-fieldset"><legend>Conjuros de Paladín</legend><CompactSpellPicker rules={PALADIN_FIRST_LEVEL_RULES.map(s=>spellChoiceRule(s,sharedSpellRule(s.id)))} selected={preparedIds} onChange={setPrepared} reference={4} lockedIds={paladinAlwaysPreparedIds(3)}/></fieldset></>}
 {stage===2&&preview&&after&&<section className="level-wizard-section"><h3>Resumen de cambios</h3><ul className="level-wizard-milestones"><li>PG máximos: {before.maximumHitPoints} → {after.maximumHitPoints}</li><li>PG actuales: {state.hitPointsCurrent} → {preview.state.hitPointsCurrent}</li><li>Imposición de manos: {preview.state.layOnHandsRemaining}/15</li><li>Espacios de nivel 1: {preview.state.spellSlotsRemaining}/3 (se conservan los gastos)</li><li>Canalizar divinidad: {preview.state.channelDivinityRemaining}/2</li><li>{preparedIds.length} preparados ordinarios + 3 siempre preparados.</li><li>{PALADIN_SUBCLASS.name}</li></ul></section>}
 {stage>0&&error&&<p role="alert" className="level-wizard-error">{error}</p>}
 </LevelUpDialogFrame>;
}
