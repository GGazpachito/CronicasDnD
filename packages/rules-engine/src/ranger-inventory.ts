/** Equipo inicial del Explorador, SRD 5.2.1 p. 57. */
import {ITEM_NAMES,validateBackgroundEquipment,type StartingInventory,type CatalogItemId,type BackgroundEquipmentChoice,type InitialBackgroundId} from './background-equipment';
import {replayInventory,type InventoryAction} from './inventory';

export type RangerInventoryInput=Readonly<{background:InitialBackgroundId;backgroundEquipment:BackgroundEquipmentChoice;equipmentChoice:'equipment'|'gold';inventoryActions?:readonly InventoryAction[]}>;
export function rangerStartingInventory(input:RangerInventoryInput):StartingInventory{
 if(input.equipmentChoice!=='equipment'&&input.equipmentChoice!=='gold')throw new RangeError('Paquete de equipo de Explorador desconocido');
 const bg=validateBackgroundEquipment(input.background,input.backgroundEquipment);
 const items=new Map<CatalogItemId,{quantity:number;sources:{from:'class'|'background';quantity:number}[]}>();
 function add(id:CatalogItemId,quantity:number,from:'class'|'background'){
  const old=items.get(id)??{quantity:0,sources:[]};items.set(id,{quantity:old.quantity+quantity,sources:[...old.sources,{from,quantity}]});
 }
 if(input.equipmentChoice==='equipment'){add('studded_leather',1,'class');add('scimitar',1,'class');add('shortsword',1,'class');add('longbow',1,'class');add('arrow',20,'class');add('quiver',1,'class');add('druidic_focus_mistletoe',1,'class');add('explorers_pack',1,'class');}
 for(const item of bg.items)add(item.id,item.quantity,'background');
 const classGold=input.equipmentChoice==='equipment'?7:150;
 return {classGold,backgroundGold:bg.gold,totalGold:classGold+bg.gold,items:[...items].map(([id,line])=>({id,name:ITEM_NAMES[id],...line}))};
}
export function rangerInventory(input:RangerInventoryInput){
 const initial:InventoryAction[]=input.equipmentChoice==='equipment'?[{type:'equip_weapon',weaponId:'longbow',equipped:true}]:[];
 return replayInventory(rangerStartingInventory(input),input.equipmentChoice==='equipment'?'studded_leather':null,[...initial,...(input.inventoryActions??[])]);
}