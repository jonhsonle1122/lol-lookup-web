import { NextRequest, NextResponse } from "next/server";
import { findRegion } from "@/lib/regions";

// GET /api/leaderboard?region=VN2|KR|EUW|NA&tier=challenger|grandmaster|master
// league-v4 {tier}leagues/by-queue/RANKED_SOLO_5x5, top 50 theo LP.
// Entries chỉ có puuid -> account-v1 by-puuid lấy Riot ID (50 request),
// nên cache kết quả trong bộ nhớ server 30 phút theo region+tier.
// Không key -> demo ghi rõ.

export const dynamic = "force-dynamic";

const TIERS: Record<string, { endpoint: string; label: string }> = {
  challenger: { endpoint: "challengerleagues", label: "Thách Đấu" },
  grandmaster: { endpoint: "grandmasterleagues", label: "Đại Cao Thủ" },
  master: { endpoint: "masterleagues", label: "Cao Thủ" },
};

interface LeaderboardEntry {
  rank: number;
  gameName: string;
  tagLine: string;
  leaguePoints: number;
  wins: number;
  losses: number;
  winRate: number;
}

interface LeagueListDto {
  entries: Array<{
    puuid?: string;
    summonerId?: string;
    leaguePoints: number;
    wins: number;
    losses: number;
  }>;
}

const cache = new Map<string, { expires: number; body: unknown }>();
const CACHE_MS = 30 * 60 * 1000;

async function riotFetch<T>(url: string, apiKey: string): Promise<T> {
  const res = await fetch(url, {
    headers: { "X-Riot-Token": apiKey },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Riot API ${res.status}`);
  return (await res.json()) as T;
}

function demoEntries(): LeaderboardEntry[] {
  return Array.from({ length: 50 }, (_, i) => {
    const wins = 420 - i * 5;
    const losses = 300 - i * 3;
    return {
      rank: i + 1,
      gameName: `Người Chơi Mẫu ${i + 1}`,
      tagLine: "DEMO",
      leaguePoints: 1450 - i * 18,
      wins,
      losses,
      winRate: Math.round((wins / (wins + losses)) * 1000) / 10,
    };
  });
}

export async function GET(req: NextRequest) {
  const region = findRegion(req.nextUrl.searchParams.get("region"));
  const tierKey = (req.nextUrl.searchParams.get("tier") ?? "challenger").toLowerCase();
  const tier = TIERS[tierKey] ?? TIERS.challenger;
  const apiKey = process.env.RIOT_API_KEY?.trim();

  if (!apiKey) {
    return NextResponse.json({
      demo: true,
      region: region.code,
      tier: tierKey,
      tierLabel: tier.label,
      entries: demoEntries(),
    });
  }

  const cacheKey = `${region.code}:${tierKey}`;
  const hit = cache.get(cacheKey);
  if (hit && hit.expires > Date.now()) return NextResponse.json(hit.body);

  try {
    const league = await riotFetch<LeagueListDto>(
      `https://${region.platform}.api.riotgames.com/lol/league/v4/${tier.endpoint}/by-queue/RANKED_SOLO_5x5`,
      apiKey,
    );
    const top = [...league.entries]
      .sort((a, b) => b.leaguePoints - a.leaguePoints)
      .slice(0, 50);

    // Giải Riot ID theo lô 5 để không dội 50 request cùng lúc.
    const entries: LeaderboardEntry[] = [];
    for (let i = 0; i < top.length; i += 5) {
      const batch = await Promise.all(
        top.slice(i, i + 5).map(async (e, j) => {
          let gameName = "Ẩn danh";
          let tagLine = "";
          if (e.puuid) {
            try {
              const acc = await riotFetch<{ gameName: string; tagLine: string }>(
                `https://${region.accountRouting}.api.riotgames.com/riot/account/v1/accounts/by-puuid/${e.puuid}`,
                apiKey,
              );
              gameName = acc.gameName;
              tagLine = acc.tagLine;
            } catch {
              /* giữ Ẩn danh, không sập cả bảng */
            }
          }
          const total = e.wins + e.losses;
          return {
            rank: i + j + 1,
            gameName,
            tagLine,
            leaguePoints: e.leaguePoints,
            wins: e.wins,
            losses: e.losses,
            winRate: total ? Math.round((e.wins / total) * 1000) / 10 : 0,
          } satisfies LeaderboardEntry;
        }),
      );
      entries.push(...batch);
    }

    const body = {
      demo: false,
      region: region.code,
      tier: tierKey,
      tierLabel: tier.label,
      entries,
      cachedUntil: new Date(Date.now() + CACHE_MS).toISOString(),
    };
    cache.set(cacheKey, { expires: Date.now() + CACHE_MS, body });
    return NextResponse.json(body);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    const status = msg.includes("429") ? 429 : 502;
    return NextResponse.json(
      {
        error:
          status === 429
            ? "Đã chạm giới hạn gọi Riot API (429). Chờ một lúc rồi thử lại — bảng xếp hạng được cache 30 phút sau lần tải thành công."
            : `Không tải được bảng xếp hạng ${tier.label} server ${region.code}. Thử lại sau.`,
        code: status === 429 ? "RATE_LIMITED" : "RIOT_ERROR",
      },
      { status },
    );
  }
}
