'use client';
import {useState} from 'react';
import type {AbilityScores} from '../../../../packages/rules-engine/src/abilities';
import {EPIC_BOONS,type EpicBoonChoice} from '../../../../packages/rules-engine/src/epic-boons';
import {WIZARD_EPIC_BOON_DESCRIPTIONS,wizardSpellRecallResult} from '../../../../packages/rules-engine/src/wizard-epic-boons';
import {rollSpellDice} from '../../../../packages/rules-engine/src/spell-dice';

type Props=Readonly<{boon:EpicBoonChoice;scores:AbilityScores;dimLight:boolean;onDimLight:(value:boolean)=>void}>;
/** Solo tiradas voluntarias; ni consume ranuras ni adjudica el impacto o el turno. */
export default function DruidEpicBoonPanel({boon,scores,dimLight,onDimLight}:Props){
 const [slotLevel,setSlotLevel]=useState(1);
 const [message,setMessage]=useState('');
 function rollRecall(){try{const result=wizardSpellRecallResult(slotLevel,rollSpellDice('1d4').total);setMessage(`d4: ${result.die}. ${result.keepsSlot?'Conservas la ranura.':'Gastas la ranura si lanzas el conjuro.'} Marca el recurso manualmente.`);}catch(e){setMessage(e instanceof Error?e.message:'No se pudo tirar el dado.');}}
 function rollFate(){try{const result=rollSpellDice('2d4');setMessage(`2d4: ${result.dice.join(' + ')} = ${result.total}. Decide si sumar o restar al resultado de la prueba.`);}catch(e){setMessage(e instanceof Error?e.message:'No se pudo tirar el dado.');}}
 return <section className="overview-panel panel"><h3>{EPIC_BOONS[boon.id]}</h3><p>{WIZARD_EPIC_BOON_DESCRIPTIONS[boon.id]}</p>
 {boon.id==='spell_recall'&&<><label className="field"><span>Nivel de ranura utilizada</span><select value={slotLevel} onChange={e=>{setSlotLevel(Number(e.target.value));setMessage('');}}>{[1,2,3,4].map(level=><option key={level} value={level}>{level}</option>)}</select></label><button type="button" className="overview-roll-button" onClick={rollRecall}>Tirar 1d4</button></>}
 {boon.id==='fate'&&<><button type="button" className="overview-roll-button" onClick={rollFate}>Tirar 2d4</button><p className="muted-note">Controla el uso y su recarga al tirar iniciativa o descansar.</p></>}
 {boon.id==='irresistible_offense'&&<p><strong>Daño adicional opcional con 20 natural: {scores[boon.ability]}</strong>. No se añade automáticamente a un impacto no confirmado.</p>}
 {boon.id==='night_spirit'&&<label className="field"><span><input type="checkbox" checked={dimLight} onChange={e=>onDimLight(e.target.checked)}/> Estoy en penumbra u oscuridad</span><small>La hoja muestra las resistencias correspondientes mientras esté marcado. La invisibilidad se resuelve en mesa.</small></label>}
 {message&&<p role="status">{message}</p>}
 </section>;
}
