'use client';

import {useState} from 'react';
import {LAND_DAMAGE_RESISTANCE,type DruidLand} from '../../../../packages/rules-engine/src/druid-circle-land';
import type {DruidState,DruidSanctuaryAction} from '../../../../packages/rules-engine/src/druid';

type Props=Readonly<{land:DruidLand;state:DruidState;onAction:(action:DruidSanctuaryAction)=>void}>;
/** Una zona gestionada manualmente. El mismo estado se comparte entre Principal y Hechizos. */
export default function DruidSanctuaryPanel({land,state,onAction}:Props){
 const [error,setError]=useState('');
 const zone=state.sanctuary;
 function run(action:DruidSanctuaryAction){try{onAction(action);setError('');}catch(e){setError(e instanceof Error?e.message:'No se pudo actualizar el Santuario');}}
 return <section className="overview-panel panel" aria-label="Santuario de la naturaleza">
  <div className="overview-panel-heading"><h3>Santuario de la naturaleza</h3><span>Nivel 14</span></div>
  <p className="muted-note">Acción mágica: gasta una carga de Forma salvaje para crear un cubo de 15 pies en el suelo, a un máximo de 120 pies. Dura 1 minuto o hasta que quedes incapacitado o mueras.</p>
  <div className="level-wizard-choice-info"><strong>Cobertura media</strong><p>+2 a CA y salvaciones de Destreza para ti y tus aliados dentro del cubo. Tus aliados reciben además resistencia a {LAND_DAMAGE_RESISTANCE[land].toLocaleLowerCase('es')}; no reciben inmunidad a Envenenado.</p></div>
  <p className="muted-note">Cargas disponibles: <strong>{state.wildShape.remaining}</strong>. No requiere concentración.</p>
  <button type="button" className="overview-roll-button" onClick={()=>run('activate')} disabled={state.wildShape.remaining<1}>{zone?'Recrear santuario (gasta 1 carga)':'Crear santuario (gasta 1 carga)'}</button>
  {zone?<div className="druid-wild-resource-actions">
    <div className="druid-wild-action-group"><span role="status">Activo · {zone.roundsRemaining} de 10 asaltos restantes</span><button type="button" onClick={()=>run('advanceRound')}>Avanzar un asalto</button><button type="button" onClick={()=>run('end')}>Finalizar santuario</button></div>
    <div className="druid-wild-action-group"><span>Mi posición (confirmación manual)</span><label><input type="checkbox" checked={zone.inside} onChange={event=>run(event.target.checked?'enter':'leave')}/> Dentro del cubo</label><p className="muted-note">{zone.inside?'Cobertura media aplicada a tus valores en Principal.':'Sin bonificación de cobertura del Santuario en Principal.'}</p></div>
   </div>:<p className="muted-note" role="status">No hay santuario activo.</p>}
  <p className="muted-note">Como acción adicional puedes desplazar el cubo hasta 60 pies, manteniéndolo en el suelo a 120 pies o menos de ti. Confirma la posición, el paso de asaltos y el fin por incapacitación o muerte; la aplicación no mueve fichas ni decide quién está dentro. Recrear sustituye la zona registrada.</p>
  {error&&<p className="level-wizard-error" role="alert">{error}</p>}
 </section>;
}
