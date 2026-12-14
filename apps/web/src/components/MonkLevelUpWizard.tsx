'use client';
import {useState} from 'react';
import {advanceMonkToLevelTwo,advanceMonkToLevelThree,advanceMonkToLevelFour,advanceMonkToLevelFive,advanceMonkToLevelSix,calculateMonk,type GuidedMonkInput,type MonkState} from '../../../../packages/rules-engine/src/monk';
import {MONK_SUBCLASS} from '../../../../packages/rules-engine/src/monk-progression';
import {ABILITIES,type Ability,type AbilityScores} from '../../../../packages/rules-engine/src/abilities';
import {ALTERNATIVE_FEATS} from '../../../../packages/rules-engine/src/feats';
import type {FighterAbilityImprovement} from '../../../../packages/rules-engine/src/progression';
import LevelUpDialogFrame from './LevelUpDialogFrame';
import LevelUpHitPointsPicker from './LevelUpHitPointsPicker';
import FeatChoicePicker from './FeatChoicePicker';

type Props=Readonly<{input:GuidedMonkInput;state:MonkState;onClose:()=>void;onConfirm:(input:GuidedMonkInput,state:MonkState)=>void}>;
const ABILITY_NAMES:Record<Ability,string>={strength:'Fuerza',dexterity:'Destreza',constitution:'Constitución',intelligence:'Inteligencia',wisdom:'Sabiduría',charisma:'Carisma'};
function defaultImprovement(scores:AbilityScores):FighterAbilityImprovement{
 const preferred:readonly Ability[]=['dexterity','wisdom','constitution','strength','intelligence','charisma'];
 const first=preferred.find(a=>scores[a]<=18);
 if(first)return {mode:'plus_two',first};
 const available=preferred.filter(a=>scores[a]<20);
 if(available.length>=2)return {mode:'two_ones',first:available[0],second:available[1]};
 return {mode:'feat',feat:'skilled',first:'dexterity',details:{skilledProficiencies:['skill:arcana','skill:investigation','skill:medicine']}};
}
export default function MonkLevelUpWizard({input,state,onClose,onConfirm}:Props){
 const [stage,setStage]=useState<0|1|2>(0);
 const [hitDie,setHitDie]=useState(5);
 const [error,setError]=useState('');
 const before=calculateMonk(input),target=input.level+1;
 const [subclass,setSubclass]=useState<typeof MONK_SUBCLASS.id>(MONK_SUBCLASS.id);
 const [improvement,setImprovement]=useState<FighterAbilityImprovement>(()=>defaultImprovement(before.abilityScores));
 let preview:ReturnType<typeof advanceMonkToLevelTwo>|null=null;
 let previewError='';
 try{preview=input.level===5?advanceMonkToLevelSix(input,state,hitDie):input.level===4?advanceMonkToLevelFive(input,state,hitDie):input.level===3?advanceMonkToLevelFour(input,state,improvement,hitDie):input.level===2?advanceMonkToLevelThree(input,state,hitDie,subclass):advanceMonkToLevelTwo(input,state,hitDie);}catch(e){previewError=e instanceof Error?e.message:'No se pudo calcular la subida';}
 const after=preview?calculateMonk(preview.input):null;
 function confirm(){if(!preview)return;try{onConfirm(preview.input,preview.state);}catch(e){setError(e instanceof Error?e.message:'No se pudo confirmar');}}
 return <LevelUpDialogFrame eyebrow="PROGRESIÓN · MONJE" title={`Subir al nivel ${target}`} subtitle={target===6?'Golpes potenciados y Plenitud corporal':target===5?'Ataque adicional y Golpe aturdidor':target===4?'Mejora de característica o dote y Caída lenta':target===3?'Guerrero de la Mano Abierta y Desviar ataques':'Concentración, movimiento sin armadura y Metabolismo extraordinario'} stage={stage} onClose={onClose} footer={<><button type="button" className="level-wizard-cancel" onClick={onClose}>Cancelar</button><div className="level-wizard-actions-right">{stage>0&&<button type="button" onClick={()=>setStage(stage===2?1:0)}>Atrás</button>}{stage<2?<button type="button" disabled={stage===1&&!preview} onClick={()=>setStage(stage===0?1:2)}>Continuar</button>:<button type="button" disabled={!preview} onClick={confirm}>Confirmar subida al nivel {target}</button>}</div></>}>
  {stage===0&&target===2&&<section className="level-wizard-section"><h3>Nuevos rasgos</h3><ul className="level-wizard-milestones"><li><strong>Concentración del Monje</strong><p>2 puntos. Ráfaga de golpes, Defensa paciente y Paso del viento.</p></li><li><strong>Movimiento sin armadura</strong><p>+10 pies sin armadura ni escudo.</p></li><li><strong>Metabolismo extraordinario</strong><p>Al tirar iniciativa, recupera todos los puntos y PG iguales a 2 + 1d6. Una vez por descanso largo.</p></li></ul></section>}
  {stage===0&&target===3&&<section className="level-wizard-section"><h3>Nuevos rasgos</h3><ul className="level-wizard-milestones"><li><strong>Desviar ataques</strong><p>Reacción: 1d10 + DES + nivel. Si anulas el daño, puedes redirigirlo por 1 punto.</p></li><li><strong>Guerrero de la Mano Abierta</strong><p>Técnica de la Mano Abierta en los impactos de Ráfaga de golpes.</p></li><li><strong>Concentración</strong><p>3 puntos máximos.</p></li></ul></section>}
  {stage===0&&target===4&&<section className="level-wizard-section"><h3>Nuevos rasgos</h3><ul className="level-wizard-milestones"><li><strong>Mejora de característica o dote</strong><p>+2 a una característica, +1 a dos distintas u otra dote del catálogo SRD.</p></li><li><strong>Caída lenta</strong><p>Reacción: reduce hasta 20 puntos de daño de caída.</p></li><li><strong>Concentración</strong><p>4 puntos máximos.</p></li></ul></section>}
  {stage===0&&target===5&&<section className="level-wizard-section"><h3>Nuevos rasgos</h3><ul className="level-wizard-milestones"><li><strong>Ataque adicional</strong><p>Dos ataques por acción de Ataque.</p></li><li><strong>Golpe aturdidor</strong><p>1 punto al impactar; salvación de Constitución.</p></li><li><strong>Progresión</strong><p>Artes marciales d8, competencia +3 y 5 puntos de concentración.</p></li></ul></section>}
  {stage===0&&target===6&&<section className="level-wizard-section"><h3>Nuevos rasgos</h3><ul className="level-wizard-milestones"><li><strong>Golpes potenciados</strong><p>Daño de fuerza o habitual en golpes sin armas.</p></li><li><strong>Plenitud corporal</strong><p>Acción adicional: 1d8 + SAB PG, mínimo 1. Usos iguales a SAB (mínimo uno) por descanso largo.</p></li><li><strong>Progresión</strong><p>6 puntos de concentración y +15 pies sin armadura ni escudo.</p></li></ul></section>}
  {stage===1&&<><LevelUpHitPointsPicker characterClass="monk" value={hitDie} onChange={setHitDie}/>{target===3&&<fieldset className="level-wizard-fieldset"><legend>Subclase</legend><label className="field"><span>Tradición del Monje (SRD 5.2.1)</span><select value={subclass} onChange={e=>setSubclass(e.target.value as typeof MONK_SUBCLASS.id)}><option value={MONK_SUBCLASS.id}>{MONK_SUBCLASS.name}</option></select></label></fieldset>}{target===4&&<fieldset className="level-wizard-fieldset"><legend>Mejora de característica o dote</legend><FeatChoicePicker classId="monk" value={improvement} onChange={setImprovement} scores={before.abilityScores}/></fieldset>}</>}
  {stage===2&&after&&preview&&<section className="level-wizard-section"><h3>Resumen de cambios</h3><ul className="level-wizard-milestones"><li>PG máximos: {before.maximumHitPoints} → {after.maximumHitPoints}</li><li>PG actuales: {state.hitPointsCurrent} → {preview.state.hitPointsCurrent}</li><li>Dados de golpe: {before.hitDice.total}d8 → {after.hitDice.total}d8</li><li>Velocidad: {before.speedFeet} → {after.speedFeet} pies</li><li>Concentración: {preview.state.focusRemaining}/{after.focusMaximum} · CD {after.focusSaveDC}</li><li>Artes marciales: 1d{after.martialArtsDie} · competencia +{after.proficiencyBonus}</li>{target>=5&&<li>Ataques por acción de Ataque: {after.attacksPerAction}</li>}{target===6&&<li>Plenitud corporal: {after.wholenessOfBodyMaximum} usos</li>}{target===3&&<li>Subclase: {MONK_SUBCLASS.name}</li>}{target===4&&<><li>Elección: {improvement.mode==='feat'?ALTERNATIVE_FEATS[improvement.feat!]:'Mejora de característica'}</li>{ABILITIES.filter(a=>before.abilityScores[a]!==after.abilityScores[a]).map(a=><li key={a}>{ABILITY_NAMES[a]}: {before.abilityScores[a]} → {after.abilityScores[a]}</li>)}<li>CA: {before.armorClass} → {after.armorClass}</li><li>Caída lenta: {after.slowFallReduction} puntos</li></>}</ul></section>}
  {(previewError||error)&&<p role="alert" className="level-wizard-error">{previewError||error}</p>}
 </LevelUpDialogFrame>;
}
