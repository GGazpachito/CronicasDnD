'use client';
import {useState} from 'react';
import {calculateRogue,type GuidedRogueInput,type RogueState} from '../../../../packages/rules-engine/src/rogue';
import {advanceRogue} from '../../../../packages/rules-engine/src/rogue-level-two-three';
import LevelUpDialogFrame from './LevelUpDialogFrame';
import LevelUpHitPointsPicker from './LevelUpHitPointsPicker';
export default function RogueLevelUpWizard({input,state,onClose,onConfirm}:{input:GuidedRogueInput;state:RogueState;onClose:()=>void;onConfirm:(input:GuidedRogueInput,state:RogueState)=>void}){
 const target=input.level+1,three=target===3,[stage,setStage]=useState<0|1|2>(0),[hitDieRoll,setHitDieRoll]=useState(5);
 let preview:ReturnType<typeof advanceRogue>|null=null,error='';
 try{preview=advanceRogue(input,state,{hitDieRoll});}catch(e){error=e instanceof Error?e.message:'Elección inválida';}
 const before=calculateRogue(input),after=preview?calculateRogue(preview.input):null;
 return <LevelUpDialogFrame eyebrow="PROGRESIÓN · PÍCARO" title={`Subir al nivel ${target}`} subtitle={three?'Ladrón y Puntería firme':'Acción astuta'} stage={stage} onClose={onClose} footer={<><button type="button" className="level-wizard-cancel" onClick={onClose}>Cancelar</button><div className="level-wizard-actions-right">{stage>0&&<button type="button" onClick={()=>setStage(stage===2?1:0)}>Atrás</button>}{stage<2?<button type="button" disabled={stage===1&&!preview} onClick={()=>setStage(stage===0?1:2)}>Continuar</button>:<button type="button" disabled={!preview} onClick={()=>{if(preview)onConfirm(preview.input,preview.state);}}>Confirmar subida al nivel {target}</button>}</div></>}>
 {stage===0&&<section className="level-wizard-section"><h3>Nuevos rasgos</h3>{three?<ul className="level-wizard-milestones"><li>Ataque furtivo: 2d6.</li><li>Puntería firme: ventaja en el siguiente ataque del turno a cambio de no moverte.</li><li>Ladrón: Manos rápidas y Trabajo en las alturas.</li></ul>:<p>Acción astuta: Correr, Destrabarse o Esconderse como acción adicional.</p>}</section>}
 {stage===1&&<section className="level-wizard-section"><LevelUpHitPointsPicker characterClass="rogue" value={hitDieRoll} onChange={setHitDieRoll}/>{three&&<p>Subclase del SRD: Ladrón. No requiere elecciones adicionales.</p>}</section>}
 {stage===2&&after&&preview&&<section className="level-wizard-section"><h3>Vista previa</h3><p>PG máximos: {before.maximumHitPoints} → {after.maximumHitPoints}. PG actuales: {state.hitPointsCurrent} → {preview.state.hitPointsCurrent}.</p><p>Dados de golpe: {after.hitDice.total}d8. Ataque furtivo: {after.sneakAttackDice}d6.</p>{three&&<p>Escalada: {after.climbSpeedFeet} pies.</p>}</section>}{error&&<p role="alert" className="overview-action-message is-error">{error}</p>}
 </LevelUpDialogFrame>;
}
