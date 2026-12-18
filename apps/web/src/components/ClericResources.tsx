'use client';
import {useState} from 'react';
import ClericDivineIntervention from './ClericDivineIntervention';
import {clericAvailableSpellIds,clericDomainSpellIds} from '../../../../packages/rules-engine/src/cleric-spells';
import {sharedSpellRule} from '../../../../packages/rules-engine/src/shared-spell-catalog';
import {calculateCleric,type GuidedClericInput,type ClericState,type ClericChannelEffect,type activateClericChannel} from '../../../../packages/rules-engine/src/cleric';
import {WeaponRollCards,type WeaponRollCard} from './WeaponRollCards';
import CompactSpellPicker from './CompactSpellPicker';
import SharedRestButtons from './SharedRestButtons';
export function clericChannelRollCards(result:ReturnType<typeof activateClericChannel>):readonly WeaponRollCard[]{
 if(!result.dice.length)return [];
 const heal=result.effect==='heal',sear=result.effect==='turn_undead';
 return [{label:sear?'Abrasar muertos vivientes':heal?(result.maximized?'Chispa divina · Curación máxima':'Chispa divina · Curación'):'Chispa divina · Daño',kind:'damage',dice:result.dice,bonus:result.bonus,total:result.total,formula:`${result.dice.length}d8${sear?'':' + SAB'}`,note:sear?`Radiante · solo a quienes fallen SAB CD ${result.saveDC}. No termina la expulsión.`:heal?(result.maximized?'Curación suprema · dados máximos, sin tirada. PG para otra criatura.':'PG de curación para otra criatura.'):`Radiante o necrótico · CON CD ${result.saveDC} · mitad si supera: ${result.halfDamage}.`}];
}
export default function ClericResources({input,state,onShortRest,onLongRest,onChannel,onCorrect,onInterventionCorrect}:{input:GuidedClericInput;state:ClericState;onShortRest:()=>void;onLongRest:(preparedIds:readonly string[])=>boolean;onChannel?:(effect:ClericChannelEffect,sear?:boolean)=>ReturnType<typeof activateClericChannel>|null;onCorrect?:(delta:-1|1)=>void;onInterventionCorrect?:(delta:-1|1)=>void}){
 const [draft,setDraft]=useState<readonly string[]|null>(null),[sear,setSear]=useState(false),[result,setResult]=useState<ReturnType<typeof activateClericChannel>|null>(null);
 const sheet=calculateCleric(input),disabled=state.hitPointsCurrent===0||state.exhaustion===6,channelDisabled=disabled||!state.channelDivinityRemaining;
 function activate(effect:ClericChannelEffect){const resolved=onChannel?.(effect,effect==='turn_undead'&&!!sheet.searUndeadDice&&sear);if(resolved)setResult(resolved);}
 return <>{sheet.channelDivinityMaximum>0&&<div className="overview-panel-note"><div className="spell-diamond-line"><div className="spell-diamond-label"><strong>Canalizar divinidad</strong><span>{state.channelDivinityRemaining}/{sheet.channelDivinityMaximum} usos</span></div><div className="spell-diamonds" role="group" aria-label="Marcar usos de Canalizar divinidad">{Array.from({length:sheet.channelDivinityMaximum},(_,i)=>{const available=i<(state.channelDivinityRemaining??0);return <button key={i} type="button" className={`spell-diamond${available?' is-available':''}`} aria-pressed={available} aria-label={`Uso ${i+1}: ${available?'disponible, pulsar para gastar':'gastado, pulsar para recuperar'}`} onClick={()=>onCorrect?.(available?-1:1)}><span aria-hidden="true"/></button>;})}</div></div>
 <p className="overview-panel-note">Chispa divina · {sheet.divineSparkDice}d8 + SAB. Otra criatura visible a 30 pies. Daño: salvación CON CD {sheet.spellSaveDC}, mitad si supera.{sheet.supremeHealing?` Curación máxima: ${Math.max(0,sheet.divineSparkDice*8+sheet.abilityModifiers.wisdom)} PG.`:null}</p><div className="overview-quick-actions"><button type="button" disabled={channelDisabled} onClick={()=>activate('heal')}>Curar</button><button type="button" disabled={channelDisabled} onClick={()=>activate('damage')}>Daño</button></div>
 <p className="overview-panel-note">Expulsar muertos vivientes · salvación SAB CD {sheet.spellSaveDC}.</p>
 {sheet.searUndeadDice>0&&<label className="overview-panel-note"><input type="checkbox" checked={sear} onChange={event=>setSear(event.target.checked)} disabled={channelDisabled}/> Añadir Abrasar muertos vivientes · {sheet.searUndeadDice}d8</label>}
 <div className="overview-quick-actions"><button type="button" disabled={channelDisabled} onClick={()=>activate('turn_undead')}>Expulsar muertos vivientes</button></div>
 {result&&<>{result.effect==='turn_undead'&&<p role="status" className="overview-action-message">Expulsar muertos vivientes · CD SAB {result.saveDC}. Aplica las condiciones en mesa.</p>}<WeaponRollCards rolls={clericChannelRollCards(result)}/></>}</div>}
 {sheet.divineInterventionMaximum>0&&<ClericDivineIntervention available={state.divineInterventionRemaining??0} onCorrect={onInterventionCorrect}/>}
 <p className="overview-panel-note">Descanso largo: recupera PG y espacios, y reduce Agotamiento.{sheet.channelDivinityMaximum?' Canalizar divinidad: uno en corto, todos en largo.':''} Dados de golpe manuales.</p>
 <details className="overview-panel-note"><summary>Preparar conjuros para el descanso largo</summary><p>Puedes sustituir todos los preparados ordinarios. Los trucos y los conjuros de origen y dominio se conservan.</p><CompactSpellPicker rules={clericAvailableSpellIds(input.level).flatMap(id=>{const rule=sharedSpellRule(id);return rule?[rule]:[];})} selected={draft??input.preparedIds} reference={sheet.preparedMaximum} lockedIds={clericDomainSpellIds(input.level)} onChange={setDraft}/><button type="button" className="overview-roll-button" onClick={()=>setDraft(null)}>Conservar preparados actuales</button></details>
 <SharedRestButtons disabled={disabled} onShortRest={()=>{onShortRest();setResult(null);}} onLongRest={()=>{if(onLongRest(draft??input.preparedIds)){setDraft(null);setResult(null);}}}/></>;
}
