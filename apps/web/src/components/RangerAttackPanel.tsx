'use client';
import {useState} from 'react';
import {rangerAttackProfiles,type CalculatedRanger} from '../../../../packages/rules-engine/src/ranger';
import {HUNTER_PREY,rollHunterColossusDamage,rollSuperiorHunterPreyDamage} from '../../../../packages/rules-engine/src/ranger-hunter';
import {rangerMarkedAttackMode} from '../../../../packages/rules-engine/src/ranger-level-sixteen-eighteen';
import {rangerIrresistibleDamage} from '../../../../packages/rules-engine/src/ranger-level-nineteen-twenty';
import {rangerAttackContextMatches,type RangerAttackContext} from '../../../../packages/rules-engine/src/ranger-level-nineteen-twenty';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import BasicWeaponAttacks from './BasicWeaponAttacks';
import BarbarianToggle from './BarbarianToggle';
import RangerMarkToggle from './RangerMarkToggle';
import {useSpellAttackEffects} from './SpellAttackEffects';
import type {WeaponRollCard} from './WeaponRollCards';
export default function RangerAttackPanel({sheet,mode}:{sheet:CalculatedRanger;mode:D20Mode}){
 const [colossus,setColossus]=useState(false);
 const [offense,setOffense]=useState<(RangerAttackContext&{chosen:number;apply:boolean})|null>(null);
 const controller=useSpellAttackEffects(),markedTarget=!!controller?.effects.hunters_mark,superior=!!controller?.effects.hunters_mark?.superiorPrey;
 const setSuperior=(active:boolean)=>controller?.configure('hunters_mark',{superiorPrey:active});
 const canColossus=sheet.hunterPrey==='colossus_slayer';
 const profiles=rangerAttackProfiles(sheet);
 return <BasicWeaponAttacks inventory={sheet.inventory} scores={sheet.abilityScores} proficiency={sheet.proficiencyBonus} mode={mode} attackModeOverride={(_profile,context)=>rangerMarkedAttackMode(sheet,markedTarget,context.intrinsicMode,context.circumstanceMode)} characterLevel={sheet.level} attackProfiles={profiles} masteryWeaponIds={sheet.weaponMasteries} weaponStyle={{greatWeaponFighting:sheet.fightingStyles.includes('great_weapon_fighting'),twoWeaponFighting:sheet.fightingStyles.includes('two_weapon_fighting')}}
 controls={<>{sheet.attacksPerAction===2&&<p className="overview-panel-note"><strong>Ataque adicional:</strong> dos ataques al tomar la acción Atacar. Realiza cada tirada por separado.</p>}<RangerMarkToggle sheet={sheet}/>{sheet.epicBoon?.id==='irresistible_offense'&&offense&&<div className="barbarian-resource-row"><BarbarianToggle checked={offense.apply} onChange={apply=>setOffense({...offense,apply})}>Ofensiva irresistible · +{rangerIrresistibleDamage(sheet,offense.chosen)} al daño del mismo ataque</BarbarianToggle></div>}{canColossus?<div className="barbarian-resource-row"><BarbarianToggle checked={colossus} disabled={!profiles.some(p=>p.weaponId!=='unarmed')} onChange={setColossus}>Matador de colosos · +1d8 al próximo daño con arma</BarbarianToggle><small>Confirma impacto, objetivo con PG perdidos y límite de una vez por turno. Se desmarca tras tirar daño.</small></div>:sheet.hunterPrey==='horde_breaker'?<p className="overview-panel-note"><strong>Rompehordas:</strong> {HUNTER_PREY.horde_breaker.description} Usa el botón Atacar de la misma arma para resolver el ataque adicional; no es un ataque de la propiedad Ligera ni de Tajo.</p>:undefined}{sheet.superiorHunterPrey&&<div className="barbarian-resource-row"><BarbarianToggle checked={markedTarget&&superior} disabled={!markedTarget} onChange={setSuperior}>Presa superior · +1d{sheet.hunterMarkDie} al segundo objetivo</BarbarianToggle><small>Una vez por turno, al dañar a tu criatura marcada. La segunda debe estar visible a 30 pies o menos de la primera. Se desmarca al resolver el daño; la segunda criatura no recibe un crítico ni se suma al total principal.</small></div>}</>}
 onAttackRolled={(profile,context)=>{setOffense(rangerIrresistibleDamage(sheet,context.chosen)>0?{selectionId:profile.selectionId,ability:context.ability,damageType:context.damageType,cleave:context.cleave,lightExtra:context.lightExtra,chosen:context.chosen,apply:true}:null);}}
 onHitExtras={(profile,critical,context)=>{const cards:WeaponRollCard[]=[];const apply=canColossus&&colossus;setColossus(false);if(apply&&profile.weaponId!=='unarmed')cards.push({label:'Matador de colosos · '+context.damageType,kind:'damage',...rollHunterColossusDamage(sheet,profile.weaponId,context.damageType,critical),note:'Una vez por turno; objetivo con PG perdidos.'});
 if(sheet.superiorHunterPrey&&markedTarget&&superior)cards.push({label:'Presa superior · segundo objetivo · Fuerza',kind:'damage',...rollSuperiorHunterPreyDamage(sheet),secondaryTarget:true,note:'Daño a otra criatura; no se suma al daño de la primera.'});setSuperior(false);
 if(offense&&rangerAttackContextMatches(offense,{selectionId:profile.selectionId,...context})){const damage=rangerIrresistibleDamage(sheet,offense.chosen);setOffense(null);if(offense.apply&&damage>0)cards.push({label:'Ofensiva irresistible · '+context.damageType,kind:'damage',dice:[],bonus:0,fixedDamage:damage,total:damage,formula:'Daño fijo · 20 natural',note:'No se duplica en crítico.'});}return cards;}}/>;
}
