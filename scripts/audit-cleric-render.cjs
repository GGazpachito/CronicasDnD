const assert=require('node:assert/strict');
const path=require('node:path');
// Prueba de renderizado de componentes reales. No simula clics, CSS ni un navegador.
const root=path.resolve(__dirname,'..');
const ts=require(path.join(root,'apps/web/node_modules/typescript'));
const Module=require('node:module');
const fs=require('node:fs');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(mod,file)=>{
 const out=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 mod._compile(out,file);
};
require.extensions['.css']=(mod)=>mod.exports={};
const react=require(path.join(root,'apps/web/node_modules/react'));
const {renderToStaticMarkup}=require(path.join(root,'apps/web/node_modules/react-dom/server'));
const h=react.createElement;
const rules=n=>require(path.join(root,'packages/rules-engine/src',n+'.ts'));
const component=n=>require(path.join(root,'apps/web/src/components',n+'.tsx'));
const cleric=rules('cleric');
const input={...cleric.defaultClericInput(),name:'Clériga SSR'};
const provider=component('SpellAttackEffects').SpellAttackEffectsProvider;
const render=child=>renderToStaticMarkup(h(provider,{ability:'wisdom'},child));
for(const divineOrder of ['protector','thaumaturge']){
 const chosen={...input,divineOrder,cantripIds:divineOrder==='thaumaturge'?[...input.cantripIds,'resistance']:input.cantripIds};
 const sheet=cleric.calculateCleric(chosen),state=cleric.initialClericState(chosen);
 const editor=renderToStaticMarkup(h(component('ClericOriginEditor').default,{input:chosen,onChange:()=>{}}));
 const magic=render(h(component('ClericSpellLibrary').default,{input:chosen,sheet,mode:'normal',onPrepared:()=>{}}));
 const rest=renderToStaticMarkup(h(component('ClericResources').default,{input:chosen,state,onShortRest:()=>{},onLongRest:()=>true}));
 const attacks=render(h(component('BasicWeaponAttacks').default,{inventory:sheet.inventory,scores:sheet.abilityScores,proficiency:sheet.proficiencyBonus,mode:'normal',attackProfiles:cleric.clericAttackProfiles(sheet)}));
 for(const label of ['Orden divina','Protector','Taumaturgo','Trucos de Clérigo','Conjuros preparados'])assert(editor.includes(label),label);
 for(const label of ['Trucos de clase','Preparados ordinarios','Rayo guiado','Curar heridas','Magia de origen y dotes'])assert(magic.includes(label),label);
 assert(rest.includes('Preparar conjuros para el descanso largo'));assert(rest.includes('Descanso corto'));assert(rest.includes('Descanso largo'));
 assert(attacks.includes('Maza'));assert(attacks.includes('Golpe sin armas'));assert(!attacks.includes('Marca del cazador'));
 console.log('SSR Clérigo '+divineOrder+': editor, biblioteca, descansos y ataques correctos');
}
const progression=rules('cleric-level-two-three');
const two=progression.advanceClericLevel(input,cleric.initialClericState(input),{hitDieRoll:5,cantripIds:input.cantripIds,preparedIds:progression.defaultClericNextPrepared(input)});
const three=progression.advanceClericLevel(two.input,two.state,{hitDieRoll:5,cantripIds:two.input.cantripIds,preparedIds:['bane','command','healing_word','prayer_of_healing','spiritual_weapon','hold_person']});
for(const r of [two,three]){
 const sheet=cleric.calculateCleric(r.input),editor=renderToStaticMarkup(h(component('ClericOriginEditor').default,{input:r.input,onChange:()=>{}}));
 const magic=render(h(component('ClericSpellLibrary').default,{input:r.input,sheet,mode:'normal',onPrepared:()=>{}}));
 const rest=renderToStaticMarkup(h(component('ClericResources').default,{input:r.input,state:r.state,onShortRest:()=>{},onLongRest:()=>true,onChannel:()=>null,onCorrect:()=>{}}));
 assert(editor.includes('Orden divina'));assert(editor.includes('<select'));assert(!editor.includes('name="cleric-divine-order"'));
 for(const label of ['Canalizar divinidad','Chispa divina','Expulsar muertos vivientes','>Daño</button>','Marcar usos de Canalizar divinidad'])assert(rest.includes(label),label);
 if(r.input.level===3){
  for(const label of ['Dominio de la Vida','Discípulo de la Vida','Curación · 2d8 +6','Curación · 2d8 +4','Daño de fuerza · 1d8 +3','Sin gastar espacio (uso gratuito)','Nivel 2'])assert(magic.includes(label),label);
  assert(!rest.includes('Preservar vida'));assert(!rest.includes('PG para ti'));assert(editor.includes('Siempre preparado'));
 }else{
  assert(!rest.includes('Preservar vida'));assert(!magic.includes('Discípulo de la Vida'));
 }
 console.log('SSR Clérigo nivel '+r.input.level+': selector compacto, canal, preparados y tiradas correctos');
}
const four=progression.advanceClericLevel(three.input,three.state,{hitDieRoll:5,cantripIds:progression.defaultClericNextCantrips(three.input),preparedIds:progression.defaultClericNextPrepared(three.input),improvement:{mode:'plus_two',first:'wisdom'}});
const five=progression.advanceClericLevel(four.input,four.state,{hitDieRoll:5,cantripIds:four.input.cantripIds,preparedIds:[...progression.defaultClericNextPrepared(four.input).slice(0,8),'spirit_guardians']});
const six=progression.advanceClericLevel(five.input,five.state,{hitDieRoll:5,cantripIds:five.input.cantripIds,preparedIds:progression.defaultClericNextPrepared(five.input)});
for(const r of [four,five,six]){
 const sheet=cleric.calculateCleric(r.input),magic=render(h(component('ClericSpellLibrary').default,{input:r.input,sheet,mode:'normal',onPrepared:()=>{},onBlessedHealing:()=>true})),rest=renderToStaticMarkup(h(component('ClericResources').default,{input:r.input,state:r.state,onShortRest:()=>{},onLongRest:()=>true,onChannel:()=>null,onCorrect:()=>{}}));
 assert(rest.includes('>Daño</button>'));assert(!rest.includes('Daño necrótico</button>'));assert(!rest.includes('Daño radiante</button>'));assert(!rest.includes('Preservar vida'));
 assert(rest.includes('Abrasar muertos vivientes')===(r.input.level>=5));assert(magic.includes('Palabra de curación en masa')===(r.input.level>=5));if(r.input.level>=5){assert(magic.includes('Curación · 2d4 +9'));assert(magic.includes('Nivel 3'));assert(magic.includes('Daño · 3d8'));}
 const traits=cleric.clericTraits(r.input,sheet).traits;assert(traits.find(t=>t.id==='cleric:preserve_life').automation==='manual');assert(traits.some(t=>t.id==='cleric:blessed_healer')===(r.input.level===6));
 console.log('SSR Clérigo nivel '+r.input.level+': recursos, conjuros y rasgos correctos');
}
for(const [effect,sear] of [['heal',false],['damage',false],['turn_undead',true]]){
 const result=cleric.activateClericChannel(six.input,six.state,effect,sear,()=>6);
 const cards=component('ClericResources').clericChannelRollCards(result);
 const rendered=renderToStaticMarkup(h(component('WeaponRollCards').WeaponRollCards,{rolls:cards}));
 for(const label of ['overview-roll-cards','overview-dice-card','overview-roll-dice','overview-roll-formula','>6<'])assert(rendered.includes(label),label);
 if(effect==='damage')assert(rendered.includes('mitad si supera: 5'));
}
for(const r of [{input,state:cleric.initialClericState(input)},two,three,four,five]){
 const wizard=renderToStaticMarkup(h(component('ClericLevelUpWizard').default,{input:r.input,state:r.state,onClose:()=>{},onConfirm:()=>{}}));
 assert(wizard.includes('Novedades'));assert(wizard.includes('level-wizard-milestones'));assert(wizard.includes('Subir al nivel '+(r.input.level+1)));
}
const seven=progression.advanceClericLevel(six.input,six.state,{hitDieRoll:5,cantripIds:six.input.cantripIds,preparedIds:[...progression.defaultClericNextPrepared(six.input).slice(0,10),'banishment'],blessedStrike:'divine_strike'});
const potent=progression.advanceClericLevel(six.input,six.state,{hitDieRoll:5,cantripIds:six.input.cantripIds,preparedIds:progression.defaultClericNextPrepared(six.input),blessedStrike:'potent_spellcasting'});
const eight=progression.advanceClericLevel(potent.input,potent.state,{hitDieRoll:5,cantripIds:potent.input.cantripIds,preparedIds:progression.defaultClericNextPrepared(potent.input),improvement:{mode:'two_ones',first:'wisdom',second:'constitution'}});
const nine=progression.advanceClericLevel(eight.input,eight.state,{hitDieRoll:5,cantripIds:eight.input.cantripIds,preparedIds:[...progression.defaultClericNextPrepared(eight.input).slice(0,12),'hallow','flame_strike']});
for(const r of [seven,potent,eight,nine]){
 const sheet=cleric.calculateCleric(r.input);
 const magic=render(h(component('ClericSpellLibrary').default,{input:r.input,sheet,mode:'normal',onPrepared:()=>{},onBlessedHealing:()=>true}));
 const rest=renderToStaticMarkup(h(component('ClericResources').default,{input:r.input,state:r.state,onShortRest:()=>{},onLongRest:()=>true,onChannel:()=>null,onCorrect:()=>{}}));
 const attacks=render(h(component('ClericWeaponAttacks').default,{sheet,mode:'normal'}));
 assert(rest.includes('Chispa divina · 2d8 + SAB'));assert(rest.includes('>Daño</button>'));assert(!rest.includes('Preservar vida'));
 assert(magic.includes('Aura de vida'));assert(magic.includes('Protección contra la muerte'));assert(magic.includes('Nivel 4'));
 assert(attacks.includes('Golpe divino · +1d8')===(r.input.blessedStrike==='divine_strike'));
 if(r.input.blessedStrike==='potent_spellcasting')assert(magic.includes('Daño radiante · 2d8 +'+(r.input.level>=8?5:4)));
 if(r.input.level===9){for(const label of ['Restablecimiento mayor','Curar heridas en masa','Curación por objetivo · 5d8 +12','Consagrar','Descarga de llamas','Nivel 5'])assert(magic.includes(label),label);}
 console.log('SSR Clérigo nivel '+r.input.level+' · '+r.input.blessedStrike+': ataques, conjuros y recursos correctos');
}
const strike=cleric.rollClericDivineStrike(cleric.calculateCleric(seven.input),'mace',true,()=>6);
const strikeMarkup=renderToStaticMarkup(h(component('WeaponRollCards').WeaponRollCards,{rolls:[{label:'Golpe divino',kind:'damage',...strike}]}));
assert(strikeMarkup.includes('overview-dice-card'));assert(strikeMarkup.includes('2d8'));assert(strikeMarkup.includes('>12<'));
for(const r of [six,seven,eight]){
 const wizard=renderToStaticMarkup(h(component('ClericLevelUpWizard').default,{input:r.input,state:r.state,onClose:()=>{},onConfirm:()=>{}}));
 assert(wizard.includes('level-wizard-milestones'));assert(wizard.includes('Subir al nivel '+(r.input.level+1)));
}
const ten=progression.advanceClericLevel(nine.input,nine.state,{hitDieRoll:5,cantripIds:progression.defaultClericNextCantrips(nine.input),preparedIds:progression.defaultClericNextPrepared(nine.input)});
const eleven=progression.advanceClericLevel(ten.input,ten.state,{hitDieRoll:5,cantripIds:ten.input.cantripIds,preparedIds:[...progression.defaultClericNextPrepared(ten.input).slice(0,12),'heal','harm','blade_barrier','forbiddance']});
const twelve=progression.advanceClericLevel(eleven.input,eleven.state,{hitDieRoll:5,cantripIds:eleven.input.cantripIds,preparedIds:eleven.input.preparedIds,improvement:{mode:'plus_two',first:'constitution'}});
for(const r of [nine,ten,eleven,twelve]){
 const sheet=cleric.calculateCleric(r.input);
 const rest=render(h(component('ClericResources').default,{input:r.input,state:r.state,onShortRest:()=>{},onLongRest:()=>true,onIntervention:()=>true,onInterventionCorrect:()=>{}}));
 assert(rest.includes('Marcar uso de Intervención divina')===(r.input.level>=10));
 if(r.input.level>=10){for(const label of ['Elegir conjuro de Intervención divina','Usar Intervención divina','Consagrar','Nivel 5'])assert(rest.includes(label),label);assert(!rest.includes('Sanar</option>'));}
 const magic=render(h(component('ClericSpellLibrary').default,{input:r.input,sheet,mode:'normal',onPrepared:()=>{},onBlessedHealing:()=>true}));
 assert(magic.includes('3d8 +5')===(r.input.level>=11));
 if(r.input.level>=11){for(const label of ['Sanar','Curación fija:','78 PG','Registrar curación con espacio','Daño necrótico · 14d6','Daño de fuerza · 6d10','Daño radiante o necrótico · 5d10','Nivel 6'])assert(magic.includes(label),label);}
 if(r.input.level>=10){
  const spent=cleric.activateClericDivineIntervention(r.input,r.state,'cure_wounds');
  const used=render(h(component('ClericResources').default,{input:r.input,state:spent.state,onShortRest:()=>{},onLongRest:()=>true,onIntervention:()=>true}));
  assert(used.includes('Sin usos disponibles hasta el descanso largo.'));
  const adjustments=component('ClericDivineIntervention').clericInterventionRollAdjustments(sheet,'cure_wounds');
  assert(adjustments.rollCards);assert.equal(adjustments.healingBonus,5);assert(!adjustments.slotCasting);assert(!adjustments.onConfirmHealingOther);
  const detail=render(h(component('WizardSpellDetails').default,{spell:rules('shared-spell-catalog').sharedSpellRule('cure_wounds'),characterLevel:r.input.level,spellAttackBonus:sheet.spellAttackBonus,mode:'normal',adjustments}));
  assert(detail.includes('Curación · 2d8 +5'));assert(!detail.includes('Espacio usado para la tirada'));assert(!detail.includes('Sanador bendito · +'));
 }
 if(r.input.level<12){const wizard=renderToStaticMarkup(h(component('ClericLevelUpWizard').default,{input:r.input,state:r.state,onClose:()=>{},onConfirm:()=>{}}));assert(wizard.includes('level-wizard-milestones'));assert(wizard.includes('Subir al nivel '+(r.input.level+1)));}
 console.log('SSR Clérigo nivel '+r.input.level+': Intervención divina, conjuros, escalado y asistente correctos');
}
