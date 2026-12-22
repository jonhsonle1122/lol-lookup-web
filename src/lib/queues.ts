// Nhãn hàng đợi tiếng Việt. queueId đối chiếu queues.json chính thức của Riot
// (static.developer.riotgames.com/docs/lol/queues.json): 2400 = ARAM: Mayhem.
export const QUEUE_LABELS: Record<number, string> = {
  400: "Chọn ẩn (Thường)",
  420: "Xếp hạng đơn/đôi",
  430: "Đánh thường",
  440: "Xếp hạng linh hoạt",
  450: "ARAM",
  490: "Quickplay",
  700: "Clash",
  720: "ARAM Clash",
  900: "URF",
  1020: "Một cho Tất cả",
  1300: "Nexus Blitz",
  1400: "Ultimate Spellbook",
  1700: "Arena",
  1710: "Arena",
  1900: "URF (Pick)",
  2000: "Hướng dẫn",
  2010: "Hướng dẫn",
  2020: "Hướng dẫn",
  2400: "ARAM Mayhem",
};

export function queueLabel(queueId: number, gameMode?: string): string {
  if (QUEUE_LABELS[queueId]) return QUEUE_LABELS[queueId];
  if (gameMode === "ARAM") return "ARAM";
  if (gameMode === "CHERRY") return "Arena";
  if (gameMode === "URF") return "URF";
  if (gameMode === "CLASSIC") return "Summoner's Rift";
  return gameMode ? `Chế độ ${gameMode}` : "Chế độ khác";
}
