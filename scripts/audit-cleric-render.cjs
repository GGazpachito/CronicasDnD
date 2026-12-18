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
 const rest=render(h(component('ClericResources').default,{input:r.input,state:r.state,onShortRest:()=>{},onLongRest:()=>true,onInterventionCorrect:()=>{}}));
 assert(rest.includes('Marcar uso de Intervención divina')===(r.input.level>=10));
 if(r.input.level>=10){assert(rest.includes('Intervención divina disponible, pulsar para gastar'));assert(!rest.includes('Elegir conjuro de Intervención divina'));assert(!rest.includes('Usar Intervención divina'));}
 const magic=render(h(component('ClericSpellLibrary').default,{input:r.input,sheet,mode:'normal',onPrepared:()=>{},onBlessedHealing:()=>true}));
 assert(magic.includes('3d8 +5')===(r.input.level>=11));
 if(r.input.level>=11){for(const label of ['Sanar','Curación fija:','78 PG','Registrar curación con espacio','Daño necrótico · 14d6','Daño de fuerza · 6d10','Daño radiante o necrótico · 5d10','Nivel 6'])assert(magic.includes(label),label);}
 if(r.input.level>=10){
  const spent=cleric.adjustClericResource(r.input,r.state,-1,'divineInterventionRemaining');
  const used=render(h(component('ClericResources').default,{input:r.input,state:spent,onShortRest:()=>{},onLongRest:()=>true}));
  assert(used.includes('Intervención divina gastada, pulsar para recuperar'));
  const counter=render(h(component('ClericDivineIntervention').default,{available:0,onCorrect:()=>{}}));
  assert(counter.includes('0/1 uso'));assert.equal((counter.match(/<button/g)||[]).length,1);assert(!counter.includes('<select'));assert(!counter.includes('<details'));

 }
 if(r.input.level<15){const wizard=renderToStaticMarkup(h(component('ClericLevelUpWizard').default,{input:r.input,state:r.state,onClose:()=>{},onConfirm:()=>{}}));assert(wizard.includes('level-wizard-milestones'));assert(wizard.includes('Subir al nivel '+(r.input.level+1)));}
 console.log('SSR Clérigo nivel '+r.input.level+': Intervención divina, conjuros, escalado y asistente correctos');
}
const thirteen=progression.advanceClericLevel(twelve.input,twelve.state,{hitDieRoll:5,cantripIds:twelve.input.cantripIds,preparedIds:[...twelve.input.preparedIds.slice(0,15),'regenerate','conjure_celestial']});
const fourteen=progression.advanceClericLevel(thirteen.input,thirteen.state,{hitDieRoll:5,cantripIds:thirteen.input.cantripIds,preparedIds:thirteen.input.preparedIds});
const fifteen=progression.advanceClericLevel(fourteen.input,fourteen.state,{hitDieRoll:5,cantripIds:fourteen.input.cantripIds,preparedIds:[...fourteen.input.preparedIds.filter(id=>id!=='harm'),'sunburst','holy_aura'].slice(0,18)});
// Garantiza el acceso explícito a los nuevos conjuros en las fichas del ejemplo.
for(const r of [thirteen,fourteen,fifteen]){
 const sheet=cleric.calculateCleric(r.input);
 const magic=render(h(component('ClericSpellLibrary').default,{input:r.input,sheet,mode:'normal',onPrepared:()=>{},onBlessedHealing:()=>true}));
 const rest=render(h(component('ClericResources').default,{input:r.input,state:r.state,onShortRest:()=>{},onLongRest:()=>true,onInterventionCorrect:()=>{}}));
 assert(rest.includes('Chispa divina · 3d8 + SAB'));
 assert(rest.includes('1/1 uso · descanso largo'));assert(!rest.includes('Elegir conjuro de Intervención divina'));assert(!rest.includes('Usar Intervención divina'));
 assert(magic.includes('Nivel 7'));assert(magic.includes('Curación inicial · 4d8+15 +9'));
 assert(magic.includes('PG temporales a ti o a otra criatura a 60 pies')===(r.input.level>=14));
 if(r.input.level<15){assert(magic.includes('Curación · 4d12 +5'));assert(magic.includes('Daño radiante · 6d12'));assert(magic.includes('Solo si cura en el turno de lanzamiento'));}
 if(r.input.level===15){assert(magic.includes('Nivel 8'));assert(magic.includes('Estallido solar'));assert(magic.includes('Aura sagrada'));assert(magic.includes('12d6'));}
 const strikeSheet=cleric.calculateCleric({...r.input,blessedStrike:'divine_strike'});
 const attacks=render(h(component('ClericWeaponAttacks').default,{sheet:strikeSheet,mode:'normal'}));
 assert(attacks.includes(r.input.level>=14?'Golpe divino · +2d8':'Golpe divino · +1d8'));
 const strike=cleric.rollClericDivineStrike(strikeSheet,'mace',true,()=>6);
 const rendered=renderToStaticMarkup(h(component('WeaponRollCards').WeaponRollCards,{rolls:[{label:'Golpe divino',kind:'damage',...strike}]}));
 assert(rendered.includes('overview-dice-card'));assert(rendered.includes(r.input.level>=14?'4d8':'2d8'));
 if(r.input.level<15){const wizard=renderToStaticMarkup(h(component('ClericLevelUpWizard').default,{input:r.input,state:r.state,onClose:()=>{},onConfirm:()=>{}}));assert(wizard.includes('level-wizard-milestones'));assert(wizard.includes('Subir al nivel '+(r.input.level+1)));}
 console.log('SSR Clérigo nivel '+r.input.level+': contador simple, mejoras, conjuros y tarjetas correctos');
}
const sixteen=progression.advanceClericLevel(fifteen.input,fifteen.state,{hitDieRoll:5,cantripIds:fifteen.input.cantripIds,preparedIds:fifteen.input.preparedIds,improvement:{mode:'plus_two',first:'constitution'}});
const seventeen=progression.advanceClericLevel(sixteen.input,sixteen.state,{hitDieRoll:5,cantripIds:sixteen.input.cantripIds,preparedIds:[...sixteen.input.preparedIds.filter(id=>!['harm','sunburst','holy_aura'].includes(id)).slice(0,14),'regenerate','conjure_celestial','mass_heal','power_word_heal'].filter((id,i,all)=>all.indexOf(id)===i)});
const eighteen=progression.advanceClericLevel(seventeen.input,seventeen.state,{hitDieRoll:5,cantripIds:seventeen.input.cantripIds,preparedIds:seventeen.input.preparedIds});
for(const r of [sixteen,seventeen,eighteen]){
 const sheet=cleric.calculateCleric(r.input),maximized=r.input.level>=17;
 const rest=render(h(component('ClericResources').default,{input:r.input,state:r.state,onShortRest:()=>{},onLongRest:()=>true,onInterventionCorrect:()=>{}}));
 assert(rest.includes('Chispa divina · '+(r.input.level===18?4:3)+'d8 + SAB'));
 assert(rest.includes('Curación máxima:')===maximized);
 assert(rest.includes('1/1 uso · descanso largo'));assert(!rest.includes('Elegir conjuro de Intervención divina'));
 const library=render(h(component('ClericSpellLibrary').default,{input:r.input,sheet,mode:'normal',onPrepared:()=>{},onBlessedHealing:()=>true}));
 assert(library.includes('Nivel 9')===maximized);
 assert(library.includes('Curación · 2d8 +8 · máximo 24 PG')===maximized);
 assert(library.includes('Curación · 2d4 +8 · máximo 16 PG')===maximized);
 if(maximized){
  assert(library.includes('Curación · 4d12 +5 · máximo 53 PG'));assert(library.includes('Daño radiante · 6d12'));assert(!library.includes('Daño radiante · 6d12 · máximo'));
  assert(library.includes('Curación inicial · 4d8+15 +9 · máximo 56 PG'));
  assert(library.includes('Sanar en masa'));assert(library.includes('Palabra de poder: sanar'));assert(library.includes('Sin dados: Curación suprema no modifica este conjuro'));
 }
 const result=cleric.activateClericChannel(r.input,r.state,'heal',false,()=>3);
 const cards=component('ClericResources').clericChannelRollCards(result);
 const markup=render(h(component('WeaponRollCards').WeaponRollCards,{rolls:cards}));
 assert(markup.includes('overview-dice-card'));assert(markup.includes('dados máximos, sin tirada')===maximized);
 assert(markup.includes('>'+result.total+'<'));assert.equal(result.total,maximized?(r.input.level===18?37:29):14);
 const damage=cleric.activateClericChannel(r.input,r.state,'damage',false,()=>3);
 assert(!render(h(component('WeaponRollCards').WeaponRollCards,{rolls:component('ClericResources').clericChannelRollCards(damage)})).includes('dados máximos'));
 if(r.input.level<18){
  const wizard=renderToStaticMarkup(h(component('ClericLevelUpWizard').default,{input:r.input,state:r.state,onClose:()=>{},onConfirm:()=>{}}));
  assert(wizard.includes('level-wizard-milestones'));assert(wizard.includes('Subir al nivel '+(r.input.level+1)));
  assert(wizard.includes(r.input.level===16?'Curación suprema':'Cuarto uso compartido'));
 }
 console.log('SSR Clérigo nivel '+r.input.level+': recursos, Curación suprema y tarjetas correctos');
}
const wizard16=renderToStaticMarkup(h(component('ClericLevelUpWizard').default,{input:fifteen.input,state:fifteen.state,onClose:()=>{},onConfirm:()=>{}}));
assert(wizard16.includes('Cuarta mejora de característica o dote'));assert(wizard16.includes('level-wizard-milestones'));
const upFinal=(previous,choice={})=>progression.advanceClericLevel(previous.input,previous.state,{hitDieRoll:5,cantripIds:previous.input.cantripIds,preparedIds:progression.defaultClericNextPrepared(previous.input),...choice});
const nineteen=upFinal(eighteen,{epicBoon:{id:'fate',ability:'constitution'}}),twenty=upFinal(nineteen);
for(const r of [eighteen,nineteen]){
 const wizard=renderToStaticMarkup(h(component('ClericLevelUpWizard').default,{input:r.input,state:r.state,onClose:()=>{},onConfirm:()=>{}}));
 assert(wizard.includes('level-wizard-milestones'));assert(wizard.includes('Subir al nivel '+(r.input.level+1)));assert(wizard.includes(r.input.level===18?'Beneficio épico o dote':'Intervención divina superior'));
}
for(const r of [nineteen,twenty]){
 const sheet=cleric.calculateCleric(r.input);
 const library=render(h(component('ClericSpellLibrary').default,{input:r.input,sheet,mode:'normal',onPrepared:()=>{},onBlessedHealing:()=>true}));
 assert(library.includes('Curación · 2d8 +8 · máximo 24 PG'));assert(library.includes('Nivel 9'));
 const counter=render(h(component('ClericDivineIntervention').default,{available:1,greater:r.input.level===20,onCorrect:()=>{},onWish:()=>null,onWishCorrect:()=>{}}));
 assert(!counter.includes('<select'));assert(!counter.includes('<details'));assert(counter.includes('Registrar uso con Deseo')===(r.input.level===20));assert(counter.includes('1/1 uso · descanso largo'));
 const epic=render(h(component('ClericEpicBoonPanel').default,{input:r.input,sheet,state:r.state,onChange:()=>{}}));
 assert(epic.includes('Destino · tirar 2d4'));
 console.log('SSR Clérigo nivel '+r.input.level+': beneficio, conjuros, contador simple y recuperación correcta');
}
const wish=cleric.registerClericWish(twenty.input,twenty.state,()=>4);
const cooldownMarkup=render(h(component('ClericDivineIntervention').default,{available:0,greater:true,cooldown:wish.total,onWishCorrect:()=>{}}));
assert(cooldownMarkup.includes('0/1 uso · faltan 8 descansos largos'));assert(cooldownMarkup.includes('−1 descanso'));assert(!cooldownMarkup.includes('Registrar uso con Deseo'));assert(!cooldownMarkup.includes('<select'));
const wishCard=component('ClericDivineIntervention').clericWishRollCard(wish);
const fateCard=component('ClericEpicBoonPanel').clericFateRollCard(cleric.rollClericEpicFate(twenty.input,twenty.state,()=>3));
const recall=upFinal(eighteen,{epicBoon:{id:'spell_recall',ability:'wisdom'}});
const recallCard=component('ClericEpicBoonPanel').clericRecallRollCard(cleric.rollClericSpellRecall(recall.input,3,()=>3));
for(const [card,total] of [[wishCard,8],[fateCard,6],[recallCard,3]]){
 const cards=render(h(component('WeaponRollCards').WeaponRollCards,{rolls:[card]}));
 assert(cards.includes('overview-dice-card'));assert(cards.includes('>'+total+'<'));
}
const night=upFinal(eighteen,{epicBoon:{id:'night_spirit',ability:'wisdom'}}),nightState=cleric.setClericEpicFlag(night.input,night.state,'epicNightDark',true),nightSheet=cleric.calculateCleric(night.input,nightState);
const defense=render(h(component('SharedDefensesPanel').default,{damageResistances:nightSheet.damageResistances,damageImmunities:nightSheet.damageImmunities,conditionImmunities:nightSheet.conditionImmunities}));
assert(defense.includes('overview-defenses-list is-dense'));assert(!defense.includes('Psíquico'));assert(defense.includes('Contundente'));
const waitPanel=render(h(component('ClericResources').default,{input:twenty.input,state:wish.state,onShortRest:()=>{},onLongRest:()=>true,onWishCorrect:()=>{}}));
assert(waitPanel.includes('faltan 8 descansos largos'));assert(waitPanel.includes('Curación máxima: 37 PG'));
console.log('SSR final Clérigo: espera de Deseo, tarjetas de 2d4/1d4 y resistencias densas correctas');
// Paso 189: magia de origen con característica distinta y escalado por espacio.
const magicOrigin={...input,humanFeat:'magic_initiate',humanFeatDetails:{magicInitiate:{list:'wizard',spellcastingAbility:'intelligence',cantrips:['fire_bolt','mage_hand'],level1Spell:'ice_knife'}}};
const origin2=progression.advanceClericLevel(magicOrigin,cleric.initialClericState(magicOrigin),{hitDieRoll:5,cantripIds:progression.defaultClericNextCantrips(magicOrigin),preparedIds:progression.defaultClericNextPrepared(magicOrigin)});
const origin3=progression.advanceClericLevel(origin2.input,origin2.state,{hitDieRoll:5,cantripIds:progression.defaultClericNextCantrips(origin2.input),preparedIds:progression.defaultClericNextPrepared(origin2.input)});
const originMarkup=render(h(component('ClericSpellLibrary').default,{input:origin3.input,sheet:cleric.calculateCleric(origin3.input),mode:'normal',onPrepared:()=>{}}));
const iceCard=originMarkup.split('<article class="wizard-spell-entry">').find(part=>part.includes('<h4>Cuchillo de hielo</h4>'));
assert(iceCard);for(const label of ['Impacto perforante · 1d10','Explosión de frío · 2d6','Sin gastar espacio (uso gratuito)','Nivel 2','Con el origen (INT): ataque +4, CD 12.','Uso gratuito de origen: ataque +4, CD 12.'])assert(iceCard.includes(label),label);
assert(!iceCard.includes('La siguiente tirada corresponde a un impacto propio'));
const untrained={...input,divineOrder:'thaumaturge',inventoryActions:[{type:'add',itemId:'chain_mail',quantity:1},{type:'equip_armor',armor:'chain_mail'}]};
const blocked=render(h(component('ClericSpellLibrary').default,{input:untrained,sheet:cleric.calculateCleric(untrained),mode:'normal',onPrepared:()=>{}}));
assert(blocked.includes('Ver ficha del conjuro'));assert(!blocked.includes('Tirar ataque mágico'));assert(!blocked.includes('Espacio usado para la tirada'));
const oneRest=render(h(component('ClericDivineIntervention').default,{available:0,greater:true,cooldown:1,onWishCorrect:()=>{}}));
assert(oneRest.includes('falta 1 descanso largo'));assert(!oneRest.includes('<select'));
console.log('SSR auditoría 189: magia de origen, dados separados, armadura sin entrenamiento y espera singular correctos');
