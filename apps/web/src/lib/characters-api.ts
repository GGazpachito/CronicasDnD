import { validateCharacterSnapshot, type CharacterSnapshot } from '../../../../packages/rules-engine/src/persistence';
import { validateWizardCharacterSnapshot, type WizardCharacterSnapshot } from '../../../../packages/rules-engine/src/wizard-creation';
import { validateWarlockCharacterSnapshot, type WarlockCharacterSnapshot } from '../../../../packages/rules-engine/src/warlock';
import {validateDruidSnapshot,type DruidSnapshot} from '../../../../packages/rules-engine/src/druid';
import {validateMonkSnapshot,type MonkSnapshot} from '../../../../packages/rules-engine/src/monk';
import {validatePaladinSnapshot,type PaladinSnapshot} from '../../../../packages/rules-engine/src/paladin';

import {validateBarbarianSnapshot,type BarbarianSnapshot} from '../../../../packages/rules-engine/src/barbarian';

import {validateRogueSnapshot,type RogueSnapshot} from '../../../../packages/rules-engine/src/rogue';

import {validateRangerSnapshot,type RangerSnapshot} from '../../../../packages/rules-engine/src/ranger';

import {validateClericSnapshot,type ClericSnapshot} from '../../../../packages/rules-engine/src/cleric';

import {validateBardSnapshot,type BardSnapshot} from '../../../../packages/rules-engine/src/bard';

export type StoredCharacterSnapshot=CharacterSnapshot|WizardCharacterSnapshot|WarlockCharacterSnapshot|DruidSnapshot|MonkSnapshot|PaladinSnapshot|BarbarianSnapshot|RogueSnapshot|RangerSnapshot|ClericSnapshot|BardSnapshot;
export function storedCharacterClass(snapshot:StoredCharacterSnapshot){return snapshot.schemaVersion===12?'bard':snapshot.schemaVersion===11?'cleric':snapshot.schemaVersion===10?'ranger':snapshot.schemaVersion===9?'rogue':snapshot.schemaVersion===8?'barbarian':snapshot.schemaVersion===7?'paladin':snapshot.schemaVersion===6?'monk':snapshot.schemaVersion===5?'druid':snapshot.schemaVersion===4?'warlock':snapshot.schemaVersion===3?'wizard':'fighter';}
export function validateStoredSnapshot(value:unknown):StoredCharacterSnapshot {
  if(value&&typeof value==='object'&&!Array.isArray(value)&&(value as {schemaVersion?:unknown}).schemaVersion===12)return validateBardSnapshot(value);
  if(value&&typeof value==='object'&&!Array.isArray(value)&&(value as {schemaVersion?:unknown}).schemaVersion===11)return validateClericSnapshot(value);
  if(value&&typeof value==='object'&&!Array.isArray(value)&&(value as {schemaVersion?:unknown}).schemaVersion===10)return validateRangerSnapshot(value);
  if(value&&typeof value==='object'&&!Array.isArray(value)&&(value as {schemaVersion?:unknown}).schemaVersion===9)return validateRogueSnapshot(value);
  if(value&&typeof value==='object'&&!Array.isArray(value)&&(value as {schemaVersion?:unknown}).schemaVersion===8)return validateBarbarianSnapshot(value);
  if(value&&typeof value==='object'&&!Array.isArray(value)&&(value as {schemaVersion?:unknown}).schemaVersion===7)return validatePaladinSnapshot(value);
  if(value&&typeof value==='object'&&!Array.isArray(value)&&(value as {schemaVersion?:unknown}).schemaVersion===6)return validateMonkSnapshot(value);
  if(value&&typeof value==='object'&&!Array.isArray(value)&&(value as {schemaVersion?:unknown}).schemaVersion===5)
    return validateDruidSnapshot(value);
  if(value&&typeof value==='object'&&!Array.isArray(value)&&(value as {schemaVersion?:unknown}).schemaVersion===4)
    return validateWarlockCharacterSnapshot(value);
  if(value&&typeof value==='object'&&!Array.isArray(value)&&(value as {schemaVersion?:unknown}).schemaVersion===3)
    return validateWizardCharacterSnapshot(value);
  return validateCharacterSnapshot(value);
}


export function localDevelopmentOnly(req:Request):Response|null {
  // Sin autenticacion no se debe exponer esta API en produccion.
  if(process.env.NODE_ENV!=='development')return Response.json({error:'Guardado local desactivado fuera de desarrollo'}, {status:403});
  const host=req.headers.get('host')||'';
  if(!/^(localhost|127\.0\.0\.1)(:\d{1,5})?$/.test(host))return Response.json({error:'Solo disponible en localhost'},{status:403});
  const origin=req.headers.get('origin');
  if(origin){
    try{if(new URL(origin).host!==host)return Response.json({error:'Origen no permitido'},{status:403});}
    catch{return Response.json({error:'Origen no permitido'},{status:403});}
  }
  return null;
}

export async function readSnapshot(req:Request):Promise<StoredCharacterSnapshot>{
  const length=Number(req.headers.get('content-length')||0);
  if(length>130_000)throw new RangeError('La solicitud supera el limite permitido');
  const data=await req.text();
  if(data.length>130_000)throw new RangeError('La solicitud supera el limite permitido');
  let parsed:unknown;
  try{parsed=JSON.parse(data);}catch{throw new RangeError('JSON invalido');}
  if(!parsed||typeof parsed!=='object'||Array.isArray(parsed)||!('snapshot' in parsed))throw new RangeError('Falta snapshot');
  return validateStoredSnapshot((parsed as {snapshot:unknown}).snapshot);
}

export function validCharacterId(id:string):boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

export function readRevision(raw:unknown):number {
  if(typeof raw!=='number'||!Number.isInteger(raw)||raw<1||raw>1_000_000)throw new RangeError('Revision invalida');
  return raw;
}

export function errorResponse(error:unknown):Response{
  if(error instanceof RangeError)return Response.json({error:error.message},{status:400});
  console.error('[persistence]',error);
  return Response.json({error:'No se pudo acceder a la base de datos. Comprueba PostgreSQL y las migraciones.'},{status:500});
}

export { validateCharacterSnapshot } from '../../../../packages/rules-engine/src/persistence';
