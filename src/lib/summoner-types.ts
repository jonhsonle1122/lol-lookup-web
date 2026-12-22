export interface RankEntry {
  queueType: string; // RANKED_SOLO_5x5 | RANKED_FLEX_SR
  tier: string;
  rank: string;
  leaguePoints: number;
  wins: number;
  losses: number;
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
}

export interface SummonerResponse {
  demo: boolean;
  version: string; // Data Dragon version để dựng URL icon
  region: string;
  profile: {
    gameName: string;
    tagLine: string;
    summonerLevel: number;
    profileIconId: number;
  };
  ranks: RankEntry[];
  matches: MatchSummary[];
}

export interface SummonerError {
  error: string;
  code: string;
  hint?: string;
}
