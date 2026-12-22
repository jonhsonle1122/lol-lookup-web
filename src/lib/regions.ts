// Server (platform) -> regional routing của Riot API.
// account-v1 + match-v5 dùng routing; summoner-v4 + league-v4 dùng platform.
export interface RegionInfo {
  code: string; // hiển thị / query param
  label: string;
  platform: string; // vn2, kr, euw1, na1
  routing: string; // sea, asia, europe, americas
}

export const REGIONS: RegionInfo[] = [
  { code: "VN2", label: "Việt Nam (VN2)", platform: "vn2", routing: "sea" },
  { code: "KR", label: "Hàn Quốc (KR)", platform: "kr", routing: "asia" },
  { code: "EUW", label: "Tây Âu (EUW)", platform: "euw1", routing: "europe" },
  { code: "NA", label: "Bắc Mỹ (NA)", platform: "na1", routing: "americas" },
];

export function findRegion(code: string | null | undefined): RegionInfo {
  return (
    REGIONS.find((r) => r.code === (code ?? "").toUpperCase()) ?? REGIONS[0]
  );
}
