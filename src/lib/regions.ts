// Server (platform) -> regional routing của Riot API.
// account-v1 chỉ có americas/asia/europe/esports (KHÔNG có "sea"):
// tài khoản VN phải tra qua "asia". match-v5 của VN dùng "sea".
// summoner-v4 + league-v4 dùng platform (vn2, kr, euw1, na1).
export interface RegionInfo {
  code: string; // hiển thị / query param
  label: string;
  platform: string; // vn2, kr, euw1, na1
  accountRouting: string; // americas, asia, europe (account-v1)
  matchRouting: string; // sea, asia, europe, americas (match-v5)
}

export const REGIONS: RegionInfo[] = [
  {
    code: "VN2",
    label: "Việt Nam (VN2)",
    platform: "vn2",
    accountRouting: "asia",
    matchRouting: "sea",
  },
  {
    code: "KR",
    label: "Hàn Quốc (KR)",
    platform: "kr",
    accountRouting: "asia",
    matchRouting: "asia",
  },
  {
    code: "EUW",
    label: "Tây Âu (EUW)",
    platform: "euw1",
    accountRouting: "europe",
    matchRouting: "europe",
  },
  {
    code: "NA",
    label: "Bắc Mỹ (NA)",
    platform: "na1",
    accountRouting: "americas",
    matchRouting: "americas",
  },
];

export function findRegion(code: string | null | undefined): RegionInfo {
  return (
    REGIONS.find((r) => r.code === (code ?? "").toUpperCase()) ?? REGIONS[0]
  );
}
