// DỮ LIỆU MẪU cho MVP.
// Tier list / build / ngọc bên dưới là số liệu minh họa, KHÔNG phải thống kê
// trận đấu thật. Muốn có số thật cần thu thập lượng lớn trận qua Riot API
// (production key) rồi tự thống kê — xem README.md.

export interface TierEntry {
  championId: string;
  role: string;
  tier: "S" | "A" | "B";
  winRate: number; // mẫu
  pickRate: number; // mẫu
}

export const SAMPLE_TIER_LIST: TierEntry[] = [
  { championId: "Ahri", role: "Đường Giữa", tier: "S", winRate: 52.1, pickRate: 11.4 },
  { championId: "LeeSin", role: "Đi Rừng", tier: "S", winRate: 51.6, pickRate: 14.2 },
  { championId: "Jinx", role: "Xạ Thủ", tier: "S", winRate: 52.4, pickRate: 13.8 },
  { championId: "Yasuo", role: "Đường Giữa", tier: "A", winRate: 50.3, pickRate: 15.1 },
  { championId: "Thresh", role: "Hỗ Trợ", tier: "A", winRate: 51.0, pickRate: 9.6 },
  { championId: "Darius", role: "Đường Trên", tier: "A", winRate: 50.8, pickRate: 8.9 },
  { championId: "Lux", role: "Hỗ Trợ", tier: "A", winRate: 50.5, pickRate: 10.7 },
  { championId: "Zed", role: "Đường Giữa", tier: "B", winRate: 49.4, pickRate: 9.1 },
  { championId: "Garen", role: "Đường Trên", tier: "B", winRate: 50.1, pickRate: 6.3 },
  { championId: "Ezreal", role: "Xạ Thủ", tier: "B", winRate: 49.2, pickRate: 16.5 },
];

export const FEATURED_CHAMPION_IDS = [
  "Ahri",
  "Yasuo",
  "LeeSin",
  "Jinx",
  "Thresh",
  "Lux",
  "Zed",
  "Darius",
];

export interface SampleBuild {
  primaryTreeId: number;
  keystoneId: number;
  minorRuneIds: number[];
  secondaryTreeId: number;
  secondaryRuneIds: number[];
  itemIds: number[];
  skillOrder: string[]; // thứ tự ưu tiên, vd ["Q","W","E"]
  spells: string;
}

// Build mẫu theo vai trò chính (tags[0]) — icon/tên trang bị & ngọc là thật
// từ Data Dragon, nhưng lựa chọn build là minh họa, không phải thống kê.
const BUILDS_BY_TAG: Record<string, SampleBuild> = {
  Mage: { primaryTreeId:8200, keystoneId:8214, minorRuneIds:[8226,8210,8237], secondaryTreeId:8300, secondaryRuneIds:[8345,8347], itemIds:[3003,3020,3089,3135,3157,3041], skillOrder:["Q","W","E"], spells:"Tốc Biến + Thiêu Đốt" },
  Fighter: { primaryTreeId:8000, keystoneId:8010, minorRuneIds:[9111,9104,8299], secondaryTreeId:8400, secondaryRuneIds:[8444,8451], itemIds:[3071,3047,3053,6333,3026,3033], skillOrder:["Q","E","W"], spells:"Tốc Biến + Dịch Chuyển" },
  Assassin: { primaryTreeId:8100, keystoneId:8112, minorRuneIds:[8143,8137,8135], secondaryTreeId:8000, secondaryRuneIds:[9111,8014], itemIds:[3142,3158,6691,3814,6694,3026], skillOrder:["Q","E","W"], spells:"Tốc Biến + Thiêu Đốt" },
  Tank: { primaryTreeId:8400, keystoneId:8439, minorRuneIds:[8446,8429,8451], secondaryTreeId:8300, secondaryRuneIds:[8345,8347], itemIds:[3068,3047,3075,3143,3065,3193], skillOrder:["Q","W","E"], spells:"Tốc Biến + Dịch Chuyển" },
  Marksman: { primaryTreeId:8000, keystoneId:8008, minorRuneIds:[9111,9104,8014], secondaryTreeId:8100, secondaryRuneIds:[8139,8135], itemIds:[6672,3006,3085,3031,3036,3139], skillOrder:["Q","W","E"], spells:"Tốc Biến + Hồi Máu" },
  Support: { primaryTreeId:8400, keystoneId:8465, minorRuneIds:[8463,8429,8453], secondaryTreeId:8300, secondaryRuneIds:[8345,8347], itemIds:[3850,3158,3190,3050,3504,2055], skillOrder:["Q","E","W"], spells:"Tốc Biến + Thiêu Đốt" },
};

export function sampleBuildFor(tags: string[]): SampleBuild {
  return BUILDS_BY_TAG[tags[0]] ?? BUILDS_BY_TAG.Fighter;
}

// Chuỗi nâng kỹ năng 18 cấp mẫu từ thứ tự ưu tiên (R ở 6/11/16).
export function sampleSkillSequence(priority: string[]): string[] {
  const seq: string[] = [];
  const counts: Record<string, number> = { Q:0, W:0, E:0, R:0 };
  for (let level = 1; level <= 18; level++) {
    let pick: string;
    if ([6,11,16].includes(level)) pick = "R";
    else if (level <= 3) pick = priority[level-1];
    else pick = priority.find(k => counts[k] < 5) ?? priority[2];
    counts[pick]++; seq.push(pick);
  }
  return seq;
}

// Tướng khắc chế MẪU: chọn xác định theo vai trò + mã tướng, tỉ lệ thắng minh họa.
const COUNTER_POOL: Record<string, string[]> = {
  Mage:["Zed","Yasuo","Katarina","Fizz","Ahri","Lux"],
  Fighter:["Darius","Jax","Camille","Renekton","Garen","Aatrox"],
  Assassin:["Lissandra","Malzahar","Pantheon","Renekton","Galio","Ahri"],
  Tank:["Darius","Fiora","Camille","Vayne","Gnar","Aatrox"],
  Marksman:["Caitlyn","Draven","Samira","Ashe","Jinx","Ezreal"],
  Support:["Leona","Nautilus","Morgana","Thresh","Lulu","Karma"],
};
export function sampleCounters(championId: string, tags: string[]): Array<{championId:string; sampleWinRate:number}> {
  const pool = (COUNTER_POOL[tags[0]] ?? COUNTER_POOL.Fighter).filter(id => id !== championId);
  let hash = 0; for (const ch of championId) hash = (hash*31 + ch.charCodeAt(0)) % 997;
  return pool.slice(0,5).map((id,i)=>({ championId:id, sampleWinRate: +(46 + ((hash+i*7)%35)/10).toFixed(1) }));
}
