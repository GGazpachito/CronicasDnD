/** Equipo inicial del Bárbaro, SRD 5.2.1 p. 28. */
import {ITEM_NAMES,validateBackgroundEquipment,type StartingInventory,type CatalogItemId,type BackgroundEquipmentChoice,type InitialBackgroundId} from './background-equipment';
import {replayInventory,type InventoryAction} from './inventory';

export type BarbarianInventoryInput=Readonly<{background:InitialBackgroundId;backgroundEquipment:BackgroundEquipmentChoice;equipmentChoice:'equipment'|'gold';inventoryActions?:readonly InventoryAction[]}>;
export function barbarianStartingInventory(input:BarbarianInventoryInput):StartingInventory{
 if(input.equipmentChoice!=='equipment'&&input.equipmentChoice!=='gold')throw new RangeError('Paquete de equipo de Bárbaro desconocido');
 const bg=validateBackgroundEquipment(input.background,input.backgroundEquipment);
 const items=new Map<CatalogItemId,{quantity:number;sources:{from:'class'|'background';quantity:number}[]}>();
 function add(id:CatalogItemId,quantity:number,from:'class'|'background'){
  const old=items.get(id)??{quantity:0,sources:[]};items.set(id,{quantity:old.quantity+quantity,sources:[...old.sources,{from,quantity}]});
 }
 if(input.equipmentChoice==='equipment'){add('greataxe',1,'class');add('handaxe',4,'class');add('explorers_pack',1,'class');}
 for(const item of bg.items)add(item.id,item.quantity,'background');
 const classGold=input.equipmentChoice==='equipment'?15:75;
 return {classGold,backgroundGold:bg.gold,totalGold:classGold+bg.gold,items:[...items].map(([id,line])=>({id,name:ITEM_NAMES[id],...line}))};
}
export function barbarianInventory(input:BarbarianInventoryInput){
 const initial:InventoryAction[]=input.equipmentChoice==='equipment'?[{type:'equip_weapon',weaponId:'greataxe',equipped:true}]:[];
 return replayInventory(barbarianStartingInventory(input),null,[...initial,...(input.inventoryActions??[])]);
}