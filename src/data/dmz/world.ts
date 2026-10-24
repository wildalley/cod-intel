// Vehicles, enemies and Tac-Map location types: official Hajin deep dive.

export interface Vehicle {
  name: string;
  zh: string;
  type: '地面' | '轨道' | '水上' | '空中';
  desc: string;
  playable: boolean;
}

export const VEHICLES: Vehicle[] = [
  { name: 'Camper', zh: '露营车', type: '地面', desc: '无防护的移动车辆，避免正面火力。', playable: true },
  { name: 'Sedan', zh: '轿车', type: '地面', desc: '民用小轿车，不适合战斗，胜在快速代步。', playable: true },
  { name: 'Grizzly', zh: '灰熊', type: '地面', desc: '苏联设计的战地车，装甲轻、灵活，适合打了就跑。', playable: true },
  { name: 'Dreadnought', zh: '阿斯顿·马丁 Dreadnought', type: '地面', desc: '全驱战术 SUV，装甲好、越野强、速度快。', playable: true },
  { name: 'Polaris Dagor A1', zh: 'Dagor A1', type: '地面', desc: '快速部署的越野战术车，可载满一队人和装备。也是 5,000 现金的渗透方式。', playable: true },
  { name: 'LTV', zh: '轻型战术车', type: '地面', desc: '轻型战斗平台，可选装 .50 机枪。也是 25,000 现金的渗透方式。', playable: true },
  { name: 'Cargo Truck', zh: '货运卡车', type: '地面', desc: '柴油模块化平台，双座驾驶室和平板货斗。', playable: true },
  { name: 'D50 Radar Flatbed', zh: 'D50 雷达平板车', type: '地面', desc: '车载无人侦察机的平板车。', playable: true },
  { name: 'Train', zh: '火车', type: '轨道', desc: '自动运行的民用列车，沿蜿蜒线路经过多个南韩地点。', playable: false },
  { name: 'Tram', zh: '单轨电车', type: '轨道', desc: '缓慢的高架单轨，环绕河津市外围。', playable: false },
  { name: 'RHIB', zh: '硬壳充气艇', type: '水上', desc: '特种作战高速充气艇。', playable: true },
  { name: 'Heli', zh: '直升机', type: '空中', desc: '双引擎战斗直升机。', playable: true },
  { name: 'Heavy Chopper', zh: '重型直升机', type: '空中', desc: '重装甲运输直升机，有诱饵弹；驾驶员离座时自动悬停。很少由玩家驾驶。', playable: false },
  { name: 'Monarch', zh: '帝王', type: '空中', desc: '双旋翼重型直升机，负责撤离，由系统控制。', playable: false },
];

export const VEHICLE_NOTES = ['DMZ 里的载具需要加油和维修，在加油站补给（海上加油站对船最有用）；战区里不需要。'];

export const ENEMIES: { name: string; zh: string }[] = [
  { name: 'Tier 1 North Korean Grunts', zh: '一级：朝鲜步兵' },
  { name: 'Tier 2 Armored Soldiers', zh: '二级：装甲士兵' },
  { name: 'Tier 3 Armored, Gas Masked Soldiers', zh: '三级：戴防毒面具的装甲士兵' },
  { name: 'Tier 4 Faceless Armored Soldiers', zh: '四级：无面装甲士兵' },
  { name: 'Autonomous Combat Drone Swarm', zh: '自主战斗无人机群' },
  { name: 'Autonomous LMG Combat Drone', zh: '自主机枪无人机' },
  { name: 'Autonomous Quadrupeds: K9', zh: '机器犬 K9（多在地下）' },
  { name: 'Attack Infantry Helicopter Patrols', zh: '攻击直升机巡逻' },
  { name: 'Road Convoys', zh: '公路车队' },
];

export const LOCATION_TYPES: { name: string; zh: string; desc: string }[] = [
  { name: 'Gas Stations', zh: '加油站', desc: '维修、加油，补充随身油桶。' },
  { name: 'Marine Gas Stations', zh: '海上加油站', desc: '小码头加两台油泵，船只补给最方便。' },
  { name: 'Fire Stations', zh: '消防局', desc: '红色建筑，有敌人；可找到辐射防护装备和降落伞。' },
  { name: 'Police Stations', zh: '警察局', desc: '蓝色建筑，房间多，有军用装备和上锁的军械库。' },
  { name: 'Clinics', zh: '诊所', desc: '绿色外墙，医疗物资；当心埋伏伤员的玩家。' },
  { name: 'Exfils', zh: '撤离点', desc: '绿色烟雾标记，呼叫直升机后坚守到它到达；也可以用富尔顿气球或信号弹撤离。撤离点常被其他小队埋伏。' },
  { name: 'Ammo & Armor Caches', zh: '弹药护甲补给', desc: '补充弹药和护甲板，使用后有冷却。' },
  { name: 'UAV Towers', zh: '无人机塔', desc: '激活完成支线行动，得现金并扫描附近玩家和敌人。' },
  { name: 'Compounds', zh: '据点', desc: '重兵把守的军事据点，战利品更好，常有 LTV 等装甲车。' },
  { name: 'Bounty Stations', zh: '悬赏站', desc: '查看本局悬赏、花钱买通缉玩家的位置，或付钱清掉自己的悬赏。' },
  { name: 'SAM Sites', zh: '防空导弹阵地', desc: '破解控制电脑并坚守，夺取后自动攻击敌方飞行器，对死亡潜行者特别有效。' },
  { name: 'Lieutenant Hunts', zh: '军官猎杀塔', desc: '爬上通信塔用顶部电脑获取附近军官情报，完成支线行动。' },
];
