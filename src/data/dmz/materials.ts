export const RESOURCES = ['Synthetics', 'Electronics', 'Chemicals', 'Metals'] as const;
export type Resource = (typeof RESOURCES)[number];

export const RESOURCE_ZH: Record<Resource, string> = {
  Synthetics: '合成材料', Electronics: '电子元件', Chemicals: '化学品', Metals: '金属',
};

export interface Ingredient {
  name: string;
  zh: string;
  /** Unset where the official guide does not state it. */
  rarity?: 'Uncommon' | 'Rare' | 'Epic';
}

// Keep the stable English stock keys used by existing saved inventories.
export const INGREDIENTS: Ingredient[] = [
  { name: 'Binding Catalyst', zh: '黏合催化剂', rarity: 'Rare' },
  { name: 'Biomaterials', zh: '生物材料', rarity: 'Uncommon' },
  { name: 'Reactive Metals', zh: '活性金属', rarity: 'Uncommon' },
  { name: 'Rigid Synthetics', zh: '硬质合成材料', rarity: 'Uncommon' },
  { name: 'Detonators', zh: '雷管' },
  { name: 'Control Units', zh: '控制单元' },
  { name: 'CPU', zh: '处理器', rarity: 'Rare' },
  { name: 'Printed Circuit Board', zh: '印刷电路板', rarity: 'Rare' },
  { name: 'Structural Alloy', zh: '结构合金', rarity: 'Rare' },
  { name: 'High-Tenacity Fibers', zh: '高韧性纤维', rarity: 'Rare' },
  { name: 'Nylon Cloth', zh: '尼龙布', rarity: 'Rare' },
  { name: 'Power Regulator', zh: '电源调节器', rarity: 'Epic' },
  { name: 'Ballistic Fabric', zh: '防弹织物', rarity: 'Epic' },
  { name: 'Nylon Laminate', zh: '尼龙层压材料', rarity: 'Epic' },
  { name: 'Turned Components', zh: '车削部件', rarity: 'Epic' },
  { name: 'Volatile Explosives', zh: '不稳定炸药', rarity: 'Epic' },
  { name: 'Specter Fabric Sample', zh: '幽灵织物样本' },
  { name: 'SR-16 Bio Agent Sample', zh: 'SR-16 生物制剂样本' },
  { name: 'Electronic Sensors', zh: '电子传感器', rarity: 'Uncommon' },
  { name: 'Stock Rod', zh: '棒材', rarity: 'Rare' },
  { name: 'Nitro Compounds', zh: '硝基化合物', rarity: 'Rare' },
  { name: 'Comms Module', zh: '通信模块', rarity: 'Epic' },
  { name: 'Stabilized Reagents', zh: '稳定试剂', rarity: 'Epic' },
  { name: 'Experimental Compounds', zh: '实验化合物' },
  { name: 'Military Composites', zh: '军用复合材料' },
  { name: 'Nano-Structured Alloy', zh: '纳米结构合金' },
  { name: 'Prototype RF Module', zh: '射频模块原型' },
  { name: 'Alloyed Plating', zh: '合金镀层', rarity: 'Epic' },
];

export const materialSlug = (name:string) => name.toLowerCase().replaceAll(' ','-');
export const materialImage = (name:string) => '/img/materials/'+materialSlug(name)+'.webp';
export const MATERIALS = [
  ...RESOURCES.map(name=>({name,zh:RESOURCE_ZH[name]})),
  ...INGREDIENTS,
].map(item=>({...item,id:materialSlug(item.name)}));
