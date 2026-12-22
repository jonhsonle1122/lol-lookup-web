import { NextRequest, NextResponse } from "next/server";
import { getChampionIdMap, getLatestVersion, getRuneIconMap } from "@/lib/ddragon";
import { findRegion } from "@/lib/regions";
import type {
  ChampionMastery,
  LiveGame,
  MatchParticipant,
  MatchSummary,
  RankEntry,
  RecentStats,
  SummonerResponse,
} from "@/lib/summoner-types";

// GET /api/summoner?name=<gameName>&tag=<tagLine>&region=VN2|KR|EUW|NA
// RIOT_API_KEY chỉ đọc ở server (env), không bao giờ gửi xuống client.
// Không có key -> trả dữ liệu DEMO ghi rõ demo: true.

export const dynamic = "force-dynamic";

const MATCH_COUNT = 10;

class RiotError extends Error {
  constructor(
    public status: number,
    message: string,
    public retryAfter?: string | null,
  ) {
    super(message);
  }
}

async function riotFetch<T>(url: string, apiKey: string): Promise<T> {
  const res = await fetch(url, {
    headers: { "X-Riot-Token": apiKey },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new RiotError(
      res.status,
      `Riot API ${res.status}`,
      res.headers.get("retry-after"),
    );
  }
  return (await res.json()) as T;
}

// Cache rank live game theo puuid 10 phút — 10 người/trận, tránh đốt quota.
const liveRankCache = new Map<string, { expires: number; rank: string | null }>();
const TIER_VI: Record<string,string> = { IRON:"Sắt",BRONZE:"Đồng",SILVER:"Bạc",GOLD:"Vàng",PLATINUM:"Bạch Kim",EMERALD:"Lục Bảo",DIAMOND:"Kim Cương",MASTER:"Cao Thủ",GRANDMASTER:"Đại Cao Thủ",CHALLENGER:"Thách Đấu" };
async function liveRank(platform: string, puuid: string | undefined, apiKey: string): Promise<string | null> {
  if (!puuid) return null;
  const hit = liveRankCache.get(puuid);
  if (hit && hit.expires > Date.now()) return hit.rank;
  let rank: string | null = null;
  try {
    const entries = await riotFetch<LeagueEntryDto[]>(
      `https://${platform}.api.riotgames.com/lol/league/v4/entries/by-puuid/${puuid}`, apiKey);
    const solo = entries.find(e => e.queueType === "RANKED_SOLO_5x5") ?? entries[0];
    if (solo) rank = `${TIER_VI[solo.tier] ?? solo.tier} ${solo.rank} · ${solo.leaguePoints} LP`;
  } catch { rank = null; }
  liveRankCache.set(puuid, { expires: Date.now() + 10*60*1000, rank });
  return rank;
}

interface AccountDto {
  puuid: string;
  gameName: string;
  tagLine: string;
}
interface SummonerDto {
  puuid: string;
  profileIconId: number;
  summonerLevel: number;
}
interface LeagueEntryDto {
  queueType: string;
  tier: string;
  rank: string;
  leaguePoints: number;
  wins: number;
  losses: number;
}
interface MatchDto {
  metadata: { matchId: string };
  info: {
    queueId: number;
    gameMode: string;
    gameDuration: number;
    gameEndTimestamp?: number;
    gameCreation: number;
    participants: Array<{
      puuid: string;
      riotIdGameName?: string;
      riotIdTagline?: string;
      summonerName?: string;
      teamId: number;
      summoner1Id: number;
      summoner2Id: number;
      perks?: {
        styles: Array<{
          description: string;
          selections: Array<{ perk: number }>;
        }>;
      };
      championName: string;
      championId: number;
      win: boolean;
      kills: number;
      deaths: number;
      assists: number;
      totalMinionsKilled: number;
      neutralMinionsKilled: number;
      goldEarned: number;
      totalDamageDealtToChampions: number;
      visionScore: number;
      teamPosition: string;
      item0: number;
      item1: number;
      item2: number;
      item3: number;
      item4: number;
      item5: number;
      item6: number;
    }>;
  };
}

interface SpectatorDto {
  gameQueueConfigId: number;
  gameMode: string;
  gameLength: number;
  participants: Array<{
    puuid?: string;
    riotId?: string;
    summonerName?: string;
    teamId: number;
    championId: number;
    spell1Id: number;
    spell2Id: number;
  }>;
}
interface MasteryDto {
  championId: number;
  championLevel: number;
  championPoints: number;
  chestGranted: boolean;
  lastPlayTime: number;
}

function computeStats(matches: MatchSummary[]): RecentStats | null {
  if (matches.length === 0) return null;
  const wins = matches.filter((m) => m.win).length;
  const sum = (f: (m: MatchSummary) => number) =>
    matches.reduce((a, m) => a + f(m), 0);
  const kills = sum((m) => m.kills);
  const deaths = sum((m) => m.deaths);
  const assists = sum((m) => m.assists);
  const byChamp = new Map<string, { games: number; wins: number }>();
  for (const m of matches) {
    const e = byChamp.get(m.championName) ?? { games: 0, wins: 0 };
    e.games += 1;
    if (m.win) e.wins += 1;
    byChamp.set(m.championName, e);
  }
  return {
    games: matches.length,
    wins,
    winRate: Math.round((wins / matches.length) * 100),
    avgKills: +(kills / matches.length).toFixed(1),
    avgDeaths: +(deaths / matches.length).toFixed(1),
    avgAssists: +(assists / matches.length).toFixed(1),
    kda: deaths === 0 ? kills + assists : +((kills + assists) / deaths).toFixed(2),
    topChampions: [...byChamp.entries()]
      .map(([championName, v]) => ({ championName, ...v }))
      .sort((a, b) => b.games - a.games)
      .slice(0, 3),
  };
}

function demoResponse(
  version: string,
  name: string,
  tag: string,
  region: string,
): SummonerResponse {
  const now = Date.now();
  const demoMatches: Array<
    [string, number, boolean, number, number, number, string]
  > = [
    ["Ahri", 103, true, 9, 3, 11, "MIDDLE"],
    ["LeeSin", 64, true, 7, 4, 13, "JUNGLE"],
    ["Jinx", 222, false, 8, 7, 6, "BOTTOM"],
    ["Yasuo", 157, true, 12, 5, 8, "MIDDLE"],
    ["Thresh", 412, false, 2, 6, 18, "UTILITY"],
    ["Lux", 99, true, 6, 2, 14, "MIDDLE"],
    ["Zed", 238, false, 10, 9, 4, "MIDDLE"],
    ["Darius", 122, true, 8, 4, 5, "TOP"],
    ["Ezreal", 81, true, 7, 3, 9, "BOTTOM"],
    ["Garen", 86, false, 5, 6, 7, "TOP"],
  ];
  return {
    demo: true,
    version,
    region,
    profile: {
      gameName: name || "Người Chơi Mẫu",
      tagLine: tag || "DEMO",
      summonerLevel: 247,
      profileIconId: 29,
    },
    ranks: [
      {
        queueType: "RANKED_SOLO_5x5",
        tier: "EMERALD",
        rank: "II",
        leaguePoints: 64,
        wins: 132,
        losses: 118,
      },
      {
        queueType: "RANKED_FLEX_SR",
        tier: "PLATINUM",
        rank: "I",
        leaguePoints: 23,
        wins: 41,
        losses: 38,
      },
    ],
    matches: demoMatches.map(
      ([championName, championId, win, kills, deaths, assists, position], i) => {
        const self: MatchParticipant = {
          puuid: "demo-self",
          gameName: name || "Người Chơi Mẫu",
          tagLine: tag || "DEMO",
          teamId: 100,
          championName,
          championId,
          win,
          kills,
          deaths,
          assists,
          cs: 180 + i * 7,
          goldEarned: 11500 + i * 320,
          damageDealt: 18900 + i * 410,
          visionScore: 24 + i,
          items: [6655, 3020, 3089, 3135, 3157, 0, 3364],
          position,
          summoner1Id: 4,
          summoner2Id: 14,
          keystoneIcon: null,
          isSelf: true,
        };
        const filler: Array<[string, number]> = [
          ["Garen", 86], ["Lux", 99], ["Jinx", 222], ["Thresh", 412],
          ["Darius", 122], ["LeeSin", 64], ["Yasuo", 157], ["Ezreal", 81], ["Zed", 238],
        ];
        const participants: MatchParticipant[] = [
          self,
          ...filler.map(([cn, cid], j) => ({
            puuid: `demo-${j}`,
            gameName: `Người Chơi Mẫu ${j + 1}`,
            tagLine: "DEMO",
            teamId: j < 4 ? 100 : 200,
            championName: cn,
            championId: cid,
            win: j < 4 ? win : !win,
            kills: 3 + j,
            deaths: 2 + (j % 5),
            assists: 5 + j,
            cs: 140 + j * 11,
            goldEarned: 9800 + j * 430,
            damageDealt: 12400 + j * 610,
            visionScore: 12 + j * 2,
            items: [3078, 3047, 3053, 0, 0, 0, 3340],
            position: "",
            summoner1Id: 4,
            summoner2Id: 12,
            keystoneIcon: null,
            isSelf: false,
          })),
        ];
        return {
          matchId: `DEMO_${i + 1}`,
          championName,
          championId,
          win,
          kills,
          deaths,
          assists,
          cs: self.cs,
          goldEarned: self.goldEarned,
          damageDealt: self.damageDealt,
          visionScore: self.visionScore,
          items: self.items,
          queueId: [2400, 450, 440, 420, 420, 440, 450, 420, 2400, 420][i],
          gameMode: [2400, 450].includes([2400, 450, 440, 420, 420, 440, 450, 420, 2400, 420][i]) ? "ARAM" : "CLASSIC",
          durationSec: 1680 + i * 95,
          endTimestamp: now - (i + 1) * 5 * 60 * 60 * 1000,
          position: [0, 1, 6, 8].includes(i) ? "" : position,
          participants,
        } satisfies MatchSummary;
      },
    ),
    liveGame: null,
    masteries: [
      { championId: 103, championKey: "Ahri", championDisplayName: "Ahri", level: 10, points: 412300, chestGranted: true, lastPlayTime: now - 86400000 },
      { championId: 64, championKey: "LeeSin", championDisplayName: "Lee Sin", level: 9, points: 298750, chestGranted: true, lastPlayTime: now - 2 * 86400000 },
      { championId: 222, championKey: "Jinx", championDisplayName: "Jinx", level: 8, points: 187400, chestGranted: false, lastPlayTime: now - 3 * 86400000 },
    ],
    stats: null, // tính ở dưới từ matches demo
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const name = (searchParams.get("name") ?? "").trim();
  const tag = (searchParams.get("tag") ?? "").trim().replace(/^#/, "");
  const region = findRegion(searchParams.get("region"));
  const version = await getLatestVersion();

  if (!name || !tag) {
    return NextResponse.json(
      {
        error: "Thiếu Riot ID. Nhập dạng Tên#Tag, ví dụ: Hide on bush#KR1",
        code: "MISSING_RIOT_ID",
      },
      { status: 400 },
    );
  }

  const apiKey = process.env.RIOT_API_KEY?.trim();
  if (!apiKey) {
    const demo = demoResponse(version, name, tag, region.code);
    demo.stats = computeStats(demo.matches);
    return NextResponse.json(demo);
  }

  try {
    // 1) Riot ID -> PUUID (account-v1, regional routing)
    const account = await riotFetch<AccountDto>(
      `https://${region.accountRouting}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(name)}/${encodeURIComponent(tag)}`,
      apiKey,
    );

    // 2) PUUID -> summoner (platform) + 3) rank + 4) match ids (routing)
    const [summoner, leagueEntries, matchIds, spectator, masteriesRaw, champMap, runeMap] = await Promise.all([
      riotFetch<SummonerDto>(
        `https://${region.platform}.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/${account.puuid}`,
        apiKey,
      ),
      riotFetch<LeagueEntryDto[]>(
        `https://${region.platform}.api.riotgames.com/lol/league/v4/entries/by-puuid/${account.puuid}`,
        apiKey,
      ).catch(() => [] as LeagueEntryDto[]),
      riotFetch<string[]>(
        `https://${region.matchRouting}.api.riotgames.com/lol/match/v5/matches/by-puuid/${account.puuid}/ids?start=0&count=${MATCH_COUNT}`,
        apiKey,
      ).catch(() => [] as string[]),
      // Live game: 404 = không trong trận, bình thường.
      riotFetch<SpectatorDto>(
        `https://${region.platform}.api.riotgames.com/lol/spectator/v5/active-games/by-summoner/${account.puuid}`,
        apiKey,
      ).catch(() => null),
      riotFetch<MasteryDto[]>(
        `https://${region.platform}.api.riotgames.com/lol/champion-mastery/v4/champion-masteries/by-puuid/${account.puuid}/top?count=10`,
        apiKey,
      ).catch(() => [] as MasteryDto[]),
      getChampionIdMap(),
      getRuneIconMap(),
    ]);

    // 5) Chi tiết từng trận (tối đa 10), lỗi từng trận thì bỏ qua trận đó.
    const matchResults = await Promise.allSettled(
      matchIds.slice(0, MATCH_COUNT).map((id) =>
        riotFetch<MatchDto>(
          `https://${region.matchRouting}.api.riotgames.com/lol/match/v5/matches/${id}`,
          apiKey,
        ),
      ),
    );

    const matches: MatchSummary[] = [];
    for (const result of matchResults) {
      if (result.status !== "fulfilled") continue;
      const match = result.value;
      const p = match.info.participants.find(
        (participant) => participant.puuid === account.puuid,
      );
      if (!p) continue;
      matches.push({
        matchId: match.metadata.matchId,
        championName: p.championName,
        championId: p.championId,
        win: p.win,
        kills: p.kills,
        deaths: p.deaths,
        assists: p.assists,
        cs: p.totalMinionsKilled + p.neutralMinionsKilled,
        goldEarned: p.goldEarned,
        damageDealt: p.totalDamageDealtToChampions,
        visionScore: p.visionScore,
        items: [p.item0, p.item1, p.item2, p.item3, p.item4, p.item5, p.item6],
        queueId: match.info.queueId,
        gameMode: match.info.gameMode,
        durationSec: match.info.gameDuration,
        endTimestamp: match.info.gameEndTimestamp ?? match.info.gameCreation,
        position: p.teamPosition ?? "",
        participants: match.info.participants.map((pt) => {
          const primary = pt.perks?.styles.find(
            (st) => st.description === "primaryStyle",
          );
          const keystoneId = primary?.selections[0]?.perk;
          return {
            puuid: pt.puuid,
            gameName: pt.riotIdGameName ?? pt.summonerName ?? "Ẩn danh",
            tagLine: pt.riotIdTagline ?? "",
            teamId: pt.teamId,
            championName: pt.championName,
            championId: pt.championId,
            win: pt.win,
            kills: pt.kills,
            deaths: pt.deaths,
            assists: pt.assists,
            cs: pt.totalMinionsKilled + pt.neutralMinionsKilled,
            goldEarned: pt.goldEarned,
            damageDealt: pt.totalDamageDealtToChampions,
            visionScore: pt.visionScore,
            items: [pt.item0, pt.item1, pt.item2, pt.item3, pt.item4, pt.item5, pt.item6],
            position: pt.teamPosition ?? "",
            summoner1Id: pt.summoner1Id,
            summoner2Id: pt.summoner2Id,
            keystoneIcon: keystoneId ? (runeMap[keystoneId] ?? null) : null,
            isSelf: pt.puuid === account.puuid,
          } satisfies MatchParticipant;
        }),
      });
    }

    const ranks: RankEntry[] = leagueEntries.map((e) => ({
      queueType: e.queueType,
      tier: e.tier,
      rank: e.rank,
      leaguePoints: e.leaguePoints,
      wins: e.wins,
      losses: e.losses,
    }));

    const liveRanks = spectator
      ? await Promise.all(spectator.participants.map(pt => liveRank(region.platform, pt.puuid, apiKey)))
      : [];

    const body: SummonerResponse = {
      demo: false,
      version,
      region: region.code,
      profile: {
        gameName: account.gameName,
        tagLine: account.tagLine,
        summonerLevel: summoner.summonerLevel,
        profileIconId: summoner.profileIconId,
      },
      ranks,
      matches,
      liveGame: spectator
        ? {
            queueId: spectator.gameQueueConfigId,
            gameMode: spectator.gameMode,
            gameLengthSec: spectator.gameLength,
            participants: spectator.participants.map((pt, idx) => {
              const [gn, tg] = (pt.riotId ?? "").split("#");
              return {
                gameName: gn || pt.summonerName || "Ẩn danh",
                tagLine: tg ?? "",
                teamId: pt.teamId,
                championId: pt.championId,
                championKey: champMap[pt.championId]?.id ?? "",
                championDisplayName:
                  champMap[pt.championId]?.name ?? `Tướng ${pt.championId}`,
                summoner1Id: pt.spell1Id,
                summoner2Id: pt.spell2Id,
                isSelf: pt.puuid === account.puuid,
                rank: liveRanks[idx] ?? null,
              };
            }),
          } satisfies LiveGame
        : null,
      masteries: masteriesRaw.map(
        (m) =>
          ({
            championId: m.championId,
            championKey: champMap[m.championId]?.id ?? "",
            championDisplayName:
              champMap[m.championId]?.name ?? `Tướng ${m.championId}`,
            level: m.championLevel,
            points: m.championPoints,
            chestGranted: m.chestGranted,
            lastPlayTime: m.lastPlayTime,
          }) satisfies ChampionMastery,
      ),
      stats: computeStats(matches),
    };
    return NextResponse.json(body);
  } catch (err) {
    if (err instanceof RiotError) {
      if (err.status === 404) {
        return NextResponse.json(
          {
            error: `Không tìm thấy người chơi "${name}#${tag}" ở server ${region.code}. Kiểm tra lại tên, tag và server.`,
            code: "NOT_FOUND",
          },
          { status: 404 },
        );
      }
      if (err.status === 429) {
        return NextResponse.json(
          {
            error: "Đã chạm giới hạn gọi Riot API (429). Chờ một lúc rồi thử lại.",
            code: "RATE_LIMITED",
            hint: err.retryAfter
              ? `Riot yêu cầu chờ khoảng ${err.retryAfter} giây.`
              : "Personal key giới hạn 20 request/giây, 100 request/2 phút.",
          },
          { status: 429 },
        );
      }
      if (err.status === 401 || err.status === 403) {
        return NextResponse.json(
          {
            error: `Riot API từ chối yêu cầu ở server ${region.code} (401/403).`,
            code: "FORBIDDEN",
            hint: "Có thể do key hết hạn/không hợp lệ, hoặc routing của server này chưa đúng. Nếu tra server khác vẫn chạy thì key còn tốt — kiểm tra lại server đã chọn trước khi tạo key mới.",
          },
          { status: 502 },
        );
      }
      return NextResponse.json(
        {
          error: `Riot API trả lỗi ${err.status}. Thử lại sau.`,
          code: "RIOT_ERROR",
        },
        { status: 502 },
      );
    }
    return NextResponse.json(
      { error: "Không gọi được Riot API. Kiểm tra mạng rồi thử lại.", code: "NETWORK" },
      { status: 502 },
    );
  }
}
