import { NextRequest, NextResponse } from "next/server";
import { getLatestVersion } from "@/lib/ddragon";
import { findRegion } from "@/lib/regions";
import type {
  MatchSummary,
  RankEntry,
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
      ([championName, championId, win, kills, deaths, assists, position], i) =>
        ({
          matchId: `DEMO_${i + 1}`,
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
          queueId: 420,
          gameMode: "CLASSIC",
          durationSec: 1680 + i * 95,
          endTimestamp: now - (i + 1) * 5 * 60 * 60 * 1000,
          position,
        }) satisfies MatchSummary,
    ),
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
    return NextResponse.json(demoResponse(version, name, tag, region.code));
  }

  try {
    // 1) Riot ID -> PUUID (account-v1, regional routing)
    const account = await riotFetch<AccountDto>(
      `https://${region.accountRouting}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(name)}/${encodeURIComponent(tag)}`,
      apiKey,
    );

    // 2) PUUID -> summoner (platform) + 3) rank + 4) match ids (routing)
    const [summoner, leagueEntries, matchIds] = await Promise.all([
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
        position: p.teamPosition,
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
