// Official names in English, Simplified and Traditional Chinese. Chinese comes
// from the official Call of Duty blog's zh-CN (cn/zh) and zh-TW (tw/zh) editions
// of the DMZ deep dives; the two are independent translations, not a script
// conversion (e.g. Deadtown is 鬼村 vs 死寂鎮). The official map guide itself is
// English-only.
//   own:   no official translation exists — ours.
//   fixed: the official zh-CN text has an obvious machine-translation slip; we
//          keep the evident intent (noted inline).

export type Lang = 'hans' | 'hant' | 'en';

export interface Term {
  hans: string;
  hant: string;
  aliases?: string[];
  own?: boolean;
  fixed?: boolean;
}

export const TERMS: Record<string, Term> = {
  'Zimo Radar': { hans: '济莫雷达站', hant: '濟莫雷達站', own: true },
  'Sever Stantsiya': { hans: '谢韦尔车站', hant: '謝韋爾車站', own: true },
  'Rudinsk City': { hans: '鲁金斯克市', hant: '魯金斯克市', own: true },
  'Krasny Sawmill': { hans: '克拉斯内锯木厂', hant: '克拉斯內鋸木廠', own: true },
  'Gornyy Selo': { hans: '戈尔内村', hant: '戈爾內村', own: true },
  'Ugolny Mine': { hans: '乌戈利内矿场', hant: '烏戈利內礦場', own: true },
  'Opera House': { hans: '歌剧院', hant: '歌劇院', own: true },
  Sawmill: { hans: '锯木厂', hant: '鋸木廠', own: true },
  Selo: { hans: '山村', hant: '山村', own: true },
  'Stantsiya 12': { hans: '12 号站', hant: '12 號站', own: true },
  // Mode and map.
  DMZ: { hans: '无人区', hant: '非軍事區' },
  Hajin: { hans: '河津', hant: '河津' },

  // Major points of interest (Hajin deep dive, "Hajin Map Locations").
  '14th Political Prison': { hans: '第14号政治监狱', hant: '第14號政治監獄' },
  'Chang-san Air Base': { hans: '长山空军基地', hant: '長山空軍基地' },
  Deadtown: { hans: '鬼村', hant: '死寂鎮' },
  'Imjin Farmland': { hans: '临津农场', hant: '臨津農場' },
  'Cheongun Village': { hans: '清云村', hant: '清雲村' },
  'Mirae General Hospital': { hans: '未来综合医院', hant: '未來綜合醫院' },
  'Cheonwang Peak Array': { hans: '天王峰天线阵', hant: '天王峰陣列' },
  'Haneul Nuclear Reactor': { hans: '天空核反应堆', hant: '韓蔚核反應爐' },
  'NuriGO Mall': { hans: '努里戈商场', hant: '努利歌購物中心' },
  'NuriGo Mall': { hans: '努里戈商场', hant: '努利歌購物中心' },
  'The Grid': { hans: '网格', hant: '電網區' },
  'Songdo Wharf': { hans: '松岛码头', hant: '松島碼頭' },
  'Wolves Stadium': { hans: '狼队体育场', hant: '狼隊體育場' },
  'Hajin River Heights': { hans: '河津河高地', hant: '河津河畔高地' },

  // Named areas inside the POIs (their threat-level lists).
  Prison: { hans: '监狱', hant: '監獄' },
  'The Fortress Prison Yard': { hans: '要塞监狱操场', hant: '堡壘監獄院子', aliases: ['监狱院子','监狱庭院','Prison Yard'] },
  'The Citadel': { hans: '坚守城池', hant: '要塞' },
  'Air Base Exterior': { hans: '空军基地外部', hant: '空軍基地外圍' },
  'Air Base Bunker': { hans: '空军基地地堡', hant: '空軍基地地堡' },
  'Deadtown Exterior': { hans: '鬼村外部', hant: '死寂鎮外圍' },
  'Re-Education Center': { hans: '再教育中心', hant: '教化中心' },
  'Farmland Exterior': { hans: '农场外围', hant: '農場外圍' },
  'Jeong Loading Dock': { hans: '郑氏装货区', hant: '鄭氏裝卸區', aliases: ['郑氏装卸区','郑氏码头','郑氏装货码头'] },
  'Rice Mill': { hans: '碾米厂', hant: '碾米廠' },
  'Russian Border Crossing': { hans: '俄罗斯边境口岸', hant: '俄羅斯邊境檢查站' },
  'Cheongun Outskirts': { hans: '清云郊区', hant: '清雲村郊區', fixed: true }, // zh-CN wrote 青云 here, 清云 everywhere else
  'Heavenly Luck Casino': { hans: '天运赌场', hant: '天運賭場' },
  'Russian Border': { hans: '俄罗斯边境', hant: '俄羅斯邊境' },
  'Reactor 01': { hans: '1 号反应堆', hant: '1 號反應爐', aliases: ['1号反应堆','一号反应堆','Reactor 1'] },
  'Reactor 02': { hans: '2 号反应堆', hant: '2 號反應爐', aliases: ['2号反应堆','二号反应堆','Reactor 2'] },
  Reactor: { hans: '反应堆', hant: '反應爐' },
  'South Korean Border Zone': { hans: '韩国边境区域', hant: '南韓邊境區' },
  'NuriGO East': { hans: '努里戈东区', hant: '努利歌東邊' },
  'NuriGO West': { hans: '努里戈西区', hant: '努利歌西邊', fixed: true }, // zh-CN: 努里高西侧
  'Netshin Tech Complex': { hans: '网新科技园', hant: '念信科技園區', aliases:['网新双塔','網新科技園','Netshin Technopark','Nenshin Tech Complex'] },
  'City Hall': { hans:'市政厅', hant:'市政廳', aliases:['河津市政厅'] },
  'Bubun Yard': { hans:'布本堆场', hant:'布本堆場', own:true },
  'La Grande Vie': { hans:'大生活酒店', hant:'大生活飯店', aliases:['豪华公寓','大生活公寓'] },
  'Hanwoori Design Complex': { hans:'韩宇利设计中心', hant:'韓宇利設計中心', own:false, aliases:['韩宇里设计园','韩屋里','艺术档案室','河津艺术中心'] },
  'Eun Pond': { hans:'恩池', hant:'恩池', own:true },
  'Tank Depot': { hans:'坦克车库', hant:'戰車車庫', own:true, aliases:['坦克库','坦克仓库'] },
  'Haksan School': { hans:'鹤山学校', hant:'鶴山學校', own:true },
  'Haejeok Radio Station': { hans:'海盗电台', hant:'海盜電台', own:true, aliases:['中继站'] },
  'Cheongun Rail Depot': { hans:'清云村火车站', hant:'清雲村火車站', own:true, aliases:['铁路仓库','Rail Depot'] },
  'Gangbyeon Apartments': { hans:'江边公寓', hant:'江邊公寓', own:true, aliases:['江边公寓 B 栋','Gangbyeon Apartment B'] },
  'Prison Encampment': { hans:'监狱营地', hant:'監獄營地', own:true },
  'NuriGO Underground Mall': { hans:'努里戈地下商场', hant:'努利歌地下商場', own:true, aliases:['地下购物区','地下商城'] },
  'Hotel Lucera': { hans:'卢塞拉酒店', hant:'盧塞拉酒店', aliases:['Lucera Hotel'], own:true },
  'DBN Headquarters': { hans: 'DBN指挥部', hant: 'DBN總部', fixed: true }, // zh-CN: DBN指挥部争夺
  'Hanex Bank': { hans: '韩士银行', hant: 'Hanex銀行' },
  'Minsok Art School': { hans: '民俗艺术学校', hant: '民俗藝術學校', aliases:['民族艺术学校'] },
  'Construction Zone': { hans: '施工区', hant: '施工區' },
  'Oamsik Turtle Island': { hans: '奥姆西克龟岛', hant: '烏龜島' },
  'Oamsik Turtle Islands': { hans: '奥姆西克龟岛', hant: '烏龜島', aliases:['Oamsik Turtle Island','乌岩龟岛'] },
  'Shoreline Station': { hans: '海岸站', hant: '海岸車站' },
  Theatre: { hans: '剧院', hant: '劇院', aliases:['露天剧院','露天剧场','Theater'] },
  'South Island': { hans: '南岛', hant: '南島' },
  'Jinseo Park Towers': { hans: '镇西公园大厦', hant: '錦西公園大樓', aliases:['进西朴玄俊大厦'], fixed: true }, // zh-CN: 进西朴玄俊大厦

  // Minor points of interest.
  'Hajin River': { hans: '河津河', hant: '河津河' },
  'Tong-il Village': { hans: '统一村', hant: '統一村' },
  'Revolution Dam': { hans: '革命大坝', hant: '革命水壩' },
  'Pyonghwa Village': { hans: '平和村', hant: '和平村' },
  'Imjin Suburb': { hans: '临津郊区', hant: '臨津郊區' },
  'Mujin Pass': { hans: '木槿山口', hant: '無等山口' },
  'Daesong Ridge': { hans: '大松岭', hant: '大成嶺' },
  'Namjin Riverside': { hans: '南进河畔', hant: '南鎮河濱' },
  'Hanrim Village': { hans: '寒林村', hant: '翰林村' },

  // Official map labels the blogs never mention.
  'Jayon Warehouses': { hans: '自然仓库', hant: '自然倉庫', own: true },
  'Russian Border Crossing (West)': { hans: '俄罗斯边境口岸（西）', hant: '俄羅斯邊境檢查站（西）' },
  'Russian Border Crossing (East)': { hans: '俄罗斯边境口岸（东）', hant: '俄羅斯邊境檢查站（東）' },
  'Songdo Pier': { hans: '松岛栈桥', hant: '松島棧橋', own: true },
  'Admin Complex No. 2': { hans: '第2行政综合楼', hant: '第2行政綜合大樓', own: true },

  // Tac-Map location types ("Locations of Interest").
  'Gas Station': { hans: '加油站', hant: '加油站' },
  'Marine Gas Station': { hans: '海上加油站', hant: '濱海加油站' },
  'Fire Station': { hans: '消防局', hant: '消防局' },
  'Police Station': { hans: '警察局', hant: '警察局' },
  Clinic: { hans: '诊所', hant: '診所' },
  Exfil: { hans: '撤离点', hant: '撤離點' },
  'Ammo Armor Cache': { hans: '弹药护甲补给', hant: '彈藥與裝甲箱' },
  'UAV Tower': { hans: '无人机控制塔', hant: 'UAV塔台', aliases: ['无人机塔'] },
  'Compound Alpha': { hans: 'A 据点', hant: 'A 營區', own: true },
  'Compound Bravo': { hans: 'B 据点', hant: 'B 營區', own: true },
  'Compound Charlie': { hans: 'C 据点', hant: 'C 營區', own: true },
  'Compound Delta': { hans: 'D 据点', hant: 'D 營區', own: true },
  'Compound Echo': { hans: 'E 据点', hant: 'E 營區', own: true },
  'Compound Foxtrot': { hans: 'F 据点', hant: 'F 營區', own: true },
  'Compound Golf': { hans: 'G 据点', hant: 'G 營區', own: true },
  Compound: { hans: '据点', hant: '營區' },
  'Bounty Station': { hans: '悬赏站', hant: '賞金合約站' },
  'SAM Site': { hans: '防空导弹阵地', hant: '地對空飛彈基地' },
  'Lieutenant Tower': { hans: '猎杀军官塔', hant: '中尉獵殺塔台', aliases: ['猎杀中尉塔', '军官猎杀塔'] },
  Fortress: { hans: '要塞', hant: '堡壘' },

  // Threat levels.
  Low: { hans: '低', hant: '低' },
  Medium: { hans: '中等', hant: '中' },
  High: { hans: '高', hant: '高' },
  Critical: { hans: '重大', hant: '超高' },
  Extreme: { hans: '极高', hant: '極高' },

  // Vehicles.
  Camper: { hans: '露营车', hant: '露營車' },
  Sedan: { hans: '轿车', hant: '轎車' },
  Grizzly: { hans: '“灰熊”吉普车', hant: 'Grizzly' },
  Dreadnought: { hans: 'Dreadnought', hant: 'Dreadnought', fixed: true }, // zh-CN: 空中炮艇 (it is an SUV)
  'Polaris Dagor A1': { hans: '北极星 DAGOR A1', hant: 'Polaris DAGOR A1' },
  LTV: { hans: '轻型战术车', hant: 'LTV' },
  'Cargo Truck': { hans: '货运卡车', hant: '貨車' },
  'D50 Radar Flatbed': { hans: 'D50雷达平板车', hant: 'D50雷達平板車' },
  Train: { hans: '列车', hant: '火車' },
  Tram: { hans: '单轨列车', hant: '輕軌' },
  RHIB: { hans: '坚壳充气快艇', hant: 'RHIB' },
  Heli: { hans: '直升机', hant: '直升機' },
  'Heavy Chopper': { hans: '重型直升机', hant: '重型直升機' },
  Monarch: { hans: '君主', hant: 'Monarch' },
};

export function term(name: string, lang: Lang): string {
  if (lang === 'en') return name;
  return TERMS[name]?.[lang] ?? name;
}

export const LANG_LABEL: Record<Lang, string> = { hans: '简', hant: '繁', en: 'EN' };
export const LANG_NAME: Record<Lang, string> = { hans: '简体中文', hant: '繁體中文', en: 'English' };
