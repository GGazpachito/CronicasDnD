/** Equipo inicial del Bardo, SRD 5.2.1. */
import {ITEM_NAMES,validateBackgroundEquipment,type StartingInventory,type CatalogItemId,type BackgroundEquipmentChoice,type InitialBackgroundId} from './background-equipment';
import {MUSICAL_INSTRUMENTS} from './origin-feats';
import {replayInventory,type InventoryAction} from './inventory';
export type BardInstrument=typeof MUSICAL_INSTRUMENTS[number];
export type BardInventoryInput=Readonly<{background:InitialBackgroundId;backgroundEquipment:BackgroundEquipmentChoice;equipmentChoice:'equipment'|'gold';startingInstrument?:BardInstrument;inventoryActions?:readonly InventoryAction[]}>;
export function bardStartingInventory(input:BardInventoryInput):StartingInventory{
 if(input.equipmentChoice!=='equipment'&&input.equipmentChoice!=='gold')throw new RangeError('Paquete de equipo de Bardo desconocido');
 if(input.equipmentChoice==='equipment'&&!MUSICAL_INSTRUMENTS.includes(input.startingInstrument!))throw new RangeError('Elige el instrumento del equipo inicial');
 if(input.startingInstrument!==undefined&&!MUSICAL_INSTRUMENTS.includes(input.startingInstrument))throw new RangeError('Instrumento inicial inválido');
 const bg=validateBackgroundEquipment(input.background,input.backgroundEquipment);
 const items=new Map<CatalogItemId,{quantity:number;sources:{from:'class'|'background';quantity:number}[]}>();
 function add(id:CatalogItemId,quantity:number,from:'class'|'background'){const old=items.get(id)??{quantity:0,sources:[]};items.set(id,{quantity:old.quantity+quantity,sources:[...old.sources,{from,quantity}]});}
 if(input.equipmentChoice==='equipment'){add('leather',1,'class');add('dagger',2,'class');add(input.startingInstrument!,1,'class');add('entertainers_pack',1,'class');}
 for(const item of bg.items)add(item.id,item.quantity,'background');
 const classGold=input.equipmentChoice==='equipment'?19:90;
 return {classGold,backgroundGold:bg.gold,totalGold:classGold+bg.gold,items:[...items].map(([id,line])=>({id,name:ITEM_NAMES[id],...line}))};
}
export function bardInventory(input:BardInventoryInput){
 const initial:InventoryAction[]=input.equipmentChoice==='equipment'?[{type:'equip_weapon',weaponId:'dagger',equipped:true}]:[];
 return replayInventory(bardStartingInventory(input),input.equipmentChoice==='equipment'?'leather':null,[...initial,...(input.inventoryActions??[])]);
}
