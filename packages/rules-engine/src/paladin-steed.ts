/** Corcel de otro mundo: proyección reutilizable como ficha común de criatura. SRD 5.2.1 pp. 130–131. */
import type {CompanionSheet} from './companions';
export const STEED_TYPES={celestial:'Celestial',fey:'Feérico',fiend:'Infernal'} as const;
export type SteedType=keyof typeof STEED_TYPES;
export type PaladinSteed=Readonly<{type:SteedType;appearance:string;hitPoints:number;bonusUsed:boolean;spellLevel?:2|3|4|5}>;
export const STEED_MAX_HP=25; // nivel base, compatible con guardados anteriores
export function steedMaximumHP(level:2|3|4|5=2){return 5+10*level;}
export function validatePaladinSteed(raw:unknown):PaladinSteed{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new RangeError('Corcel inválido');
 const s=raw as Record<string,unknown>;
 if(Object.keys(s).some(k=>!['type','appearance','hitPoints','bonusUsed','spellLevel'].includes(k))||typeof s.type!=='string'||!Object.hasOwn(STEED_TYPES,s.type)||typeof s.appearance!=='string'||!s.appearance.trim()||s.appearance.length>120||typeof s.hitPoints!=='number'||!Number.isInteger(s.hitPoints)||s.hitPoints<1||s.hitPoints>steedMaximumHP(s.spellLevel===5?5:s.spellLevel===4?4:s.spellLevel===3?3:2)||(s.spellLevel!==undefined&&s.spellLevel!==2&&s.spellLevel!==3&&s.spellLevel!==4&&s.spellLevel!==5)||typeof s.bonusUsed!=='boolean')throw new RangeError('Datos de corcel inválidos');
 return s as unknown as PaladinSteed;
}
export function steedBonusDescription(type:SteedType,dc:number,level:2|3|4|5=2){return type==='celestial'?`Toque curativo: una criatura a 5 pies recupera 2d8 + ${level} PG.`:type==='fey'?'Paso feérico: teletransporte de hasta 60 pies, incluido el jinete.':`Mirada funesta: una criatura visible a 60 pies realiza salvación de SAB CD ${dc}; si falla, Asustado hasta el final de tu siguiente turno.`;}
export function paladinSteedSheet(steed:PaladinSteed,stats:Readonly<{proficiencyBonus:number;spellAttackBonus:number;spellSaveDC:number}>):CompanionSheet{
 validatePaladinSteed(steed);
 const level=steed.spellLevel??2;
 const type=STEED_TYPES[steed.type],damage=steed.type==='celestial'?'Radiante':steed.type==='fey'?'Psíquico':'Necrótico';
 return {id:'paladin:otherworldly-steed',name:'Corcel · '+steed.appearance,creatureType:type+' · Neutral',size:'Grande',armorClass:10+level,hitPoints:steed.hitPoints,hitPointsMaximum:steedMaximumHP(level),speed:level>=4?'60 pies · vuelo 60 pies':'60 pies',challengeRating:'—',proficiencyBonus:stats.proficiencyBonus,abilities:{strength:18,dexterity:12,constitution:14,intelligence:6,wisdom:12,charisma:8},savingThrows:'FUE +4 · DES +1 · CON +2 · INT −2 · SAB +1 · CAR −1',skills:'',senses:'Percepción pasiva 11',languages:'Telepatía 1 milla (solo contigo)',defenses:'',equipment:'',attacks:[{id:'otherworldly_slam',name:'Golpe de otro mundo',attackBonus:stats.spellAttackBonus,damage:`1d8+${level} ${damage}`,notes:'Alcance 5 pies.'}],traits:'Vínculo vital: cuando recuperas PG mediante un conjuro de nivel 1 o superior estando a 5 pies o menos del corcel, este recupera la misma cantidad. Aplica manualmente la curación.',actions:steedBonusDescription(steed.type,stats.spellSaveDC,level)+' Un uso por descanso largo del corcel.',notes:`Comparte tu iniciativa y funciona como montura controlada mientras lo montas. Si quedas Incapacitado actúa después de ti, protegiéndote. Desaparece con 0 PG o si mueres; deja atrás el equipo. ${level}d10 dados de golpe. La apariencia no altera estadísticas.`};
}
