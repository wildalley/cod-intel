import { MATERIALS } from './materials';
import { markerById } from './landmarks';
import { gridOf } from './map';

// Coordinates refer to community sightings of the container, never its contents.
// COD Central's image spans [600,3480] × [740,3440] on the local Hajin map.
const containers = {
  hospital:[6923,2257,2220,'化学品储藏柜'],
  reactor:[-21,2884,1866,'化学品储藏柜'],
  yard:[-19,1260,1598,'化学品储藏柜'],
  mall:[6924,2619,2425,'化学品储藏柜'],
  airbase:[6918,1010,2448,'武器柜'],
  drone:[6920,1725,2833,'坠毁无人机'],
  pier:[6927,3078,2772,'坠毁无人机'],
} as const;

type Spot = number | keyof typeof containers;
type Guide = {hint:string; places:Spot[]; target?:'tank'|'colossus'|'orders'};
const medical:Guide = {hint:'先搜医院和医疗帐篷内的急救箱。',places:[6923]};
const server:Guide = {hint:'搜服务器机房，逐台检查电脑和机架上的刀片服务器。',places:[-1,6925,6919]};
const alloy:Guide = {hint:'搜空军基地机库、维修区和堆场的工具箱及储物柜。',places:[6918,-5]};
const fabric:Guide = {hint:'搜空军基地军械库、营房的武器柜，也可以检查大生活酒店楼顶。',places:['airbase',-6]};
const nylon:Guide = {hint:'搜城塞主楼两翼、鬼村地下拘留区或赌场西翼的背包。',places:[6958,6919,6959]};
const mill:Guide = {hint:'优先检查碾米厂和施工区的工业物资。',places:[6963,6950]};
const explosive:Guide = {hint:'搜商场地下实验室、监狱操场化学品库房或临津农场的仓储帐篷。',places:[-17,'yard',6920]};
const orders:Guide = {hint:'社区记录为 X01 指令第 3、4 页的奖励，请核对本局指令列表。',places:[],target:'orders'};
const colossus:Guide = {hint:'铁卫有机会掉落。也可以在 X01 场内打印。',places:[],target:'colossus'};

const guides:Record<string,Guide> = {
  Synthetics:{hint:'搜住宅和民用背包。清云村消防局楼上储藏室也有搜获记录，需要对应钥匙。',places:[6921,-15]},
  Electronics:{hint:'搜电脑、技术包和机房，拾取可分解的电子物品。',places:server.places},
  Chemicals:{hint:'搜化学品储藏柜和医疗物资。进入反应堆前准备辐射防护。',places:['hospital','mall','yard','reactor']},
  Metals:{hint:'搜工业区、机库和维修车间的工具箱，拾取可分解的金属物品。',places:[6918,-5,6950]},
  'Binding Catalyst':medical, 'Stabilized Reagents':medical,
  Biomaterials:{hint:'搜医院和化学品储藏柜。清云村消防局楼上的储藏室需要钥匙。',places:['hospital',6921]},
  'Reactive Metals':{hint:'搜工业区工具箱和军事储物柜。',places:[6918,-5,6950]},
  'Rigid Synthetics':{hint:'搜住宅、公寓内的民用旅行包。',places:[-15,-7,6921]},
  Detonators:{hint:'搜军事设施和工业区的物资箱。',places:[6918,6950]},
  'Control Units':{hint:'检查电脑和技术包，也可搜天线阵或反应堆的军官藏匿处。',places:[6925,6922,-1]},
  CPU:server,
  'Printed Circuit Board':{hint:'搜核电站、变电设施和空军基地地堡的货架。',places:[6922,-3]},
  'Structural Alloy':alloy,'Alloyed Plating':alloy,
  'High-Tenacity Fibers':fabric,'Ballistic Fabric':fabric,
  'Nylon Cloth':nylon,'Nylon Laminate':nylon,
  'Power Regulator':{hint:'检查天线阵服务器和 2 号反应堆化学品柜。进入辐射区前做好防护。',places:[6925,'reactor']},
  'Turned Components':mill,'Stock Rod':mill,
  'Volatile Explosives':explosive,'Nitro Compounds':explosive,
  'Specter Fabric Sample':orders,'SR-16 Bio Agent Sample':orders,
  'Electronic Sensors':{hint:'检查公寓和商业区的技术包及可搜刮的电脑。',places:[-15,6924,-1]},
  'Comms Module':{hint:'搜服务器机房，或检查大型坠毁无人机侧面的面板。',places:[-1,6925,'drone','pier']},
  'Experimental Compounds':colossus,'Military Composites':colossus,
  'Nano-Structured Alloy':{hint:'主战坦克有机会掉落。也可以在 X01 场内打印。',places:[],target:'tank'},
  'Prototype RF Module':{hint:'搜 DBN 总部楼顶的直升机残骸，也可以在 X01 场内打印。',places:[6948]},
};

function resolveSpot(spot:Spot) {
  const container = typeof spot==='number' ? undefined : containers[spot];
  const area = markerById(typeof spot==='number' ? spot : containers[spot][0])!;
  const x = container?.[1] ?? area.x, y = container?.[2] ?? area.y;
  return {x,y,grid:gridOf(x,y),area:area.name,container:container?.[3]};
}

export const LOOT = MATERIALS.map(item=>{
  const guide = guides[item.name]!;
  return {...item,hint:guide.hint,target:guide.target,spots:guide.places.map(resolveSpot)};
});
export type LootItem = typeof LOOT[number];
