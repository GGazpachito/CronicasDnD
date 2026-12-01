'use client';
import {useMemo,useState} from 'react';
import LevelUpDialogFrame from './LevelUpDialogFrame';
import LevelUpHitPointsPicker from './LevelUpHitPointsPicker';
import SharedSpellChoicePicker from './SharedSpellChoicePicker';
import CreatureStatBlock from './CreatureStatBlock';
import {advanceDruidToLevelTwo,calculateDruid,DRUID_DEFAULT_FORMS,druidBestiaryBeasts,druidShapeAdvice,type DruidState,type GuidedDruidInput} from '../../../../packages/rules-engine/src/druid';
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
 const beasts=useMemo(()=>druidBestiaryBeasts(),[]);
 const [previewBeastId,setPreviewBeastId]=useState<string>(DRUID_DEFAULT_FORMS[0]);
 const [error,setError]=useState('');
 const chosenBeast=beasts.find(beast=>beast.id===previewBeastId);
 const beastAdvice=chosenBeast?druidShapeAdvice(2,chosenBeast):[];
 const attackBonus=useMemo(()=>calculateDruid(input).spellAttackBonus,[input]);
 const preview=useMemo(()=>{
  try{return {result:advanceDruidToLevelTwo(input,state,{knownForms,preparedIds,level2HitDieRoll:roll}),error:''};}
  catch(e){return {result:null,error:e instanceof Error?e.message:'Elecciones de nivel 2 incompletas'};}
 },[input,state,knownForms,preparedIds,roll]);
 function confirm(){if(!preview.result)return;try{onConfirm(preview.result.input,preview.result.state);}catch(e){setError(e instanceof Error?e.message:'No se pudo confirmar la subida');}}
 return <LevelUpDialogFrame eyebrow="DRUIDA · PROGRESIÓN" title="Subir a nivel 2" subtitle="Forma salvaje y Compañero salvaje; las decisiones siguen en tus manos." stage={stage} onClose={onClose}
 footer={<><button type="button" onClick={onClose}>Cancelar</button><div className="level-wizard-actions-right">{stage>0&&<button type="button" onClick={()=>setStage(stage===2?1:0)}>Volver</button>}{stage<2?<button type="button" onClick={()=>setStage(stage===0?1:2)} disabled={stage===1&&!preview.result}>Siguiente</button>:<button type="button" onClick={confirm} disabled={!preview.result}>Confirmar subida de nivel</button>}</div></>}>
 {stage===0&&<section className="level-wizard-section"><h3>¿Qué obtienes?</h3><ul className="level-wizard-milestones"><li><strong>Forma salvaje</strong><p>Dos usos. Recuperas uno tras descanso corto y todos tras descanso largo. Cuatro formas conocidas, VD máximo 1/4 y sin vuelo.</p></li><li><strong>Compañero salvaje</strong><p>Puedes gastar una ranura o una carga de Forma salvaje para convocar un familiar feérico sin componentes materiales.</p></li><li><strong>Magia y PG</strong><p>Tres ranuras de nivel 1, cinco conjuros preparados y 1d8 (o promedio 5) más Constitución en PG.</p></li></ul></section>}
 {stage===1&&<section className="level-wizard-section"><h3>Elecciones de nivel 2</h3>
  <LevelUpHitPointsPicker characterClass="druid" value={roll} onChange={setRoll}/>
  <SharedSpellChoicePicker title="Cinco conjuros preparados de nivel 1" spells={DRUID_SPELL_RULES.filter(spell=>spell.level===1&&spell.id!=='speak_with_animals')} selectedIds={preparedIds} required={5} onToggle={(id,selected)=>setPreparedIds(previous=>selected?[...previous,id]:previous.filter(current=>current!==id))} characterLevel={2} spellAttackBonus={attackBonus} explanation="Mantienes tus cuatro conjuros anteriores y puedes elegir uno más o revisar la selección completa. Abre cada ficha para conocer sus reglas; Hablar con los animales permanece preparado automáticamente."/>
  <fieldset className="level-wizard-fieldset"><legend>Cuatro formas conocidas · {knownForms.length}/4</legend><p className="muted-note">Se eligen a partir del mismo Bestiario usado en Forma salvaje. Seleccionar una forma permite consultar su ficha completa. Las restricciones SRD muestran avisos, sin impedirte explorar otras opciones.</p>
   <div className="druid-level-shapes"><div className="druid-level-shape-list">{beasts.map(beast=><div key={beast.id} className={`druid-level-shape-row${knownForms.includes(beast.id)?' is-selected':''}`}><label><input type="checkbox" checked={knownForms.includes(beast.id)} onChange={event=>{setKnownForms(previous=>event.target.checked?[...previous,beast.id]:previous.filter(id=>id!==beast.id));setPreviewBeastId(beast.id);}}/><span>{beast.name} · VD {beast.sheet.challengeRating}</span></label><button type="button" className="equipment-secondary-button" onClick={()=>setPreviewBeastId(beast.id)} aria-label={`Ver ficha de ${beast.name}`}>Ver ficha</button></div>)}</div>
    <div className="druid-level-shape-preview">{chosenBeast&&<><p className="muted-note">Ficha seleccionada: <strong>{chosenBeast.name}</strong> {knownForms.includes(chosenBeast.id)?'★ Conocida':'☆ No conocida'}</p>{beastAdvice.length>0&&<div className="play-warning" role="note"><strong>Reglas de nivel 2:</strong><ul>{beastAdvice.map(reason=><li key={reason}>{reason}</li>)}</ul><p>El jugador y su director de juego pueden acordar excepciones.</p></div>}<CreatureStatBlock key={chosenBeast.id} sheet={chosenBeast.sheet} readOnly/></>}</div>
   </div>
  </fieldset>
  {preview.error?<p className="level-wizard-error">{preview.error}</p>:<p className="level-wizard-ok">Elecciones válidas. Puedes revisar antes de confirmar.</p>}
 </section>}
 {stage===2&&<section className="level-wizard-section"><h3>Resumen de la subida</h3><p>PG actuales: {state.hitPointsCurrent} → {preview.result?.state.hitPointsCurrent??'—'}. Ranuras: 2 → 3. Cargas de Forma salvaje: 0 → 2.</p><p>Formas: {knownForms.map(id=>druidBestiaryBeasts().find(b=>b.id===id)?.name??id).join(', ')}.</p><p>La ficha se actualiza al confirmar. Después podrás acceder a Forma salvaje desde su pestaña independiente.</p>{error&&<p className="level-wizard-error" role="alert">{error}</p>}</section>}
 </LevelUpDialogFrame>;
}
