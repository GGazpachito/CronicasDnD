/** Equipo inicial del Druida SRD 5.2.1: el mismo diario transaccional
 * y las mismas fichas de objetos que usan Guerrero, Mago y Brujo. */
import {validateBackgroundEquipment,ITEM_NAMES,type StartingInventory,type CatalogItemId,type BackgroundEquipmentChoice,type InitialBackgroundId} from './background-equipment';
import {replayInventory,type InventoryAction,type InventoryState} from './inventory';

export type DruidEquipmentChoice='equipment'|'gold';
export type DruidInventoryInput=Readonly<{
 background:InitialBackgroundId;equipmentChoice?:DruidEquipmentChoice;
 backgroundEquipment?:BackgroundEquipmentChoice;inventoryActions?:readonly InventoryAction[];
}>;
export const DRUID_EQUIPMENT_OPTIONS={
 equipment:{description:'Armadura de cuero, escudo, hoz, bastón (foco druídico), equipo de explorador, útiles de herborista y 9 po',gold:9},
 gold:{description:'50 po para elegir el equipo por tu cuenta',gold:50},
} as const;

export function druidStartingInventory(input:DruidInventoryInput):StartingInventory{
 const equipmentChoice=input.equipmentChoice??'equipment';
 if(!Object.hasOwn(DRUID_EQUIPMENT_OPTIONS,equipmentChoice))throw new RangeError('Equipo inicial del Druida no válido');
 const background=validateBackgroundEquipment(input.background,input.backgroundEquipment??{
  startingPackage:'a',...(input.background==='soldier'?{gamingSet:'dice_set' as const}:{})
 });
 const lines=new Map<CatalogItemId,{quantity:number;sources:{from:'class'|'background';quantity:number}[]}>();
 function add(id:CatalogItemId,quantity:number,from:'class'|'background'){
  const prev=lines.get(id)??{quantity:0,sources:[]};
  lines.set(id,{quantity:prev.quantity+quantity,sources:[...prev.sources,{from,quantity}]});
 }
 if(equipmentChoice==='equipment')for(const [id,count] of [
  ['leather',1],['shield',1],['sickle',1],['quarterstaff',1],['explorers_pack',1],['herbalism_kit',1]
 ] as const)add(id,count,'class');
 for(const line of background.items)add(line.id,line.quantity,'background');
 const classGold=DRUID_EQUIPMENT_OPTIONS[equipmentChoice].gold;
 return {classGold,backgroundGold:background.gold,totalGold:classGold+background.gold,
  items:[...lines].map(([id,line])=>({id,name:ITEM_NAMES[id],quantity:line.quantity,sources:line.sources}))};
}
export function druidInventory(input:DruidInventoryInput):InventoryState{
 const choice=input.equipmentChoice??'equipment';
 // El escudo y el cuero del paquete A se empiezan llevando puestos.
 const initial:InventoryAction[]=choice==='equipment'?[{type:'equip_shield',equipped:true},{type:'equip_weapon',weaponId:'sickle',equipped:true}]:[];
 return replayInventory(druidStartingInventory(input),choice==='equipment'?'leather':null,[...initial,...(input.inventoryActions??[])]);
}
