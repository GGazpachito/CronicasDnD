'use client';
import {useState} from 'react';
import {ABILITIES} from '../../../../packages/rules-engine/src/abilities';
import {calculateRogue,rogueTraits,type GuidedRogueInput,type RogueState} from '../../../../packages/rules-engine/src/rogue';
import {advanceRogue} from '../../../../packages/rules-engine/src/rogue-level-two-three';
import type {FighterAbilityImprovement} from '../../../../packages/rules-engine/src/progression';
import FeatChoicePicker from './FeatChoicePicker';
import LevelUpDialogFrame from './LevelUpDialogFrame';
import LevelUpHitPointsPicker from './LevelUpHitPointsPicker';
const ABILITY_NAMES={strength:'Fuerza',dexterity:'Destreza',constitution:'Constitución',intelligence:'Inteligencia',wisdom:'Sabiduría',charisma:'Carisma'} as const;
export default function RogueLevelUpWizard({input,state,onClose,onConfirm}:{input:GuidedRogueInput;state:RogueState;onClose:()=>void;onConfirm:(input:GuidedRogueInput,state:RogueState)=>void}){
 const target=input.level+1,three=target===3,four=target===4,five=target===5;
 const [stage,setStage]=useState<0|1|2>(0),[hitDieRoll,setHitDieRoll]=useState(5);
 const [improvement,setImprovement]=useState<FighterAbilityImprovement>({mode:'plus_two',first:'dexterity'});
 let preview:ReturnType<typeof advanceRogue>|null=null,error='';
 try{preview=advanceRogue(input,state,{hitDieRoll,...(four?{improvement}:{})});}catch(e){error=e instanceof Error?e.message:'Elección inválida';}
 const before=calculateRogue(input),after=preview?calculateRogue(preview.input):null;
 const newTraits=preview&&after?rogueTraits(preview.input,after).traits.filter(t=>t.level===target):[];
 const subtitle=five?'Golpe astuto y Esquiva asombrosa':four?'Mejora de característica o dote':three?'Ladrón y Puntería firme':'Acción astuta';
 return <LevelUpDialogFrame eyebrow="PROGRESIÓN · PÍCARO" title={`Subir al nivel ${target}`} subtitle={subtitle} stage={stage} onClose={onClose} footer={<><button type="button" className="level-wizard-cancel" onClick={onClose}>Cancelar</button><div className="level-wizard-actions-right">{stage>0&&<button type="button" onClick={()=>setStage(stage===2?1:0)}>Atrás</button>}{stage<2?<button type="button" disabled={stage===1&&!preview} onClick={()=>setStage(stage===0?1:2)}>Continuar</button>:<button type="button" disabled={!preview} onClick={()=>{if(preview)onConfirm(preview.input,preview.state);}}>Confirmar subida al nivel {target}</button>}</div></>}>
 {stage===0&&<section className="level-wizard-section"><h3>Nuevos rasgos</h3><ul className="level-wizard-milestones">{five?<><li><strong>Golpe astuto</strong><p className="level-wizard-detail">Sacrifica 1d6 de Ataque furtivo para aplicar Veneno, Derribo o Retirada.</p></li><li><strong>Esquiva asombrosa</strong><p className="level-wizard-detail">Reacción para reducir a la mitad el daño de un ataque de un atacante visible.</p></li><li>Competencia +3 y Ataque furtivo 3d6.</li></>:four?<li><strong>Mejora de característica o dote</strong><p className="level-wizard-detail">Aumenta tus características o selecciona otra dote del SRD para la que cumplas los requisitos.</p></li>:three?<><li>Ataque furtivo: 2d6.</li><li>Puntería firme: ventaja en el siguiente ataque del turno a cambio de no moverte.</li><li>Ladrón: Manos rápidas y Trabajo en las alturas.</li></>:<li>Acción astuta: Correr, Destrabarse o Esconderse como acción adicional.</li>}</ul></section>}
 {stage===1&&<section className="level-wizard-section"><LevelUpHitPointsPicker characterClass="rogue" value={hitDieRoll} onChange={setHitDieRoll}/>{four&&<fieldset className="level-wizard-fieldset"><legend>Mejora de característica o dote · nivel 4</legend><FeatChoicePicker classId="rogue" scores={before.abilityScores} value={improvement} onChange={setImprovement}/></fieldset>}{three&&<p className="level-wizard-note">Subclase del SRD: Ladrón. No requiere elecciones adicionales.</p>}</section>}
 {stage===2&&after&&preview&&<section className="level-wizard-section"><h3>Resumen de la subida</h3><div className="level-wizard-stats">{[
  {label:'Nivel',old:before.level,next:after.level},
  {label:'PG máximos',old:before.maximumHitPoints,next:after.maximumHitPoints},
  {label:'PG actuales',old:state.hitPointsCurrent,next:preview.state.hitPointsCurrent},
  {label:'Competencia',old:`+${before.proficiencyBonus}`,next:`+${after.proficiencyBonus}`},
  {label:'CA',old:before.armorClass,next:after.armorClass},
  {label:'Ataque furtivo',old:`${before.sneakAttackDice}d6`,next:`${after.sneakAttackDice}d6`},
  {label:'Dados de golpe',old:`${before.hitDice.total}d8`,next:`${after.hitDice.total}d8`},
  ...(three?[{label:'Escalada',old:'Sin velocidad propia',next:`${after.climbSpeedFeet} pies`}]:[]),
 ].map(item=><div className="level-wizard-stat" key={item.label}><span>{item.label}</span><strong><span className="level-wizard-old-value">{item.old}</span> <span aria-hidden="true">→</span> {item.next}</strong></div>)}</div>
 {ABILITIES.some(a=>before.abilityScores[a]!==after.abilityScores[a])&&<div className="level-wizard-summary-group"><h4>Características modificadas</h4><ul className="level-wizard-small-list">{ABILITIES.filter(a=>before.abilityScores[a]!==after.abilityScores[a]).map(a=><li key={a}>{ABILITY_NAMES[a]}: {before.abilityScores[a]} → <strong>{after.abilityScores[a]}</strong></li>)}</ul></div>}
 {newTraits.length>0&&<div className="level-wizard-summary-group"><h4>Rasgos y dotes desbloqueados</h4><ul className="level-wizard-milestones">{newTraits.map(t=><li key={t.id}><strong>{t.title}</strong><p className="level-wizard-detail">{t.summary}</p></li>)}</ul></div>}
 {five&&<p className="level-wizard-choice-info"><strong>Golpe astuto · CD {after.cunningStrikeDC}</strong> Con un efecto seleccionado, Ataque furtivo causa 2d6 antes de un posible crítico.</p>}
 <p className="muted-note">Los cambios se aplican al confirmar. Guarda después el personaje para conservarlos.</p></section>}{error&&<p role="alert" className="level-wizard-error">{error}</p>}
 </LevelUpDialogFrame>;
}
