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
  runes: { primary: string; keystone: string; secondary: string };
  items: string[];
  skillOrder: string;
  spells: string;
}

// Build mẫu theo vai trò chính (tags[0] của Data Dragon) — minh họa giao diện.
const BUILDS_BY_TAG: Record<string, SampleBuild> = {
  Mage: {
    runes: { primary: "Pháp Thuật", keystone: "Triệu Hồi Aery", secondary: "Cảm Hứng" },
    items: ["Quyền Trượng Thiên Thần", "Giày Pháp Sư", "Mũ Phù Thủy Rabadon", "Trượng Hư Vô", "Đồng Hồ Cát Zhonya", "Sách Chiêu Hồn Mejai"],
    skillOrder: "Q → W → E",
    spells: "Tốc Biến + Thiêu Đốt",
  },
  Fighter: {
    runes: { primary: "Chuẩn Xác", keystone: "Chinh Phục", secondary: "Kiên Định" },
    items: ["Rìu Đen", "Giày Thép Gai", "Móng Vuốt Sterak", "Vũ Điệu Tử Thần", "Giáp Thiên Thần", "Lời Nhắc Tử Vong"],
    skillOrder: "Q → E → W",
    spells: "Tốc Biến + Dịch Chuyển",
  },
  Assassin: {
    runes: { primary: "Áp Đảo", keystone: "Sốc Điện", secondary: "Chuẩn Xác" },
    items: ["Kiếm Ma Youmuu", "Giày Khai Sáng Ionia", "Dạ Kiếm Draktharr", "Áo Choàng Bóng Tối", "Thương Phục Hận Serylda", "Giáp Thiên Thần"],
    skillOrder: "Q → E → W",
    spells: "Tốc Biến + Thiêu Đốt",
  },
  Tank: {
    runes: { primary: "Kiên Định", keystone: "Dư Chấn", secondary: "Cảm Hứng" },
    items: ["Khiên Thái Dương", "Giày Thép Gai", "Giáp Gai", "Khiên Băng Randuin", "Giáp Tâm Linh", "Thú Tượng Thạch Giáp"],
    skillOrder: "Q → W → E",
    spells: "Tốc Biến + Dịch Chuyển",
  },
  Marksman: {
    runes: { primary: "Chuẩn Xác", keystone: "Nhịp Độ Chết Người", secondary: "Áp Đảo" },
    items: ["Móc Diệt Thủy Quái", "Giày Cuồng Nộ", "Cuồng Cung Runaan", "Vô Cực Kiếm", "Nỏ Thần Dominik", "Đao Thủy Ngân"],
    skillOrder: "Q → W → E",
    spells: "Tốc Biến + Hồi Máu",
  },
  Support: {
    runes: { primary: "Kiên Định", keystone: "Hộ Vệ", secondary: "Cảm Hứng" },
    items: ["Lưỡi Gươm Đoạt Thuật", "Giày Khai Sáng Ionia", "Dây Chuyền Iron Solari", "Tụ Bão Zeke", "Lư Hương Sôi Sục", "Mắt Kiểm Soát"],
    skillOrder: "Q → E → W",
    spells: "Tốc Biến + Thiêu Đốt",
  },
};

export function sampleBuildFor(tags: string[]): SampleBuild {
  return BUILDS_BY_TAG[tags[0]] ?? BUILDS_BY_TAG.Fighter;
}
