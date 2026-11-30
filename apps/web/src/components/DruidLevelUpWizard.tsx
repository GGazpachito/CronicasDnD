'use client';
import {useMemo,useState} from 'react';
import LevelUpDialogFrame from './LevelUpDialogFrame';
import {advanceDruidToLevelTwo,DRUID_DEFAULT_FORMS,druidBestiaryBeasts,type DruidState,type GuidedDruidInput} from '../../../../packages/rules-engine/src/druid';
import {DRUID_SPELL_RULES} from '../../../../packages/rules-engine/src/shared-spell-catalog';

type Props=Readonly<{input:GuidedDruidInput;state:DruidState;onClose:()=>void;onConfirm:(input:GuidedDruidInput,state:DruidState)=>void}>;
/** Progresión local validada y reversible, usando el marco común de subida. */
export default function DruidLevelUpWizard({input,state,onClose,onConfirm}:Props){
 const [stage,setStage]=useState<0|1|2>(0);
 const [knownForms,setKnownForms]=useState<string[]>([...DRUID_DEFAULT_FORMS]);
 const [preparedIds,setPreparedIds]=useState<string[]>(()=>{
  const extra=DRUID_SPELL_RULES.find(rule=>rule.level===1&&!input.preparedIds.includes(rule.id));
  return [...input.preparedIds,...(extra?[extra.id]:[])];
 });
 const [roll,setRoll]=useState(5);
 const [error,setError]=useState('');
 const preview=useMemo(()=>{
  try{return {result:advanceDruidToLevelTwo(input,state,{knownForms,preparedIds,level2HitDieRoll:roll}),error:''};}
  catch(e){return {result:null,error:e instanceof Error?e.message:'Elecciones de nivel 2 incompletas'};}
 },[input,state,knownForms,preparedIds,roll]);
 function confirm(){if(!preview.result)return;try{onConfirm(preview.result.input,preview.result.state);}catch(e){setError(e instanceof Error?e.message:'No se pudo confirmar la subida');}}
 return <LevelUpDialogFrame eyebrow="DRUIDA · PROGRESIÓN" title="Subir a nivel 2" subtitle="Forma salvaje y Compañero salvaje; las decisiones siguen en tus manos." stage={stage} onClose={onClose}
 footer={<><button type="button" onClick={onClose}>Cancelar</button><div className="level-wizard-actions-right">{stage>0&&<button type="button" onClick={()=>setStage(stage===2?1:0)}>Volver</button>}{stage<2?<button type="button" onClick={()=>setStage(stage===0?1:2)} disabled={stage===1&&!preview.result}>Siguiente</button>:<button type="button" onClick={confirm} disabled={!preview.result}>Confirmar subida de nivel</button>}</div></>}>
 {stage===0&&<section className="level-wizard-section"><h3>¿Qué obtienes?</h3><ul className="level-wizard-milestones"><li><strong>Forma salvaje</strong><p>Dos usos. Recuperas uno tras descanso corto y todos tras descanso largo. Cuatro formas conocidas, VD máximo 1/4 y sin vuelo.</p></li><li><strong>Compañero salvaje</strong><p>Puedes gastar una ranura o una carga de Forma salvaje para convocar un familiar feérico sin componentes materiales.</p></li><li><strong>Magia y PG</strong><p>Tres ranuras de nivel 1, cinco conjuros preparados y 1d8 (o promedio 5) más Constitución en PG.</p></li></ul></section>}
 {stage===1&&<section className="level-wizard-section"><h3>Elecciones de nivel 2</h3>
  <fieldset className="level-wizard-fieldset"><legend>Puntos de golpe</legend><label className="field"><span>Dado d8 o promedio 5</span><input type="number" min="1" max="8" value={roll} onChange={event=>setRoll(Number(event.target.value))}/></label></fieldset>
  <fieldset className="level-wizard-fieldset"><legend>Quinto conjuro preparado</legend><label className="field"><span>Conjuros de nivel 1 (puedes modificar tu selección después)</span><select value={preparedIds[4]??''} onChange={event=>setPreparedIds([...input.preparedIds,event.target.value])}>{DRUID_SPELL_RULES.filter(spell=>spell.level===1&&!input.preparedIds.includes(spell.id)).map(spell=><option key={spell.id} value={spell.id}>{spell.name}</option>)}</select></label></fieldset>
  <fieldset className="level-wizard-fieldset"><legend>Cuatro formas conocidas</legend><p className="muted-note">Se eligen a partir de las bestias del mismo catálogo del Bestiario. Las formas de VD alto o con vuelo mostrarán avisos de reglas.</p>
   {druidBestiaryBeasts().map(beast=><label key={beast.id} className="field"><span><input type="checkbox" checked={knownForms.includes(beast.id)} onChange={event=>setKnownForms(previous=>event.target.checked?[...previous,beast.id]:previous.filter(id=>id!==beast.id))}/> {beast.name} · VD {beast.sheet.challengeRating}</span></label>)}
  </fieldset>
  {preview.error?<p className="level-wizard-error">{preview.error}</p>:<p className="level-wizard-ok">Elecciones válidas. Puedes revisar antes de confirmar.</p>}
 </section>}
 {stage===2&&<section className="level-wizard-section"><h3>Resumen de la subida</h3><p>PG actuales: {state.hitPointsCurrent} → {preview.result?.state.hitPointsCurrent??'—'}. Ranuras: 2 → 3. Cargas de Forma salvaje: 0 → 2.</p><p>Formas: {knownForms.map(id=>druidBestiaryBeasts().find(b=>b.id===id)?.name??id).join(', ')}.</p><p>La ficha se actualiza al confirmar. Después podrás acceder a Forma salvaje desde su pestaña independiente.</p>{error&&<p className="level-wizard-error" role="alert">{error}</p>}</section>}
 </LevelUpDialogFrame>;
}
