'use client';
import {useState} from 'react';
import {calculatePaladin,type GuidedPaladinInput,type PaladinState} from '../../../../packages/rules-engine/src/paladin';
import {advancePaladinToLevelSeven,advancePaladinToLevelEight,defaultLevelSevenEightPrepared} from '../../../../packages/rules-engine/src/paladin-level-seven-eight';
import FeatChoicePicker from './FeatChoicePicker';
import {ALTERNATIVE_FEATS} from '../../../../packages/rules-engine/src/feats';
import {ABILITIES} from '../../../../packages/rules-engine/src/abilities';
import type {FighterAbilityImprovement} from '../../../../packages/rules-engine/src/progression';
import {paladinAlwaysPreparedIds} from '../../../../packages/rules-engine/src/paladin-progression';
import {BLESSED_WARRIOR_RULES} from '../../../../packages/rules-engine/src/paladin-spells';
import {paladinPreparedRules} from '../../../../packages/rules-engine/src/paladin-second-level-spells';
import {sharedSpellRule} from '../../../../packages/rules-engine/src/shared-spell-catalog';
import CompactSpellPicker,{spellChoiceRule} from './CompactSpellPicker';
import LevelUpDialogFrame from './LevelUpDialogFrame';
import LevelUpHitPointsPicker from './LevelUpHitPointsPicker';

export default function PaladinLevelSevenEightWizard({input,state,onClose,onConfirm}:{input:GuidedPaladinInput;state:PaladinState;onClose:()=>void;onConfirm:(input:GuidedPaladinInput,state:PaladinState)=>void}){
 const target=input.level===6?7:8;
 const [improvement,setImprovement]=useState<FighterAbilityImprovement>({mode:'plus_two',first:'charisma'});
 const [stage,setStage]=useState<0|1|2>(0),[hitDieRoll,setHitDieRoll]=useState(6);
 const [preparedIds,setPrepared]=useState(()=>defaultLevelSevenEightPrepared(input));
 const [replacementIndex,setReplacementIndex]=useState<-1|0|1>(-1),[replacement,setReplacement]=useState('');
 const oldCantrips=input.blessedCantripIds??[];
 const cantrips=oldCantrips.map((id,i)=>i===replacementIndex?(replacement||id):id);
 const before=calculatePaladin(input,state);let preview:ReturnType<typeof advancePaladinToLevelSeven>|null=null,error='';
 try{const choice={preparedIds,hitDieRoll,...(input.fightingStyle==='blessed_warrior'?{blessedCantripIds:cantrips}:{})};preview=target===7?advancePaladinToLevelSeven(input,state,choice):advancePaladinToLevelEight(input,state,{...choice,improvement});}catch(e){error=e instanceof Error?e.message:'Elecciones inválidas';}
 const after=preview?calculatePaladin(preview.input,preview.state):null;
 return <LevelUpDialogFrame eyebrow="PROGRESIÓN · PALADÍN" title={`Subir al nivel ${target}`} subtitle={target===7?"Aura de devoción":"Mejora de característica o dote"} stage={stage} onClose={onClose} footer={<><button type="button" className="level-wizard-cancel" onClick={onClose}>Cancelar</button><div className="level-wizard-actions-right">{stage>0&&<button type="button" onClick={()=>setStage(stage===2?1:0)}>Atrás</button>}{stage<2?<button type="button" disabled={stage===1&&!preview} onClick={()=>setStage(stage===0?1:2)}>Continuar</button>:<button type="button" disabled={!preview} onClick={()=>{if(preview)onConfirm(preview.input,preview.state);}}>Confirmar subida al nivel {target}</button>}</div></>}>
 {stage===0&&<section className="level-wizard-section"><h3>Nuevos rasgos</h3><ul className="level-wizard-milestones">{target===7?<li><strong>Aura de devoción</strong><p>Inmunidad a Hechizado para ti y aliados dentro del Aura de protección activa. Una condición previa queda sin efecto mientras el aliado permanezca en ella.</p></li>:<li><strong>Mejora de característica o dote</strong><p>Elige +2, +1/+1 u otra dote válida; se conserva la elección de nivel 4.</p></li>}<li><strong>Progresión</strong><p>{target*5} puntos de Imposición de manos, siete preparados ordinarios, espacios 4/3 y dos usos de Canalizar divinidad.</p></li></ul></section>}
 {stage===1&&<><LevelUpHitPointsPicker characterClass="paladin" value={hitDieRoll} onChange={setHitDieRoll}/>{target===8&&<fieldset className="level-wizard-fieldset"><legend>Mejora de característica o dote</legend><FeatChoicePicker classId="paladin" value={improvement} onChange={setImprovement} scores={before.abilityScores}/></fieldset>}
 {input.fightingStyle==='blessed_warrior'&&<fieldset className="level-wizard-fieldset"><legend>Guerrero bendecido</legend><label className="field"><span>Truco que deseas sustituir (opcional)</span><select value={replacementIndex} onChange={e=>{setReplacementIndex(Number(e.target.value) as -1|0|1);setReplacement('');}}><option value={-1}>Conservar ambos</option>{oldCantrips.map((id,i)=><option key={id} value={i}>{sharedSpellRule(id)?.name??id}</option>)}</select></label>{replacementIndex!==-1&&<label className="field"><span>Nuevo truco</span><select value={replacement||oldCantrips[replacementIndex]} onChange={e=>setReplacement(e.target.value)}>{BLESSED_WARRIOR_RULES.filter(s=>s.id!==oldCantrips[1-replacementIndex]).map(s=><option key={s.id} value={s.id}>{sharedSpellRule(s.id)?.name??s.name}</option>)}</select></label>}<p className="muted-note">Puedes conservar ambos o cambiar únicamente uno al subir.</p></fieldset>}
 <fieldset className="level-wizard-fieldset"><legend>Conjuros de Paladín</legend><CompactSpellPicker rules={paladinPreparedRules(target).map(s=>spellChoiceRule(s,sharedSpellRule(s.id)))} selected={preparedIds} onChange={setPrepared} reference={7} lockedIds={paladinAlwaysPreparedIds(target)}/></fieldset></>}
 {stage===2&&preview&&after&&<section className="level-wizard-section"><h3>Resumen de cambios</h3><ul className="level-wizard-milestones"><li>PG máximos: {before.maximumHitPoints} → {after.maximumHitPoints}</li><li>PG actuales: {state.hitPointsCurrent} → {preview.state.hitPointsCurrent}</li><li>Imposición de manos: {preview.state.layOnHandsRemaining}/{after.layOnHandsMaximum}</li><li>Espacios de nivel 1: {preview.state.spellSlotsRemaining}/4 (se conservan los gastos)</li><li>Espacios de nivel 2: {preview.state.spellSlotsLevelTwoRemaining}/3</li><li>Competencia: +{before.proficiencyBonus} → +{after.proficiencyBonus}</li><li>Canalizar divinidad: {preview.state.channelDivinityRemaining}/2</li><li>{preparedIds.length} preparados ordinarios + 6 siempre preparados.</li><li>Aura de protección: +{after.auraProtection.maximumBonus} a las salvaciones mientras esté activa ({after.auraProtection.radiusFeet} pies).</li><li>Aura de devoción: {after.auraDevotion.active?'inmunidad a Hechizado activa':'inactiva'}.</li>{target===8&&<><li>{improvement.mode==='feat'?ALTERNATIVE_FEATS[improvement.feat!]:'Mejora de característica'}</li>{ABILITIES.filter(a=>before.abilityScores[a]!==after.abilityScores[a]).map(a=><li key={a}>{({strength:'Fuerza',dexterity:'Destreza',constitution:'Constitución',intelligence:'Inteligencia',wisdom:'Sabiduría',charisma:'Carisma'})[a]}: {before.abilityScores[a]} → {after.abilityScores[a]}</li>)}</>}<li>Salvación de Carisma: {before.savingThrowBonuses.charisma} → {after.savingThrowBonuses.charisma}</li><li>CD de conjuros: {before.spellSaveDC} → {after.spellSaveDC}</li></ul></section>}
 {stage>0&&error&&<p role="alert" className="level-wizard-error">{error}</p>}
 </LevelUpDialogFrame>;
}
