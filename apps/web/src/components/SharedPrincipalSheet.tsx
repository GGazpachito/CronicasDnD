"use client";

import { useState, type ReactNode } from "react";
import SharedExhaustionPanel,{type ExhaustionPanelProps} from "./SharedExhaustionPanel";
import { ABILITIES, type Ability, type AbilityScores } from "../../../../packages/rules-engine/src/abilities";
import { SKILLS, SKILL_ABILITIES, type Skill } from "../../../../packages/rules-engine/src/proficiencies";
import { rollD20, combineD20Sources, d20WithMinimumDie, type D20Mode, type D20Result, type D20Correction } from "../../../../packages/rules-engine/src/d20";

const ABILITY_NAMES: Record<Ability,string> = {strength:"Fuerza",dexterity:"Destreza",constitution:"Constitución",intelligence:"Inteligencia",wisdom:"Sabiduría",charisma:"Carisma"};
const SKILL_NAMES: Record<Skill,string> = {acrobatics:"Acrobacias",animal_handling:"Trato con animales",arcana:"Arcanos",athletics:"Atletismo",deception:"Engaño",history:"Historia",insight:"Perspicacia",intimidation:"Intimidación",investigation:"Investigación",medicine:"Medicina",nature:"Naturaleza",perception:"Percepción",performance:"Interpretación",persuasion:"Persuasión",religion:"Religión",sleight_of_hand:"Juego de manos",stealth:"Sigilo",survival:"Supervivencia"};
const signed=(n:number)=>n>=0?`+${n}`:String(n);
const modeLabel=(m:D20Mode)=>m==="advantage"?"Ventaja":m==="disadvantage"?"Desventaja":"Normal";
const normalSkills=Object.fromEntries(SKILLS.map(skill=>[skill,"normal"])) as Record<Skill,D20Mode>;
const normalSaves=Object.fromEntries(ABILITIES.map(a=>[a,"normal"])) as Record<Ability,D20Mode>;

type RecordOfRoll=ReadOnlyRoll;
type ReadOnlyRoll=Readonly<{label:string;signature:string;result:D20Result;rerolled?:boolean;minimum?:number;minimumApplied?:boolean;minimumDie?:number;correctedTotal?:number}>;

type Props={
  abilityScores:AbilityScores;
  abilityModifiers:Record<Ability,number>;
  proficiencyBonus:number;
  skillBonuses:Record<Skill,number>;
  savingThrowBonuses:Record<Ability,number>;
  trainedSkills:ReadonlySet<Skill>;
  expertiseSkills?:ReadonlySet<Skill>;
  trainedSaves:ReadonlySet<Ability>;
  skillModes?:Record<Skill,D20Mode>;
  abilityCheckModes?:Record<Ability,D20Mode>;
  skillAbilities?:Partial<Record<Skill,Ability>>;
  skillModeSources?:Partial<Record<Skill,readonly D20Mode[]>>;
  saveModeSources?:Partial<Record<Ability,readonly D20Mode[]>>;
  saveModes?:Record<Ability,D20Mode>;
  initiative:number;
  initiativeMode?:D20Mode;
  initiativeModeSources?:readonly D20Mode[];
  /** Evento opcional, solo tras una tirada de iniciativa satisfactoria. */
  onInitiativeRolled?:()=>void;
  initiativeOptions?:ReactNode;
  secondaryInitiativeOffset?:number;
  strengthTestMinimum?:number;
  /** Mínimo de dado exclusivo de pruebas de habilidades competentes. */
  trainedSkillMinimumDie?:number;
  /** Acción opcional de clase sobre la última salvación; no altera las otras tiradas. */
  savingThrowReroll?:Readonly<{label:string;available:boolean;onReroll:(previous:D20Result,dieIndex:number)=>D20Result}>;
  d20Correction?:D20Correction;
  rollEpoch?:number;
  armorClass:number;
  armorDescription:string;
  hpContent:ReactNode;
  hitDiceDescription:string;
  mode:D20Mode;
  onModeChange:(mode:D20Mode)=>void;
  attacksContent:ReactNode;
  resourcesContent:ReactNode;
  footerContent:ReactNode;
  exhaustion:ExhaustionPanelProps;
  /** Exclusivo de las clases lanzadoras que disponen de espacios. */
  spellSlotsContent?:ReactNode;
  warningContent?:ReactNode;
};

function RollOutput({record,signature,onMinimum,correction,onCorrect}:{record?:RecordOfRoll;signature:string;onMinimum?:()=>void;correction?:D20Correction;onCorrect?:()=>void}){
 if(!record||record.signature!==signature)return null;
 const {result}=record;
 const floor=record.minimumDie===undefined?undefined:d20WithMinimumDie(result,record.minimumDie);
 return <div className="overview-roll-result" role="status" aria-live="polite">
  <div className="overview-roll-result-heading"><strong>{record.label}{record.rerolled?" · Repetida":""}</strong><span>{modeLabel(result.mode)}</span></div>
  <div className="overview-roll-equation"><span className="overview-roll-dice">{result.dice.map((die,i)=><span key={i} className={`overview-die${die===result.chosen?" is-chosen":""}`}>{die}</span>)}</span><span className="overview-roll-formula">Dado {result.chosen} {signed(result.modifier)} = <strong>{result.total}</strong></span></div>
  {floor?.applied&&<p className="overview-panel-note"><strong>Talento fiable: {floor.effectiveDie} {signed(result.modifier)} = {floor.total}</strong> · Dado original: {result.chosen}.</p>}
  {record.minimum!==undefined&&result.total<record.minimum&&<div className="overview-quick-actions">{record.minimumApplied?<strong>Poder indomable: {record.minimum} (en lugar de {result.total})</strong>:<button type="button" className="overview-roll-button" onClick={onMinimum}>Usar Fuerza: {record.minimum}</button>}</div>}
  {record.correctedTotal!==undefined?<p className="overview-panel-note"><strong>{correction?.label??'Golpe de suerte'}: 20 {signed(result.modifier)} = {record.correctedTotal}</strong> · Dado original: {result.chosen}.</p>:correction?.available&&result.chosen<20&&<div className="overview-quick-actions"><button type="button" className="overview-roll-button" onClick={onCorrect}>{correction.label} (si fallaste)</button></div>}
  {(result.sheetMode!=="normal"||result.circumstanceMode!=="normal")&&<small>Hoja: {modeLabel(result.sheetMode)} · Circunstancia: {modeLabel(result.circumstanceMode)}</small>}
 </div>;
}

/** Estructura y estilos idénticos para cualquier clase. Solo el contenido específico cambia. */
export default function SharedPrincipalSheet(props:Props){
 const [rolls,setRolls]=useState<Partial<Record<"initiative"|"skills"|"saves"|"abilities",RecordOfRoll>>>({});
 const [rollError,setRollError]=useState("");
 const skillModes=props.skillModes??normalSkills;
 const saveModes=props.saveModes??normalSaves;
 const abilityCheckModes=props.abilityCheckModes??normalSaves;
 const initiativeMode=props.initiativeMode??"normal";
 const signature=JSON.stringify([props.abilityScores,props.skillBonuses,props.savingThrowBonuses,skillModes,saveModes,abilityCheckModes,props.skillAbilities,props.skillModeSources,props.saveModeSources,props.initiative,initiativeMode,props.initiativeModeSources,props.secondaryInitiativeOffset,props.armorClass,props.strengthTestMinimum,props.trainedSkillMinimumDie,props.rollEpoch,SKILLS.filter(s=>props.trainedSkills.has(s))]);
 function throwDie(area:"initiative"|"skills"|"saves"|"abilities",label:string,bonus:number,sheetMode:D20Mode,sources?:readonly D20Mode[],ability?:Ability,skill?:Skill){
  try{const result=sources?rollD20(bonus,combineD20Sources(...sources,props.mode),'normal'):rollD20(bonus,sheetMode,props.mode);setRolls(prev=>({...prev,[area]:{label,signature,result,minimumDie:area==="skills"&&skill&&props.trainedSkills.has(skill)?props.trainedSkillMinimumDie:undefined,minimum:area!=="initiative"&&ability==="strength"?props.strengthTestMinimum:undefined}}));setRollError("");if(area==="initiative")props.onInitiativeRolled?.();}
  catch(e){setRollError(e instanceof Error?e.message:"No se ha podido lanzar el dado");}
 }
 function applyMinimum(area:"skills"|"saves"|"abilities"){setRolls(prev=>{const record=prev[area];return record?{...prev,[area]:{...record,minimumApplied:true}}:prev;});}
 function correct(area:"skills"|"saves"|"abilities"){
  const record=rolls[area];if(!record||record.signature!==signature||record.correctedTotal!==undefined||!props.d20Correction?.available)return;
  try{const correctedTotal=props.d20Correction.apply(record.result.chosen,record.result.modifier);setRolls(prev=>({...prev,[area]:{...record,correctedTotal}}));setRollError("");}catch(e){setRollError(e instanceof Error?e.message:"No se pudo aplicar la corrección");}
 }
 const lastSave=rolls.saves?.signature===signature?rolls.saves:undefined;
 const reroll=props.savingThrowReroll;
 function repeatSave(dieIndex:number){
  if(!lastSave||!reroll?.available)return;
  try{const result=reroll.onReroll(lastSave.result,dieIndex);setRolls(prev=>({...prev,saves:{...lastSave,result,rerolled:true}}));setRollError("");}
  catch(e){setRollError(e instanceof Error?e.message:"No se ha podido repetir la salvación");}
 }
 return <div className="principal-overview" aria-label="Hoja principal del personaje">
  <section className="overview-dice-toolbar panel">
   <div><h3>Tiradas de d20</h3><p>Aplica los bonificadores y las circunstancias del personaje al lanzar iniciativa, características, habilidades, salvaciones y ataques.</p></div>
   <div className="overview-dice-mode" role="group" aria-label="Circunstancias de la tirada">
    <span>Circunstancia de las tiradas</span>
    <div className="overview-dice-mode-buttons">
     <button type="button" className={props.mode==="advantage"?"is-active":""} aria-pressed={props.mode==="advantage"} onClick={()=>props.onModeChange(props.mode==="advantage"?"normal":"advantage")}>Ventaja</button>
     <button type="button" className={props.mode==="disadvantage"?"is-active":""} aria-pressed={props.mode==="disadvantage"} onClick={()=>props.onModeChange(props.mode==="disadvantage"?"normal":"disadvantage")}>Desventaja</button>
    </div>
   </div>
   <p className="overview-dice-help">Los botones son excluyentes; pulsa el seleccionado para volver a una tirada normal. El director de juego decide el resultado de la acción.</p>
   {rollError&&<p className="overview-dice-error" role="alert">{rollError}</p>}
  </section>
  <div className="overview-vitals" aria-label="Valores principales">
   <section className="overview-vital overview-vital-hp"><span>PUNTOS DE GOLPE</span>{props.hpContent}<div className="overview-mini-info"><span>{props.hitDiceDescription}</span></div></section>
   <section className="overview-vital"><span>CLASE DE ARMADURA</span><strong>{props.armorClass}</strong><p>{props.armorDescription}</p></section>
   <section className="overview-vital overview-vital-initiative"><span>INICIATIVA</span><strong>{signed(props.initiative)}</strong><p>{modeLabel(initiativeMode)}</p>{props.initiativeOptions}<button type="button" className="overview-roll-button overview-roll-init" onClick={()=>throwDie("initiative","Iniciativa",props.initiative,initiativeMode,props.initiativeModeSources)}>Tirar d20</button><RollOutput record={rolls.initiative} signature={signature}/>{props.secondaryInitiativeOffset!==undefined&&<p className="overview-panel-note"><strong>Reflejos de ladrón</strong> · segundo turno en la primera ronda: {rolls.initiative?.signature===signature?rolls.initiative.result.total+props.secondaryInitiativeOffset:"iniciativa − 10"}.</p>}</section>
  </div>
  {props.warningContent}
  <section className="overview-abilities panel" aria-label="Características">
   <div className="overview-panel-heading"><h3>Características</h3><span>Competencia <b>{signed(props.proficiencyBonus)}</b></span></div>
   <div className="overview-ability-grid">{ABILITIES.map(a=><div className="overview-ability" key={a}><span>{ABILITY_NAMES[a]}</span><strong>{signed(props.abilityModifiers[a])}</strong><small>Puntuación {props.abilityScores[a]}</small>{abilityCheckModes[a]!=="normal"&&<small>{modeLabel(abilityCheckModes[a])}</small>}<button type="button" className="overview-roll-button" aria-label={`Tirar prueba de ${ABILITY_NAMES[a]}`} onClick={()=>throwDie("abilities",`Prueba de ${ABILITY_NAMES[a]}`,props.abilityModifiers[a],abilityCheckModes[a],undefined,a)}>Tirar</button></div>)}</div>
   <RollOutput record={rolls.abilities} signature={signature} onMinimum={()=>applyMinimum("abilities")} correction={props.d20Correction} onCorrect={()=>correct("abilities")}/>
  </section>
  <div className="overview-columns">
   <section className="overview-panel panel" aria-label="Habilidades">
    <div className="overview-panel-heading"><h3>Habilidades</h3><span>Bonificadores actuales</span></div>
    <div className="overview-records">{SKILLS.map(skill=><div className="overview-record" key={skill}><span><i className={props.trainedSkills.has(skill)?"overview-proficient":"overview-untrained"} aria-hidden="true"/>{SKILL_NAMES[skill]} {props.expertiseSkills?.has(skill)&&<small title="Competencia duplicada">· Pericia</small>} <small>({ABILITY_NAMES[props.skillAbilities?.[skill]??SKILL_ABILITIES[skill]].slice(0,3)})</small></span><span className="overview-roll-actions"><strong>{signed(props.skillBonuses[skill])}</strong>{skillModes[skill]!=="normal"&&<em>{modeLabel(skillModes[skill])}</em>}<button type="button" className="overview-roll-button" aria-label={`Tirar ${SKILL_NAMES[skill]}`} onClick={()=>throwDie("skills",`${SKILL_NAMES[skill]}${props.skillAbilities?.[skill]?` (${ABILITY_NAMES[props.skillAbilities[skill]!]})`:""}`,props.skillBonuses[skill],skillModes[skill],props.skillModeSources?.[skill],props.skillAbilities?.[skill]??SKILL_ABILITIES[skill],skill)}>Tirar</button></span></div>)}</div>
    <RollOutput record={rolls.skills} signature={signature} onMinimum={()=>applyMinimum("skills")} correction={props.d20Correction} onCorrect={()=>correct("skills")}/>
    <p className="overview-panel-note">Punto dorado: competencia. Los modificadores proceden del motor de reglas.</p>
   </section>
   <div className="overview-right-stack">
    <section className="overview-panel panel" aria-label="Tiradas de salvación"><div className="overview-panel-heading"><h3>Tiradas de salvación</h3><span>Bonificadores</span></div><div className="overview-records">{ABILITIES.map(a=><div className="overview-record" key={a}><span><i className={props.trainedSaves.has(a)?"overview-proficient":"overview-untrained"} aria-hidden="true"/>{ABILITY_NAMES[a]}</span><span className="overview-roll-actions"><strong>{signed(props.savingThrowBonuses[a])}</strong>{saveModes[a]!=="normal"&&<em>{modeLabel(saveModes[a])}</em>}<button type="button" className="overview-roll-button" aria-label={`Tirar salvación de ${ABILITY_NAMES[a]}`} onClick={()=>throwDie("saves",`Salvación de ${ABILITY_NAMES[a]}`,props.savingThrowBonuses[a],saveModes[a],props.saveModeSources?.[a],a)}>Tirar</button></span></div>)}</div><RollOutput record={rolls.saves} signature={signature} onMinimum={()=>applyMinimum("saves")} correction={props.d20Correction} onCorrect={()=>correct("saves")}/>{reroll&&lastSave&&<div className="overview-panel-note"><strong>{reroll.label}</strong><div className="overview-quick-actions">{lastSave.result.dice.length===1?<button type="button" className="overview-roll-button" disabled={!reroll.available} onClick={()=>repeatSave(0)}>Repetir salvación fallida</button>:lastSave.result.dice.map((die,index)=><button type="button" key={index} className="overview-roll-button" disabled={!reroll.available} onClick={()=>repeatSave(index)} aria-label={`Repetir dado ${index+1} de la salvación fallida, resultado ${die}`}>Repetir dado {index+1} ({die})</button>)}</div></div>}</section>
    {props.attacksContent}
    {props.resourcesContent}
    {props.spellSlotsContent}
   </div>
  </div>
  <div className="overview-foot-grid"><SharedExhaustionPanel {...props.exhaustion}/>{props.footerContent}</div>
 </div>;
}
