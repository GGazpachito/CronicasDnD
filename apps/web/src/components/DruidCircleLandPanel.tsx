'use client';

import {useState} from 'react';
import {rollDie} from '../../../../packages/rules-engine/src/dice';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import {CIRCLE_LAND_SPELLS,DRUID_LANDS,circleLandSpellIds,type DruidLand} from '../../../../packages/rules-engine/src/druid-circle-land';
import {sharedSpellRule} from '../../../../packages/rules-engine/src/shared-spell-catalog';
import WizardSpellDetails from './WizardSpellDetails';

type Props=Readonly<{land:DruidLand;onLandChange:(land:DruidLand)=>void;remaining:number;onSpendWildShape:()=>void;
 spellAttackBonus:number;characterLevel:number;mode:D20Mode}>;

/** Rasgos de nivel 3. La acción explícita gasta Forma salvaje, pero no aplica
 * daño/curación a ningún objetivo ni decide quién supera la salvación. */
export default function DruidCircleLandPanel({land,onLandChange,remaining,onSpendWildShape,spellAttackBonus,characterLevel,mode}:Props){
 const [lastAid,setLastAid]=useState<{damage:readonly number[];healing:readonly number[]}|null>(null);
 const [error,setError]=useState('');
 function useAid(){try{onSpendWildShape();setLastAid({damage:[rollDie(6),rollDie(6)],healing:[rollDie(6),rollDie(6)]});setError('');}
  catch(e){setError(e instanceof Error?e.message:'No se pudo gastar Forma salvaje');}}
 return <section className="druid-circle-panel" aria-label="Círculo de la Tierra">
  <div className="shared-spells-origin"><h3>Círculo de la Tierra · nivel {characterLevel>=5?'5':'3'}</h3><p className="muted-note">Tras cada descanso largo puedes escoger un terreno. {characterLevel>=5?'Ahora tienes cuatro conjuros del terreno siempre preparados, incluido uno de nivel 3.':'Sus tres conjuros iniciales están siempre preparados.'} Ninguno ocupa tus {characterLevel>=5?'nueve':characterLevel===4?'siete':'seis'} elecciones ordinarias de Druida.</p>
   <label className="field"><span>Terreno vinculado</span><select value={land} onChange={event=>onLandChange(event.target.value as DruidLand)}>{DRUID_LANDS.map(id=><option key={id} value={id}>{CIRCLE_LAND_SPELLS[id].label}</option>)}</select></label>
   <p className="level-wizard-choice-info"><strong>{CIRCLE_LAND_SPELLS[land].label}</strong> {CIRCLE_LAND_SPELLS[land].description}</p>
   <p className="muted-note">Cambiar el terreno en la hoja es una elección manual: el SRD indica hacerlo al terminar un descanso largo. Este selector no ejecuta un descanso por su cuenta.</p>
   <div className="druid-circle-spells">{circleLandSpellIds(land,characterLevel).map(id=>{const spell=sharedSpellRule(id);return spell&&<article className="wizard-spell-entry" key={id}><h4>{spell.name} <small>· {spell.level===0?'Truco':`Nivel ${spell.level}`}</small></h4><WizardSpellDetails spell={spell} characterLevel={characterLevel} spellAttackBonus={spellAttackBonus} mode={mode}/></article>;})}</div>
  </div>
  <div className="shared-spells-origin"><h3>Auxilio de la Tierra</h3><p className="muted-note">Acción mágica: gasta una carga de Forma salvaje para crear una esfera de 10 pies de radio a un máximo de 60 pies. Criaturas elegidas hacen salvación de Constitución contra tu CD de conjuros: 2d6 necrótico si fallan, la mitad si superan. Una criatura de la zona recupera 2d6 PG.</p>
   <p className="level-wizard-choice-info"><strong>Forma salvaje disponible: {remaining}</strong> · No afecta a objetivos hasta que lo resuelvas con el director de juego.</p>
   <button type="button" className="overview-roll-button" onClick={useAid} disabled={remaining===0}>Gastar 1 carga y tirar daño + curación</button>
   {lastAid&&<div className="druid-circle-aid-results" role="status"><div><span>Daño necrótico · 2d6</span><strong>{lastAid.damage.join(' + ')} = {lastAid.damage.reduce((a,b)=>a+b,0)}</strong><small>La salvación reduce el daño a la mitad.</small></div><div><span>Curación · 2d6</span><strong>{lastAid.healing.join(' + ')} = {lastAid.healing.reduce((a,b)=>a+b,0)}</strong><small>Elige una criatura en la zona.</small></div></div>}
   {error&&<p className="level-wizard-error" role="alert">{error}</p>}
  </div>
 </section>;
}
