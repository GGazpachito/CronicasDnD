'use client';
import {useState} from 'react';
import {rollDie} from '../../../../packages/rules-engine/src/dice';
import {druidPrimalStrikeDice} from '../../../../packages/rules-engine/src/druid';
const TYPES=['Frío','Fuego','Relámpago','Trueno'] as const;
/** El impacto, el límite de un uso por turno y la aplicación del daño los decide la mesa. */
export default function DruidPrimalStrikePanel({level}:{level:number}){
 const [damageType,setDamageType]=useState<(typeof TYPES)[number]>('Frío');
 const [critical,setCritical]=useState(false);
 const [result,setResult]=useState('');
 const diceCount=druidPrimalStrikeDice(level,critical);
 return <section className="overview-panel panel"><h3>Golpe primigenio · Furia elemental</h3><p className="muted-note">Una vez por turno propio al impactar con un arma o con un ataque de bestia durante Forma salvaje, puedes añadir {druidPrimalStrikeDice(level)}d8 del tipo que elijas. No se aplica automáticamente a cada ataque.</p><label className="field"><span>Tipo de daño</span><select value={damageType} onChange={event=>setDamageType(event.target.value as (typeof TYPES)[number])}>{TYPES.map(type=><option key={type}>{type}</option>)}</select></label><label className="overview-panel-note"><input type="checkbox" checked={critical} onChange={event=>setCritical(event.target.checked)}/> Impacto crítico</label><button type="button" className="overview-roll-button" onClick={()=>{const dice=Array.from({length:diceCount},()=>rollDie(8));setResult(`${damageType}: ${dice.join(' + ')} = ${dice.reduce((a,b)=>a+b,0)}`);}}>Tirar daño adicional · {diceCount}d8</button>{result&&<output className="wizard-spell-result" aria-live="polite">{result}</output>}</section>;
}
