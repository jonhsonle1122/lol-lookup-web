// Lịch sử tra cứu gần đây lưu ở localStorage của trình duyệt người dùng.
export interface RecentSearch {
  name: string;
  tag: string;
  region: string;
  at: number;
}
const KEY = "riftlookup-recent-searches";
const MAX = 8;

export function loadRecentSearches(): RecentSearch[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RecentSearch[];
    return Array.isArray(parsed) ? parsed.slice(0, MAX) : [];
  } catch {
    return [];
  }
}

export function saveRecentSearch(entry: Omit<RecentSearch, "at">) {
  try {
    const list = loadRecentSearches().filter(
      (e) =>
        !(
          e.name.toLowerCase() === entry.name.toLowerCase() &&
          e.tag.toLowerCase() === entry.tag.toLowerCase() &&
          e.region === entry.region
        ),
    );
    list.unshift({ ...entry, at: Date.now() });
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
  } catch {
    /* localStorage bị chặn thì bỏ qua */
  }
}

export function clearRecentSearches() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* bỏ qua */
  }
}

export const SAMPLE_RIOT_IDS: Array<{ name: string; tag: string; region: string; label: string }> = [
  { name: "Hide on bush", tag: "KR1", region: "KR", label: "Hide on bush#KR1 · KR" },
  { name: "Đứng Trong Bụi", tag: "57851", region: "VN2", label: "Đứng Trong Bụi#57851 · VN2" },
];
