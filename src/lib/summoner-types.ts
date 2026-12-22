export interface RankEntry {
  queueType: string;
  tier: string;
  rank: string;
  leaguePoints: number;
  wins: number;
  losses: number;
}

export interface MatchParticipant {
  puuid: string;
  gameName: string;
  tagLine: string;
  teamId: number; // 100 xanh, 200 đỏ
  championName: string; // id chữ Data Dragon, vd Ahri
  championId: number;
  win: boolean;
  kills: number;
  deaths: number;
  assists: number;
  cs: number;
  goldEarned: number;
  damageDealt: number;
  visionScore: number;
  items: number[];
  position: string; // có thể rỗng ở ARAM/Mayhem
  summoner1Id: number;
  summoner2Id: number;
  keystoneIcon: string | null; // URL icon ngọc chính
  isSelf: boolean;
}

export interface MatchSummary {
  matchId: string;
  championName: string;
  championId: number;
  win: boolean;
  kills: number;
  deaths: number;
  assists: number;
  cs: number;
  goldEarned: number;
  damageDealt: number;
  visionScore: number;
  items: number[];
  queueId: number;
  gameMode: string;
  durationSec: number;
  endTimestamp: number;
  position: string;
  participants: MatchParticipant[]; // đủ 10 người để mở chi tiết, không gọi thêm API
}

export interface LiveParticipant {
  gameName: string;
  tagLine: string;
  teamId: number;
  championId: number;
  championKey: string; // id chữ Data Dragon, rỗng nếu không tra được
  championDisplayName: string;
  summoner1Id: number;
  summoner2Id: number;
  isSelf: boolean;
  rank: string | null; // vd "Kim Cương I · 75 LP", null nếu chưa có/không lấy được
}

export interface LiveGame {
  queueId: number;
  gameMode: string;
  gameLengthSec: number; // có thể âm lúc mới vào trận
  participants: LiveParticipant[];
}

export interface ChampionMastery {
  championId: number;
  championKey: string;
  championDisplayName: string;
  level: number;
  points: number;
  chestGranted: boolean;
  lastPlayTime: number;
}

export interface RecentStats {
  games: number;
  wins: number;
  winRate: number; // %
  avgKills: number;
  avgDeaths: number;
  avgAssists: number;
  kda: number;
  topChampions: Array<{ championName: string; games: number; wins: number }>;
}

export interface SummonerResponse {
  demo: boolean;
  version: string;
  region: string;
  profile: {
    gameName: string;
    tagLine: string;
    summonerLevel: number;
    profileIconId: number;
  };
  ranks: RankEntry[];
  matches: MatchSummary[];
  liveGame: LiveGame | null; // null = không trong trận
  masteries: ChampionMastery[];
  stats: RecentStats | null;
}

export interface SummonerError {
  error: string;
  code: string;
  hint?: string;
}
