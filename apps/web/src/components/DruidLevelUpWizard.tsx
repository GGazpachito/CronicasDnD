'use client';

import {useMemo,useState} from 'react';
import LevelUpDialogFrame from './LevelUpDialogFrame';
import LevelUpHitPointsPicker from './LevelUpHitPointsPicker';
import SharedSpellChoicePicker from './SharedSpellChoicePicker';
import CreatureStatBlock from './CreatureStatBlock';
import WizardSpellDetails from './WizardSpellDetails';
import FeatChoicePicker from './FeatChoicePicker';
import {advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,advanceDruidToLevelSix,calculateDruid,DRUID_DEFAULT_FORMS,druidBestiaryBeasts,druidShapeAdvice,type DruidState,type GuidedDruidInput} from '../../../../packages/rules-engine/src/druid';
import {CIRCLE_LAND_SPELLS,DRUID_LANDS,circleLandSpellIds,type DruidLand} from '../../../../packages/rules-engine/src/druid-circle-land';
import {DRUID_SPELL_RULES,sharedSpellRule} from '../../../../packages/rules-engine/src/shared-spell-catalog';
import type {FighterAbilityImprovement} from '../../../../packages/rules-engine/src/progression';
import {challengeRatingValue} from '../../../../packages/rules-engine/src/bestiary';
import {ALTERNATIVE_FEATS} from '../../../../packages/rules-engine/src/feats';

type Props=Readonly<{input:GuidedDruidInput;state:DruidState;onClose:()=>void;onConfirm:(input:GuidedDruidInput,state:DruidState)=>void}>;
/** Progresión local validada y reversible, usando el marco común de subida. */
export default function DruidLevelUpWizard({input,state,onClose,onConfirm}:Props){
 const next=input.level===1?2:input.level===2?3:input.level===3?4:input.level===4?5:6;
 const [stage,setStage]=useState<0|1|2>(0);
 const [knownForms,setKnownForms]=useState<string[]>(()=>{
  const previous=[...(input.knownForms??DRUID_DEFAULT_FORMS)];
  if(next!==4)return previous;
  const extra=druidBestiaryBeasts().filter(beast=>!previous.includes(beast.id)&&challengeRatingValue(beast.sheet.challengeRating)<=0.5&&!/vuelo/i.test(beast.sheet.speed)).slice(0,2).map(beast=>beast.id);
  return [...previous,...extra];
 });
 const [preparedIds,setPreparedIds]=useState<string[]>(()=>{
  const extra=DRUID_SPELL_RULES.filter(rule=>rule.level===(next>=5?3:next>=3?2:1)&&rule.id!=='speak_with_animals'&&!input.preparedIds.includes(rule.id)).slice(0,next===5?2:1);
  return [...input.preparedIds,...extra.map(rule=>rule.id)];
 });
 const [cantripIds,setCantripIds]=useState<string[]>(()=>[...input.cantripIds,...(next===4?DRUID_SPELL_RULES.filter(rule=>rule.level===0&&!input.cantripIds.includes(rule.id)).slice(0,1).map(rule=>rule.id):[])]);
 const [land,setLand]=useState<DruidLand>(input.circleLand??'arid');
 const [improvement,setImprovement]=useState<FighterAbilityImprovement>({mode:'plus_two',first:'wisdom'});
 const [roll,setRoll]=useState(5);
 const beasts=useMemo(()=>druidBestiaryBeasts(),[]);
 const [previewBeastId,setPreviewBeastId]=useState<string>(DRUID_DEFAULT_FORMS[0]);
 const [error,setError]=useState('');
 const chosenBeast=beasts.find(beast=>beast.id===previewBeastId);
 const beastAdvice=chosenBeast?druidShapeAdvice(next,chosenBeast):[];
 const before=useMemo(()=>calculateDruid(input),[input]);
 const preview=useMemo(()=>{
  try{
   const result=input.level===1
    ?advanceDruidToLevelTwo(input,state,{knownForms,preparedIds,level2HitDieRoll:roll})
    :input.level===2?advanceDruidToLevelThree(input,state,{circleLand:land,preparedIds,cantripIds,level3HitDieRoll:roll})
    :input.level===3?advanceDruidToLevelFour(input,state,{improvement,knownForms,preparedIds,cantripIds,level4HitDieRoll:roll})
    :input.level===4?advanceDruidToLevelFive(input,state,{preparedIds,cantripIds,level5HitDieRoll:roll})
    :advanceDruidToLevelSix(input,state,{preparedIds,cantripIds,level6HitDieRoll:roll});
   return {result,error:''};
  }catch(e){return {result:null,error:e instanceof Error?e.message:'Elecciones de nivel incompletas'};}
 },[input,state,knownForms,preparedIds,cantripIds,roll,land,improvement]);
 const after=preview.result?calculateDruid(preview.result.input):null;
 function confirm(){if(!preview.result)return;try{onConfirm(preview.result.input,preview.result.state);}catch(e){setError(e instanceof Error?e.message:'No se pudo confirmar la subida');}}
 return <LevelUpDialogFrame eyebrow="DRUIDA · PROGRESIÓN" title={`Subir a nivel ${next}`} subtitle={next===2?'Forma salvaje y Compañero salvaje; las decisiones siguen en tus manos.':next===3?'Círculo de la Tierra, nuevos conjuros y ranuras de nivel 2.':next===4?'Dote o mejora, truco adicional, siete preparados y seis formas salvajes.':next===5?'Resurgimiento salvaje, conjuros de nivel 3 y nueve preparados ordinarios.':'Recuperación natural, tres usos de Forma salvaje y diez conjuros preparados.'} stage={stage} onClose={onClose}
 footer={<><button type="button" className="level-wizard-cancel" onClick={onClose}>Cancelar</button><div className="level-wizard-actions-right">{stage>0&&<button type="button" className="level-wizard-back" onClick={()=>setStage(stage===2?1:0)}>Volver</button>}{stage<2?<button type="button" onClick={()=>setStage(stage===0?1:2)} disabled={stage===1&&!preview.result}>Siguiente</button>:<button type="button" onClick={confirm} disabled={!preview.result}>Confirmar subida de nivel</button>}</div></>}>
 {stage===0&&<section className="level-wizard-section"><h3>¿Qué obtienes?</h3><ul className="level-wizard-milestones">
  {next===2?<><li><strong>Forma salvaje</strong><p>Dos usos. Recuperas uno tras descanso corto y todos tras descanso largo. Cuatro formas conocidas, VD máximo 1/4 y sin vuelo.</p></li><li><strong>Compañero salvaje</strong><p>Puedes gastar una ranura o una carga de Forma salvaje para convocar un familiar feérico sin componentes materiales.</p></li><li><strong>Magia y PG</strong><p>Tres ranuras de nivel 1, cinco conjuros ordinarios preparados y 1d8 (o promedio 5) más Constitución en PG.</p></li></>:next===3?<><li><strong>Círculo de la Tierra</strong><p>Elige uno de los terrenos Árido, Polar, Templado o Tropical. Sus tres conjuros iniciales están siempre preparados; puedes elegir otro terreno tras un descanso largo.</p></li><li><strong>Auxilio de la Tierra</strong><p>Gasta una carga de Forma salvaje como acción mágica para causar 2d6 necrótico y curar 2d6 PG, según objetivos y salvaciones elegidos.</p></li><li><strong>Magia y PG</strong><p>Cuatro ranuras de nivel 1 y dos de nivel 2; seis preparados ordinarios y 1d8 (o promedio 5) más Constitución en PG. El terreno no ocupa estas seis elecciones.</p></li></>:next===4?<><li><strong>Mejora de característica o dote</strong><p>Elige la mejora general (+2 o +1/+1) o una alternativa disponible del catálogo común. Los bonificadores pasivos se recalculan.</p></li><li><strong>Forma salvaje ampliada</strong><p>Seis formas conocidas, VD máximo 1/2 y todavía sin vuelo. Los dos usos diarios permanecen iguales.</p></li><li><strong>Magia y PG</strong><p>Un truco nuevo, siete preparados ordinarios, cuatro ranuras de nivel 1 y tres de nivel 2; 1d8 (o promedio 5) más Constitución en PG.</p></li></>:next===5?<><li><strong>Resurgimiento salvaje</strong><p>Sin cargas de Forma salvaje, puedes gastar una ranura para recuperar una carga (una vez en cada turno). Una vez por descanso largo puedes gastar una carga para recuperar una ranura de nivel 1.</p></li><li><strong>Círculo de la Tierra</strong><p>Tu terreno añade un cuarto conjuro siempre preparado de nivel 3, sin ocupar tus preparaciones normales.</p></li><li><strong>Magia y PG</strong><p>Nueve conjuros preparados, cuatro ranuras de nivel 1, tres de nivel 2 y dos de nivel 3; 1d8 (o promedio 5) más Constitución en PG. Conservas tus seis formas conocidas de VD 1/2.</p></li></>:<><li><strong>Recuperación natural</strong><p>Una vez por descanso largo lanzas un conjuro de nivel 1 o superior del terreno sin gastar ranura; después de un descanso corto también puedes recuperar ranuras gastadas cuyo nivel total no exceda tres, una vez por descanso largo.</p></li><li><strong>Forma salvaje</strong><p>Pasa a tres cargas, recuperando una tras descanso corto y todas tras descanso largo. Sigues con seis formas conocidas, máximo VD 1/2 y sin vuelo.</p></li><li><strong>Magia y PG</strong><p>Diez preparados ordinarios, ranuras 4+3+3, un d8 (o promedio 5) más Constitución en PG y competencia +3.</p></li></>}
 </ul></section>}
 {stage===1&&<section className="level-wizard-section"><h3>Elecciones de nivel {next}</h3>
  <LevelUpHitPointsPicker characterClass="druid" value={roll} onChange={setRoll}/>
  {next===4&&<fieldset className="level-wizard-fieldset"><legend>Dote del nivel 4</legend><FeatChoicePicker value={improvement} onChange={setImprovement} scores={before.abilityScores} classId="druid"/><p className="level-wizard-explanation">Las mejoras en Constitución recalculan también los PG de niveles anteriores. Las dotes con efecto activo se gestionan manualmente.</p></fieldset>}
  <SharedSpellChoicePicker title={`${next===2?'Cinco':next===3?'Seis':next===4?'Siete':next===5?'Nueve':'Diez'} conjuros preparados (niveles 1${next>=3?', 2':''}${next>=5?' y 3':''})`} spells={DRUID_SPELL_RULES.filter(spell=>spell.level>=1&&spell.level<=(next>=5?3:next>=3?2:1)&&spell.id!=='speak_with_animals')} selectedIds={preparedIds} required={next===2?5:next===3?6:next===4?7:next===5?9:10} onToggle={(id,selected)=>setPreparedIds(previous=>selected?[...previous,id]:previous.filter(current=>current!==id))} characterLevel={next} spellAttackBonus={after?.spellAttackBonus??before.spellAttackBonus} explanation={next===2?'Mantienes tus cuatro conjuros y puedes añadir uno o revisar todos. Hablar con los animales permanece preparado automáticamente.':`Puedes elegir cualquier combinación de niveles 1 a ${next>=5?3:2}. ${next===5?'Añade dos a tus siete':`Añade uno a tus ${next===3?'cinco':next===4?'seis':'nueve'}`} preparados o revisa la selección. Los conjuros del terreno no consumen estos espacios.`}/>
  {(next===2||next===4)?<fieldset className="level-wizard-fieldset"><legend>{next===2?'Cuatro':'Seis'} formas conocidas · {knownForms.length}/{next===2?4:6}</legend><p className="muted-note">Se eligen a partir del mismo Bestiario usado en Forma salvaje. {next===4?'El límite recomendado sube a VD 1/2, pero el vuelo sigue sin permitirse. ':' '}Las restricciones SRD muestran avisos sin impedirte explorar otras opciones.</p>
   <div className="druid-level-shapes"><div className="druid-level-shape-list">{beasts.map(beast=><div key={beast.id} className={`druid-level-shape-row${knownForms.includes(beast.id)?' is-selected':''}`}><label><input type="checkbox" checked={knownForms.includes(beast.id)} onChange={event=>{setKnownForms(previous=>event.target.checked?[...previous,beast.id]:previous.filter(id=>id!==beast.id));setPreviewBeastId(beast.id);}}/><span>{beast.name} · VD {beast.sheet.challengeRating}</span></label><button type="button" className="equipment-secondary-button" onClick={()=>setPreviewBeastId(beast.id)} aria-label={`Ver ficha de ${beast.name}`}>Ver ficha</button></div>)}</div>
    <div className="druid-level-shape-preview">{chosenBeast&&<><p className="muted-note">Ficha seleccionada: <strong>{chosenBeast.name}</strong> {knownForms.includes(chosenBeast.id)?'★ Conocida':'☆ No conocida'}</p>{beastAdvice.length>0&&<div className="play-warning" role="note"><strong>Reglas de nivel {next}:</strong><ul>{beastAdvice.map(reason=><li key={reason}>{reason}</li>)}</ul><p>El jugador y su director de juego pueden acordar excepciones.</p></div>}<CreatureStatBlock key={chosenBeast.id} sheet={chosenBeast.sheet} readOnly/></>}</div>
   </div>
  </fieldset>:next===3?<><fieldset className="level-wizard-fieldset"><legend>Círculo de la Tierra · tipo de terreno</legend><p className="muted-note">Al terminar un descanso largo podrás cambiar el terreno desde la pestaña Hechizos. Cada terreno concede estas tres fichas del catálogo maestro sin coste de preparación.</p>
   <div className="druid-land-choices">{DRUID_LANDS.map(id=><label key={id} className={land===id?'is-selected':''}><input type="radio" name="druid-land" checked={land===id} onChange={()=>setLand(id)}/><span><strong>{CIRCLE_LAND_SPELLS[id].label}</strong><small>{CIRCLE_LAND_SPELLS[id].description}</small></span></label>)}</div>
   <div className="druid-circle-spells">{CIRCLE_LAND_SPELLS[land].level3.map(id=>{const spell=sharedSpellRule(id);return spell&&<article key={id} className="wizard-spell-entry"><h4>{spell.name} <small>· {spell.level===0?'Truco':`Nivel ${spell.level}`}</small></h4><WizardSpellDetails spell={spell} characterLevel={next} spellAttackBonus={before.spellAttackBonus} mode="normal" readOnly/></article>;})}</div>
  </fieldset></>:<div className="level-wizard-choice-info"><strong>Formas salvajes y terreno</strong>Conservas tus seis formas conocidas de VD 1/2 y los cuatro conjuros siempre preparados del terreno {CIRCLE_LAND_SPELLS[land].label}. {next===6?'Ahora puedes usar Recuperación natural y dispones de tres cargas de Forma salvaje.':`El terreno recibe además ${sharedSpellRule(CIRCLE_LAND_SPELLS[land].later[5][0])?.name}.`}</div>}
  {next===4&&(input.knownForms??[]).filter(id=>!knownForms.includes(id)).length>1&&<p className="level-wizard-note" role="note">Has sustituido más de una forma conocida de nivel 3. El SRD contempla reemplazar una forma tras un descanso largo; comprueba el cambio con tu director. Puedes seguir revisando la selección.</p>}
  {next>=3&&<><SharedSpellChoicePicker title={next===4?'Truco adicional y revisión':'Revisión de trucos'} spells={DRUID_SPELL_RULES.filter(spell=>spell.level===0)} selectedIds={cantripIds} required={(input.primalOrder==='magician'?3:2)+(next>=4?1:0)} onToggle={(id,selected)=>setCantripIds(previous=>selected?[...previous,id]:previous.filter(current=>current!==id))} characterLevel={next} spellAttackBonus={after?.spellAttackBonus??before.spellAttackBonus} explanation={next===4?'Aprendes un truco nuevo; además puedes sustituir uno de los anteriores. El SRD recomienda no sustituir más de uno por nivel.':'El SRD permite sustituir un truco al ganar un nivel de Druida. La ficha muestra las reglas; el número total debe conservarse.'}/>
   {input.cantripIds.filter(id=>!cantripIds.includes(id)).length>1&&<p className="level-wizard-note" role="note">Según el SRD, al subir este nivel puedes sustituir un solo truco. Has sustituido más de uno; consulta con tu director si deseas permitir esa excepción.</p>}</>}
  {preview.error?<p className="level-wizard-error" role="status">{preview.error}</p>:<p className="level-wizard-ok">Elecciones válidas. Puedes revisar antes de confirmar.</p>}
 </section>}
 {stage===2&&<section className="level-wizard-section"><h3>Revisión final del personaje</h3>
  {preview.result&&after?<><div className="level-wizard-stats">{[
   {label:'Nivel',old:before.level,next:after.level},
   {label:'PG máximos',old:before.maximumHitPoints,next:after.maximumHitPoints},
   {label:'PG actuales',old:state.hitPointsCurrent,next:preview.result.state.hitPointsCurrent},
   {label:'Competencia',old:before.proficiencyBonus,next:after.proficiencyBonus},
   {label:'Sabiduría',old:before.abilityScores.wisdom,next:after.abilityScores.wisdom},
   {label:'Constitución',old:before.abilityScores.constitution,next:after.abilityScores.constitution},
   {label:'Iniciativa',old:before.initiative,next:after.initiative},
   {label:'CD de conjuros',old:before.spellSaveDC,next:after.spellSaveDC},
   {label:'Ranuras nivel 1',old:before.level===1?2:before.level===2?3:4,next:after.level===1?2:after.level===2?3:4},
   {label:'Ranuras nivel 2',old:before.level>=4?3:before.level===3?2:0,next:after.level>=4?3:after.level===3?2:0},
   {label:'Ranuras nivel 3',old:before.level>=6?3:before.level>=5?2:0,next:after.level>=6?3:after.level>=5?2:0},
   {label:'Cargas Forma salvaje',old:before.wildShapeMaximum,next:after.wildShapeMaximum},
   {label:'Trucos conocidos',old:input.cantripIds.length,next:preview.result.input.cantripIds.length},
   {label:'Preparados de clase',old:input.preparedIds.length,next:preview.result.input.preparedIds.length},
   {label:'Formas conocidas',old:input.knownForms?.length??0,next:preview.result.input.knownForms?.length??0},
  ].map(item=><div key={item.label} className="level-wizard-stat"><span>{item.label}</span><strong>{item.old} <span aria-hidden="true">→</span> {item.next}</strong></div>)}</div>
   <div><h4>Capacidades desbloqueadas</h4><ul className="level-wizard-small-list">{(next===2?[{title:'Forma salvaje',text:'Dos cargas disponibles, cuatro formas conocidas y acceso a la octava pestaña.'},{title:'Compañero salvaje',text:'Puedes convocar un familiar feérico con una carga o ranura.'}]:next===3?[{title:'Círculo de la Tierra',text:`Terreno ${CIRCLE_LAND_SPELLS[land].label}: tres conjuros siempre preparados, además de tus seis elecciones ordinarias.`},{title:'Auxilio de la Tierra',text:'Tirada manual de 2d6 de daño necrótico y 2d6 de curación al gastar un uso de Forma salvaje.'}]:next===4?[{title:'Mejora o dote de nivel 4',text:improvement.mode==='feat'?`Dote elegida: ${ALTERNATIVE_FEATS[improvement.feat!]}. Sus modificadores pasivos se aplican inmediatamente.`:`Mejora ${improvement.mode==='plus_two'?'+2':'+1/+1'} aplicada a las características y los PG derivados.`},{title:'Forma salvaje ampliada',text:'Seis formas conocidas, VD 1/2 máximo recomendado y sin vuelo.'},{title:'Magia ampliada',text:'Un truco más, siete preparados y tres ranuras de nivel 2.'}]:next===5?[{title:'Resurgimiento salvaje',text:'Recupera Forma salvaje gastando una ranura cuando estés sin cargas, o recupera una ranura de nivel 1 gastando una Forma salvaje una vez por descanso largo.'},{title:'Magia de nivel 3',text:'Nueve preparados ordinarios y dos ranuras de nivel 3.'},{title:'Círculo de la Tierra',text:`${sharedSpellRule(CIRCLE_LAND_SPELLS[land].later[5][0])?.name} siempre preparado, además de los tres conjuros anteriores del terreno.`}]:[{title:'Recuperación natural',text:'Dos beneficios independientes por descanso largo: un lanzamiento gratuito de conjuro preparado del terreno, y recuperación de hasta tres niveles de ranuras gastadas tras un descanso corto.'},{title:'Forma salvaje ampliada',text:'Tres cargas disponibles con límite VD 1/2, conservando seis formas.'},{title:'Magia ampliada',text:'Diez preparados ordinarios y tres ranuras de nivel 3.'}]).map(item=><li key={item.title}><strong>{item.title}</strong><p className="level-wizard-explanation">{item.text}</p></li>)}</ul></div>
   <div><h4>Conjuros preparados</h4><ul className="level-wizard-small-list">{preview.result.input.preparedIds.map(id=><li key={id}>{sharedSpellRule(id)?.name??id}</li>)}</ul></div>
   {next>=3&&<p className="level-wizard-choice-info"><strong>Trucos conocidos</strong>{preview.result.input.cantripIds.map(id=>sharedSpellRule(id)?.name??id).join(' · ')}</p>}
   {(next===2||next===4)&&<p className="level-wizard-choice-info"><strong>Formas que conocerás</strong>{knownForms.map(id=>beasts.find(beast=>beast.id===id)?.name??id).join(' · ')}</p>}
   {next===3&&<div><h4>Conjuros gratuitos del terreno {CIRCLE_LAND_SPELLS[land].label}</h4><ul className="level-wizard-small-list">{CIRCLE_LAND_SPELLS[land].level3.map(id=><li key={id}>{sharedSpellRule(id)?.name??id}</li>)}</ul></div>}
   {next>=5&&<div><h4>Conjuros gratuitos del terreno {CIRCLE_LAND_SPELLS[land].label}</h4><ul className="level-wizard-small-list">{circleLandSpellIds(land,next).map(id=><li key={id}>{sharedSpellRule(id)?.name??id}</li>)}</ul></div>}
   <p className="level-wizard-note">Tus heridas, inventario, compañeros, inspiración y usos de Forma salvaje se conservan. Los nuevos recursos se añaden sin gastar automáticamente. Guarda la ficha tras confirmar.</p>
  </>:<p className="level-wizard-error" role="alert">{preview.error}</p>}
  {error&&<p className="level-wizard-error" role="alert">{error}</p>}
 </section>}
 </LevelUpDialogFrame>;
}
