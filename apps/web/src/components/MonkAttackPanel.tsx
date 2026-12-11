'use client';
import {useState} from 'react';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import {monkAttackProfiles,type CalculatedMonk,type MonkAttackOptions} from '../../../../packages/rules-engine/src/monk';
import BasicWeaponAttacks from './BasicWeaponAttacks';
/** Opciones de uso dentro del módulo de armas compartido; no hay contador de acciones. */
export default function MonkAttackPanel({sheet,mode}:{sheet:CalculatedMonk;mode:D20Mode}){
 const [ability,setAbility]=useState<NonNullable<MonkAttackOptions['ability']>>('best');
 const [die,setDie]=useState<NonNullable<MonkAttackOptions['die']>>('best');
 const [arts,setArts]=useState<NonNullable<MonkAttackOptions['arts']>>('auto');
 const profiles=monkAttackProfiles(sheet,{ability,die,arts});
 return <BasicWeaponAttacks inventory={sheet.inventory} scores={sheet.abilityScores} proficiency={sheet.proficiencyBonus} mode={mode} characterLevel={sheet.level} attackProfiles={profiles} controls={<div className="overview-panel-note"><strong>Artes marciales · d{sheet.martialArtsDie}</strong><p>{sheet.martialArts?'Disponibles con el equipo actual.':'El equipo actual no cumple la condición del SRD.'} El golpe sin armas aparece siempre.</p><label className="field"><span>Aplicación</span><select value={arts} onChange={e=>setArts(e.target.value as typeof arts)}><option value="auto">Según equipo (recomendado)</option><option value="force">Aplicar por acuerdo de mesa</option><option value="off">No aplicar</option></select></label><label className="field"><span>Característica de Artes marciales</span><select value={ability} onChange={e=>setAbility(e.target.value as typeof ability)}><option value="best">Mejor de Fuerza y Destreza</option><option value="strength">Fuerza</option><option value="dexterity">Destreza</option></select></label><label className="field"><span>Dado de daño</span><select value={die} onChange={e=>setDie(e.target.value as typeof die)}><option value="best">Mayor daño medio</option><option value="martial">Dado de Artes marciales</option><option value="normal">Daño normal</option></select></label><p>La mesa decide si el golpe es una acción, acción adicional, agarre o empujón. No se descuentan acciones automáticamente.</p></div>} footerNote="Competencia con armas sencillas y marciales ligeras. Los dados de Artes marciales sustituyen el daño normal cuando corresponde. Los críticos duplican los dados y los efectos mágicos se combinan con el mismo sistema de las otras clases."/>;
}
