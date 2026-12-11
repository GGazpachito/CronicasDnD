'use client';
import {useState} from 'react';
import {advanceMonkToLevelTwo,calculateMonk,type GuidedMonkInput,type MonkState} from '../../../../packages/rules-engine/src/monk';
import LevelUpDialogFrame from './LevelUpDialogFrame';
import LevelUpHitPointsPicker from './LevelUpHitPointsPicker';

type Props=Readonly<{input:GuidedMonkInput;state:MonkState;onClose:()=>void;onConfirm:(input:GuidedMonkInput,state:MonkState)=>void}>;
export default function MonkLevelUpWizard({input,state,onClose,onConfirm}:Props){
 const [stage,setStage]=useState<0|1|2>(0);
 const [hitDie,setHitDie]=useState(5);
 const [error,setError]=useState('');
 const before=calculateMonk(input);
 let preview:ReturnType<typeof advanceMonkToLevelTwo>|null=null;
 let previewError='';
 try{preview=advanceMonkToLevelTwo(input,state,hitDie);}catch(e){previewError=e instanceof Error?e.message:'No se pudo calcular la subida';}
 const after=preview?calculateMonk(preview.input):null;
 function confirm(){if(!preview)return;try{onConfirm(preview.input,preview.state);}catch(e){setError(e instanceof Error?e.message:'No se pudo confirmar');}}
 return <LevelUpDialogFrame eyebrow="PROGRESIÓN · MONJE" title="Subir al nivel 2" subtitle="Concentración, movimiento sin armadura y Metabolismo extraordinario" stage={stage} onClose={onClose} footer={<><button type="button" className="level-wizard-cancel" onClick={onClose}>Cancelar</button><div className="level-wizard-actions-right">{stage>0&&<button type="button" onClick={()=>setStage(stage===2?1:0)}>Atrás</button>}{stage<2?<button type="button" disabled={!preview} onClick={()=>setStage(stage===0?1:2)}>Continuar</button>:<button type="button" disabled={!preview} onClick={confirm}>Confirmar subida al nivel 2</button>}</div></>}>
  {stage===0&&<section className="level-wizard-section"><h3>Nuevos rasgos</h3><ul className="level-wizard-milestones"><li><strong>Concentración del Monje</strong><p>2 puntos. Ráfaga de golpes, Defensa paciente y Paso del viento.</p></li><li><strong>Movimiento sin armadura</strong><p>+10 pies sin armadura ni escudo.</p></li><li><strong>Metabolismo extraordinario</strong><p>Al tirar iniciativa, recupera todos los puntos y PG iguales a 2 + 1d6. Una vez por descanso largo.</p></li></ul></section>}
  {stage===1&&<LevelUpHitPointsPicker characterClass="monk" value={hitDie} onChange={setHitDie}/>}
  {stage===2&&after&&preview&&<section className="level-wizard-section"><h3>Resumen de cambios</h3><ul className="level-wizard-milestones"><li>PG máximos: {before.maximumHitPoints} → {after.maximumHitPoints}</li><li>PG actuales: {state.hitPointsCurrent} → {preview.state.hitPointsCurrent}</li><li>Dados de golpe: 1d8 → 2d8</li><li>Velocidad: {before.speedFeet} → {after.speedFeet} pies</li><li>Concentración: {preview.state.focusRemaining}/{after.focusMaximum} · CD {after.focusSaveDC}</li><li>Artes marciales: 1d6 · competencia +2</li></ul></section>}
  {(previewError||error)&&<p role="alert" className="level-wizard-error">{previewError||error}</p>}
 </LevelUpDialogFrame>;
}
