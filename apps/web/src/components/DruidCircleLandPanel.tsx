'use client';

import {useState} from 'react';
import {rollDie} from '../../../../packages/rules-engine/src/dice';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import {CIRCLE_LAND_SPELLS,DRUID_LANDS,circleLandSpellIds,druidLandsAidDice,druidNaturesWard,type DruidLand} from '../../../../packages/rules-engine/src/druid-circle-land';
import {sharedSpellRule} from '../../../../packages/rules-engine/src/shared-spell-catalog';
import {druidSlotLevel,druidResourceSlotLevel,type DruidState} from '../../../../packages/rules-engine/src/druid';
import WizardSpellDetails,{type SpellRollAdjustments} from './WizardSpellDetails';

type Props=Readonly<{land:DruidLand;onLandChange:(land:DruidLand)=>void;remaining:number;onSpendWildShape:()=>void;
 spellAttackBonus:number;characterLevel:number;mode:D20Mode;state:DruidState;
 spellAdjustments?:Readonly<Record<string,SpellRollAdjustments>>;
 onNaturalFreeCast:(spellId:string)=>void;onNaturalRecoverSlots:(indices:readonly number[])=>void}>;

/** Rasgos de nivel 3. La acción explícita gasta Forma salvaje, pero no aplica
 * daño/curación a ningún objetivo ni decide quién supera la salvación. */
export default function DruidCircleLandPanel({land,onLandChange,remaining,onSpendWildShape,spellAttackBonus,characterLevel,mode,state,onNaturalFreeCast,onNaturalRecoverSlots,spellAdjustments}:Props){
 const aidDice=druidLandsAidDice(characterLevel);
 const ward=druidNaturesWard(characterLevel,land);
 const [lastAid,setLastAid]=useState<{damage:readonly number[];healing:readonly number[]}|null>(null);
 const [error,setError]=useState('');
 const [freeSpellId,setFreeSpellId]=useState('');
 const [selectedSlotIndices,setSelectedSlotIndices]=useState<number[]>([]);
 const [naturalMessage,setNaturalMessage]=useState('');
 const circleSpells=circleLandSpellIds(land,characterLevel).filter(id=>(sharedSpellRule(id)?.level??0)>=1);
 const freeChoice=circleSpells.includes(freeSpellId)?freeSpellId:circleSpells[0]??'';
 const spentSlots=[...state.spellSlotsSpent.flatMap((spent,index)=>spent&&druidSlotLevel(characterLevel,index)<6?[index]:[]),...(characterLevel===20&&state.archdruidSlot?.spent&&state.archdruidSlot.level<6?[state.spellSlotsSpent.length]:[])];
 const selectedSlots=selectedSlotIndices.filter(index=>spentSlots.includes(index));
 const slotLevel=(index:number)=>druidResourceSlotLevel(characterLevel,state,index);
 const recoveryLimit=Math.ceil(characterLevel/2);
 const slotName=(index:number)=>index===state.spellSlotsSpent.length?`Nivel ${slotLevel(index)} · adicional de Archidruida`:`Nivel ${slotLevel(index)} · ranura ${state.spellSlotsSpent.slice(0,index+1).filter((_,i)=>slotLevel(i)===slotLevel(index)).length}`;
 const selectedTotal=selectedSlots.reduce((total,index)=>total+slotLevel(index),0);
 function useAid(){try{onSpendWildShape();setLastAid({damage:Array.from({length:aidDice},()=>rollDie(6)),healing:Array.from({length:aidDice},()=>rollDie(6))});setError('');}
  catch(e){setError(e instanceof Error?e.message:'No se pudo gastar Forma salvaje');}}
 function markFreeCast(){try{onNaturalFreeCast(freeChoice);setNaturalMessage(`Has registrado un lanzamiento gratuito de ${sharedSpellRule(freeChoice)?.name??freeChoice}.`);}catch(e){setNaturalMessage(e instanceof Error?e.message:'No se pudo registrar el lanzamiento');}}
 function recoverSlots(){try{onNaturalRecoverSlots(selectedSlots);setSelectedSlotIndices([]);setNaturalMessage(`Has recuperado ${selectedSlots.length} ${selectedSlots.length===1?'ranura':'ranuras'} después del descanso corto.`);}catch(e){setNaturalMessage(e instanceof Error?e.message:'No se pudieron recuperar las ranuras');}}
 return <section className="druid-circle-panel" aria-label="Círculo de la Tierra">
  <div className="shared-spells-origin"><h3>Círculo de la Tierra · nivel {characterLevel>=14?'14':characterLevel>=10?'10':characterLevel>=9?'9':characterLevel>=7?'7':characterLevel>=5?'5':'3'}</h3><p className="muted-note">Tras cada descanso largo puedes escoger un terreno. {characterLevel>=9?'Ahora tienes seis conjuros del terreno siempre preparados, incluido uno de nivel 5.':characterLevel>=7?'Ahora tienes cinco conjuros del terreno siempre preparados, incluido uno de nivel 4.':characterLevel>=5?'Ahora tienes cuatro conjuros del terreno siempre preparados, incluido uno de nivel 3.':'Sus tres conjuros iniciales están siempre preparados.'} Ninguno ocupa tus {characterLevel>=18?'veinte':characterLevel>=17?'diecinueve':characterLevel>=15?'dieciocho':characterLevel>=13?'diecisiete':characterLevel>=11?'dieciséis':characterLevel>=10?'quince':characterLevel>=9?'catorce':characterLevel===8?'doce':characterLevel===7?'once':characterLevel>=6?'diez':characterLevel===5?'nueve':characterLevel===4?'siete':'seis'} elecciones ordinarias de Druida.</p>
   <label className="field"><span>Terreno vinculado</span><select value={land} onChange={event=>onLandChange(event.target.value as DruidLand)}>{DRUID_LANDS.map(id=><option key={id} value={id}>{CIRCLE_LAND_SPELLS[id].label}</option>)}</select></label>
   <p className="level-wizard-choice-info"><strong>{CIRCLE_LAND_SPELLS[land].label}</strong> {CIRCLE_LAND_SPELLS[land].description}</p>
   {characterLevel>=10&&<p className="level-wizard-choice-info"><strong>Protección de la naturaleza</strong> Resistencia a {ward.damageResistances.join(", ")} e inmunidad a {ward.conditionImmunities.join(", ")}.</p>}
   <p className="muted-note">Cambiar el terreno en la hoja es una elección manual: el SRD indica hacerlo al terminar un descanso largo. Este selector no ejecuta un descanso por su cuenta.</p>
   <div className="druid-circle-spells">{circleLandSpellIds(land,characterLevel).map(id=>{const spell=sharedSpellRule(id);return spell&&<article className="wizard-spell-entry" key={id}><h4>{spell.name} <small>· {spell.level===0?'Truco':`Nivel ${spell.level}`}</small></h4><WizardSpellDetails spell={spell} characterLevel={characterLevel} spellAttackBonus={spellAttackBonus} mode={mode} adjustments={spellAdjustments?.[id]}/></article>;})}</div>
  </div>
  <div className="shared-spells-origin"><h3>Auxilio de la Tierra</h3><p className="muted-note">Acción mágica: gasta una carga de Forma salvaje para crear una esfera de 10 pies de radio a un máximo de 60 pies. Criaturas elegidas hacen salvación de Constitución contra tu CD de conjuros: {aidDice}d6 necrótico si fallan, la mitad si superan. Una criatura de la zona recupera {aidDice}d6 PG.</p>
   <p className="level-wizard-choice-info"><strong>Forma salvaje disponible: {remaining}</strong> · No afecta a objetivos hasta que lo resuelvas con el director de juego.</p>
   <button type="button" className="overview-roll-button" onClick={useAid} disabled={remaining===0}>Gastar 1 carga y tirar daño + curación</button>
   {lastAid&&lastAid.damage.length===aidDice&&<div className="druid-circle-aid-results" role="status"><div><span>Daño necrótico · {lastAid.damage.length}d6</span><strong>{lastAid.damage.join(' + ')} = {lastAid.damage.reduce((a,b)=>a+b,0)}</strong><small>La salvación reduce el daño a la mitad.</small></div><div><span>Curación · {lastAid.healing.length}d6</span><strong>{lastAid.healing.join(' + ')} = {lastAid.healing.reduce((a,b)=>a+b,0)}</strong><small>Elige una criatura en la zona.</small></div></div>}
   {error&&<p className="level-wizard-error" role="alert">{error}</p>}
  </div>
  {characterLevel>=6&&<section className="shared-spells-origin druid-natural-recovery" aria-label="Recuperación natural"><h3>Recuperación natural · nivel 6</h3><p className="muted-note">Dos beneficios independientes, cada uno una vez por descanso largo. Las opciones se ejecutan solamente cuando confirmas; resolver el lanzamiento y cuándo descansas sigue siendo decisión tuya.</p>
   <div className="druid-natural-recovery-options"><div className="druid-natural-recovery-choice"><h4>Un conjuro gratuito del terreno</h4><p className="muted-note">Lanza un conjuro de nivel 1 o superior que tengas siempre preparado por el Círculo de la Tierra sin gastar ranura.</p><label className="field"><span>Conjuro que lanzarás</span><select value={freeChoice} onChange={event=>setFreeSpellId(event.target.value)} disabled={Boolean(state.naturalRecoveryFreeCastUsed)}>{circleSpells.map(id=><option key={id} value={id}>{sharedSpellRule(id)?.name??id} · nivel {sharedSpellRule(id)?.level}</option>)}</select></label><button type="button" className="overview-roll-button" onClick={markFreeCast} disabled={Boolean(state.naturalRecoveryFreeCastUsed)||!freeChoice}>Registrar lanzamiento sin ranura</button><span className="druid-natural-recovery-status">{state.naturalRecoveryFreeCastUsed?'Usado; vuelve tras descanso largo':'Disponible'}</span></div>
    <div className="druid-natural-recovery-choice"><h4>Recuperar ranuras tras descanso corto</h4><p className="muted-note">Elige ranuras gastadas cuya suma de niveles no supere {recoveryLimit} (la mitad de tu nivel, redondeada hacia arriba). No se pueden recuperar ranuras de nivel 6 o superior. Este beneficio se usa una sola vez por descanso largo.</p><div className="druid-natural-recovery-slots" role="group" aria-label="Ranuras gastadas que recuperarás">{spentSlots.length?spentSlots.map(index=><label key={index}><input type="checkbox" checked={selectedSlots.includes(index)} disabled={Boolean(state.naturalRecoverySlotsUsed)} onChange={event=>setSelectedSlotIndices(previous=>event.target.checked?[...previous,index]:previous.filter(value=>value!==index))}/>{slotName(index)}</label>):<p className="muted-note">No tienes ranuras gastadas.</p>}</div><p className="muted-note">Niveles elegidos: <strong>{selectedTotal}/{recoveryLimit}</strong>{selectedTotal>recoveryLimit?' · supera el máximo permitido':''}</p><button type="button" className="overview-roll-button" onClick={recoverSlots} disabled={Boolean(state.naturalRecoverySlotsUsed)||selectedSlots.length===0||selectedTotal>recoveryLimit}>Confirmar recuperación de ranuras</button><span className="druid-natural-recovery-status">{state.naturalRecoverySlotsUsed?'Usado; vuelve tras descanso largo':'Disponible tras un descanso corto'}</span></div>
   </div>{naturalMessage&&<p role="status" className="druid-wild-message">{naturalMessage}</p>}
  </section>}
 </section>;
}
