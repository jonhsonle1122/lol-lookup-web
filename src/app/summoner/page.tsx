"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import SearchForm from "@/components/SearchForm";
import { championIcon, itemIcon, profileIcon, summonerSpellIcon } from "@/lib/ddragon";
import { queueLabel } from "@/lib/queues";
import { saveRecentSearch, SAMPLE_RIOT_IDS } from "@/lib/history";
import type {
  ChampionMastery,
  LiveGame,
  MatchParticipant,
  MatchSummary,
  RankEntry,
  SummonerError,
  SummonerResponse,
} from "@/lib/summoner-types";

const POSITION_LABELS: Record<string, string> = {
  TOP: "Đường Trên",
  JUNGLE: "Đi Rừng",
  MIDDLE: "Đường Giữa",
  BOTTOM: "Xạ Thủ",
  UTILITY: "Hỗ Trợ",
};

const TIER_LABELS: Record<string, string> = {
  IRON: "Sắt",
  BRONZE: "Đồng",
  SILVER: "Bạc",
  GOLD: "Vàng",
  PLATINUM: "Bạch Kim",
  EMERALD: "Lục Bảo",
  DIAMOND: "Kim Cương",
  MASTER: "Cao Thủ",
  GRANDMASTER: "Đại Cao Thủ",
  CHALLENGER: "Thách Đấu",
};

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const hours = Math.floor(diff / 3_600_000);
  if (hours < 1) return "vừa xong";
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  return new Date(ts).toLocaleDateString("vi-VN");
}

function RankCard({ rank }: { rank: RankEntry }) {
  const total = rank.wins + rank.losses;
  const winRate = total > 0 ? Math.round((rank.wins / total) * 100) : 0;
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
        {rank.queueType === "RANKED_SOLO_5x5"
          ? "Xếp hạng đơn/đôi"
          : rank.queueType === "RANKED_FLEX_SR"
            ? "Xếp hạng linh hoạt"
            : rank.queueType}
      </p>
      <p className="mt-2 text-2xl font-black text-white">
        {TIER_LABELS[rank.tier] ?? rank.tier} {rank.rank}
        <span className="ml-2 text-base font-semibold text-cyan-300">
          {rank.leaguePoints} LP
        </span>
      </p>
      <p className="mt-1 text-sm text-slate-400">
        {rank.wins} thắng · {rank.losses} thua · tỉ lệ thắng {winRate}%
      </p>
    </div>
  );
}

function ParticipantRow({ pt, version }: { pt: MatchParticipant; version: string }) {
  const s1 = summonerSpellIcon(version, pt.summoner1Id);
  const s2 = summonerSpellIcon(version, pt.summoner2Id);
  return (
    <div className={`flex flex-wrap items-center gap-2 rounded-lg px-2 py-1.5 text-sm ${pt.isSelf ? "bg-cyan-400/10 font-semibold" : ""}`}>
      <Image src={championIcon(version, `${pt.championName}.png`)} alt={pt.championName} width={28} height={28} className="rounded-md" />
      <span className="flex gap-0.5">
        {s1 && <Image src={s1} alt="Phép bổ trợ" width={16} height={16} className="rounded" />}
        {s2 && <Image src={s2} alt="Phép bổ trợ" width={16} height={16} className="rounded" />}
        {pt.keystoneIcon && <Image src={pt.keystoneIcon} alt="Ngọc chính" width={16} height={16} className="rounded-full bg-black/40" />}
      </span>
      <span className="min-w-32 text-slate-100">{pt.gameName}{pt.tagLine ? <span className="text-slate-500">#{pt.tagLine}</span> : null}</span>
      <span className="text-slate-300">{pt.kills}/{pt.deaths}/{pt.assists}</span>
      <span className="text-slate-400">{pt.cs} CS · {(pt.goldEarned / 1000).toFixed(1)}k vàng · {(pt.damageDealt / 1000).toFixed(1)}k sát thương</span>
      <span className="ml-auto flex gap-0.5">
        {pt.items.map((itemId, i) => itemId > 0 ? (
          <Image key={i} src={itemIcon(version, itemId)} alt={`Trang bị ${itemId}`} width={22} height={22} className="rounded border border-white/10" />
        ) : <span key={i} className="h-[22px] w-[22px] rounded border border-white/10 bg-black/30" />)}
      </span>
    </div>
  );
}

function MatchDetail({ match, version }: { match: MatchSummary; version: string }) {
  const blue = match.participants.filter((pt) => pt.teamId === 100);
  const red = match.participants.filter((pt) => pt.teamId !== 100);
  const teamBlock = (team: MatchParticipant[], label: string) => (
    <div>
      <p className={`mb-1 text-xs font-black uppercase ${team[0]?.win ? "text-cyan-300" : "text-rose-300"}`}>
        {label} — {team[0]?.win ? "Thắng" : "Thua"}
      </p>
      <div className="space-y-0.5">{team.map((pt) => <ParticipantRow key={pt.puuid} pt={pt} version={version} />)}</div>
    </div>
  );
  return (
    <div className="mt-3 grid gap-4 border-t border-white/10 pt-3 lg:grid-cols-2">
      {teamBlock(blue, "Đội Xanh")}
      {teamBlock(red, "Đội Đỏ")}
    </div>
  );
}

function MatchRow({ match, version }: { match: MatchSummary; version: string }) {
  const [open, setOpen] = useState(false);
  const kda =
    match.deaths === 0
      ? "Hoàn hảo"
      : ((match.kills + match.assists) / match.deaths).toFixed(2);
  const minutes = Math.floor(match.durationSec / 60);
  const seconds = match.durationSec % 60;
  return (
    <div
      className={`flex flex-wrap items-center gap-4 rounded-2xl border p-4 ${
        match.win
          ? "border-cyan-400/25 bg-cyan-500/[0.07]"
          : "border-rose-400/25 bg-rose-500/[0.07]"
      }`}
    >
      <Link href={`/champion/${match.championName}`} className="shrink-0">
        <Image
          src={championIcon(version, `${match.championName}.png`)}
          alt={match.championName}
          width={56}
          height={56}
          className="rounded-xl"
        />
      </Link>
      <div className="min-w-36">
        <p className={`font-black ${match.win ? "text-cyan-300" : "text-rose-300"}`}>
          {match.win ? "THẮNG" : "THUA"}
          <span className="ml-2 text-sm font-semibold text-white">
            {match.championName}
          </span>
        </p>
        <p className="text-xs text-slate-400">
          {queueLabel(match.queueId, match.gameMode)}
          {match.position ? ` · ${POSITION_LABELS[match.position] ?? match.position}` : ""}
          {" · "}
          {minutes}:{String(seconds).padStart(2, "0")} · {timeAgo(match.endTimestamp)}
        </p>
      </div>
      <div className="text-center">
        <p className="font-bold text-white">
          {match.kills} / <span className="text-rose-300">{match.deaths}</span> / {match.assists}
        </p>
        <p className="text-xs text-slate-400">KDA {kda}</p>
      </div>
      <div className="hidden text-center sm:block">
        <p className="font-semibold text-slate-200">{match.cs} CS</p>
        <p className="text-xs text-slate-400">
          {(match.goldEarned / 1000).toFixed(1)}k vàng
        </p>
      </div>
      <div className="hidden text-center md:block">
        <p className="font-semibold text-slate-200">
          {(match.damageDealt / 1000).toFixed(1)}k
        </p>
        <p className="text-xs text-slate-400">sát thương</p>
      </div>
      <div className="ml-auto flex gap-1">
        {match.items.map((itemId, i) =>
          itemId > 0 ? (
            <Image
              key={i}
              src={itemIcon(version, itemId)}
              alt={`Trang bị ${itemId}`}
              width={32}
              height={32}
              className="rounded-md border border-white/10"
            />
          ) : (
            <span
              key={i}
              className="h-8 w-8 rounded-md border border-white/10 bg-black/30"
            />
          ),
        )}
      </div>
      <button type="button" onClick={() => setOpen((v) => !v)} className="ml-auto shrink-0 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10">
        {open ? "Thu gọn" : "Chi tiết trận"}
      </button>
      {open && <div className="w-full"><MatchDetail match={match} version={version} /></div>}
    </div>
  );
}

function LiveGameSection({ live, version }: { live: LiveGame | null; version: string }) {
  if (!live) {
    return (
      <section>
        <h3 className="mb-4 text-xl font-bold text-white">Trận đang chơi</h3>
        <p className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-slate-400">Không trong trận.</p>
      </section>
    );
  }
  const mins = Math.max(0, Math.floor(live.gameLengthSec / 60));
  const secs = Math.max(0, live.gameLengthSec % 60);
  const teamBlock = (teamId: number, label: string) => (
    <div>
      <p className="mb-2 text-xs font-black uppercase text-slate-400">{label}</p>
      <div className="space-y-1.5">
        {live.participants.filter((pt) => pt.teamId === teamId).map((pt, i) => {
          const s1 = summonerSpellIcon(version, pt.summoner1Id);
          const s2 = summonerSpellIcon(version, pt.summoner2Id);
          return (
            <div key={i} className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm ${pt.isSelf ? "bg-cyan-400/10 font-semibold" : ""}`}>
              {pt.championKey && <Image src={championIcon(version, `${pt.championKey}.png`)} alt={pt.championDisplayName} width={28} height={28} className="rounded-md" />}
              <span className="flex gap-0.5">
                {s1 && <Image src={s1} alt="Phép bổ trợ" width={16} height={16} className="rounded" />}
                {s2 && <Image src={s2} alt="Phép bổ trợ" width={16} height={16} className="rounded" />}
              </span>
              <span className="text-slate-100">{pt.gameName}{pt.tagLine ? <span className="text-slate-500">#{pt.tagLine}</span> : null}</span>
              <span className="ml-auto text-right text-slate-400">{pt.championDisplayName}{pt.rank ? <span className="block text-xs text-cyan-300">{pt.rank}</span> : null}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
  return (
    <section>
      <h3 className="mb-4 text-xl font-bold text-white">
        <span className="mr-2 inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-rose-500" />
        Đang trong trận — {queueLabel(live.queueId, live.gameMode)} · {mins}:{String(secs).padStart(2, "0")}
      </h3>
      <div className="grid gap-4 rounded-2xl border border-rose-400/25 bg-rose-500/[0.05] p-5 lg:grid-cols-2">
        {teamBlock(100, "Đội Xanh")}
        {teamBlock(200, "Đội Đỏ")}
      </div>
    </section>
  );
}

function MasterySection({ masteries, version }: { masteries: ChampionMastery[]; version: string }) {
  if (masteries.length === 0) return null;
  return (
    <section>
      <h3 className="mb-4 text-xl font-bold text-white">Thông thạo tướng (top {masteries.length})</h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {masteries.map((m) => (
          <div key={m.championId} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center">
            {m.championKey && <Image src={championIcon(version, `${m.championKey}.png`)} alt={m.championDisplayName} width={56} height={56} className="mx-auto rounded-xl" />}
            <p className="mt-2 font-bold text-white">{m.championDisplayName}</p>
            <p className="text-sm text-cyan-300">Cấp {m.level}</p>
            <p className="text-xs text-slate-400">{m.points.toLocaleString("vi-VN")} điểm{m.chestGranted ? " · đã nhận rương" : ""}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const MATCH_FILTERS = [
  { key: "all", label: "Tất cả", queues: [] as number[] },
  { key: "solo", label: "Solo/Duo", queues: [420] },
  { key: "flex", label: "Flex", queues: [440] },
  { key: "aram", label: "ARAM", queues: [450] },
  { key: "mayhem", label: "ARAM Mayhem", queues: [2400] },
];

function KdaChart({ matches }: { matches: MatchSummary[] }) {
  if (matches.length === 0) return null;
  const values = [...matches].reverse().map((m) =>
    m.deaths === 0 ? m.kills + m.assists : (m.kills + m.assists) / m.deaths,
  );
  const max = Math.max(...values, 1);
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <p className="mb-3 text-sm font-bold text-white">KDA {matches.length} trận gần nhất <span className="font-normal text-slate-500">(cũ → mới)</span></p>
      <div className="flex h-28 items-end gap-1.5 sm:gap-2">
        {values.map((v, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1" title={`KDA ${v.toFixed(2)}`}>
            <span className="text-[10px] font-semibold text-slate-400">{v.toFixed(1)}</span>
            <div
              className={`w-full rounded-t-md ${[...matches].reverse()[i].win ? "bg-gradient-to-t from-cyan-600 to-cyan-400" : "bg-gradient-to-t from-rose-700 to-rose-400"}`}
              style={{ height: `${Math.max(6, (v / max) * 72)}px` }}
            />
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500">Cột xanh thắng, cột đỏ thua.</p>
    </div>
  );
}

function SummonerContent() {
  const searchParams = useSearchParams();
  const name = searchParams.get("name") ?? "";
  const tag = searchParams.get("tag") ?? "";
  const region = searchParams.get("region") ?? "VN2";

  const [data, setData] = useState<SummonerResponse | null>(null);
  const [error, setError] = useState<SummonerError | null>(null);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("all");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!name || !tag) {
      setData(null);
      setError(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(
      `/api/summoner?name=${encodeURIComponent(name)}&tag=${encodeURIComponent(tag)}&region=${encodeURIComponent(region)}`,
    )
      .then(async (res) => {
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setData(null);
          setError(json as SummonerError);
        } else {
          setData(json as SummonerResponse);
          saveRecentSearch({ name, tag, region });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setData(null);
          setError({ error: "Không gọi được máy chủ tra cứu. Thử lại sau.", code: "NETWORK" });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [name, tag, region]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-black text-white">Tra cứu người chơi</h1>
      <p className="mt-2 text-slate-400">
        Nhập Riot ID dạng Tên#Tag và chọn server để xem rank + 10 trận gần nhất.
      </p>
      <div className="mt-6 max-w-2xl">
        <SearchForm
          key={`${name}#${tag}-${region}`}
          initialName={name}
          initialTag={tag}
          initialRegion={region}
        />
      </div>

      {loading && (
        <div className="mt-10 space-y-3" aria-label="Đang tải">
          <div className="h-28 animate-pulse rounded-2xl bg-white/5" />
          <div className="h-24 animate-pulse rounded-2xl bg-white/5" />
          <div className="h-24 animate-pulse rounded-2xl bg-white/5" />
          <p className="text-sm text-slate-500">Đang tra cứu {name}#{tag}…</p>
        </div>
      )}

      {!loading && error && (
        <div className="mt-10 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-6">
          <p className="font-bold text-rose-200">{error.error}</p>
          {error.hint && <p className="mt-1 text-sm text-rose-300/80">{error.hint}</p>}
        </div>
      )}

      {!loading && !error && !data && (
        <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.04] p-8 text-center text-slate-400">
          <p>Chưa có kết quả. Nhập Riot ID ở ô trên để bắt đầu.</p>
          <p className="mt-2 text-sm text-slate-500">Hoặc thử nhanh:</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {SAMPLE_RIOT_IDS.map((e) => (
              <Link key={e.label} href={`/summoner?name=${encodeURIComponent(e.name)}&tag=${encodeURIComponent(e.tag)}&region=${e.region}`} className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1.5 text-sm font-medium text-cyan-200 hover:bg-cyan-500/20">{e.label}</Link>
            ))}
          </div>
        </div>
      )}

      {!loading && data && (
        <div className="mt-10 space-y-8">
          {data.demo && (
            <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-5">
              <p className="font-black text-amber-300">
                CHẾ ĐỘ DEMO — đây là dữ liệu mẫu, không phải người chơi thật.
              </p>
              <p className="mt-1 text-sm leading-relaxed text-amber-200/80">
                Máy chủ chưa gắn <code className="font-mono font-semibold">RIOT_API_KEY</code>.
                Lấy khóa miễn phí tại developer.riotgames.com, gắn vào biến môi
                trường trên Vercel (hoặc file .env.local khi chạy máy) rồi
                deploy lại — hướng dẫn chi tiết trong README. Lưu ý development
                key hết hạn sau 24 giờ; personal key không được dùng cho sản
                phẩm công khai, muốn mở thật phải xin production key.
              </p>
            </div>
          )}

          <section className="flex flex-wrap items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <Image
              src={profileIcon(data.version, data.profile.profileIconId)}
              alt="Ảnh đại diện"
              width={88}
              height={88}
              className="rounded-2xl border border-white/15"
            />
            <div>
              <h2 className="text-3xl font-black text-white">
                {data.profile.gameName}
                <span className="text-slate-500">#{data.profile.tagLine}</span>
                {data.demo && (
                  <span className="ml-3 align-middle rounded-full border border-amber-400/50 bg-amber-500/20 px-2.5 py-0.5 text-xs font-black text-amber-300">
                    DEMO
                  </span>
                )}
              </h2>
              <p className="mt-1 text-slate-400">
                Server {data.region} · Cấp độ {data.profile.summonerLevel}
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(window.location.href);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                } catch { setCopied(false); }
              }}
              className="ml-auto shrink-0 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-bold text-slate-100 hover:bg-white/10"
            >
              {copied ? "Đã copy link ✓" : "Copy link chia sẻ"}
            </button>
          </section>

          <section>
            <h3 className="mb-4 text-xl font-bold text-white">Xếp hạng</h3>
            {data.ranks.length === 0 ? (
              <p className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-slate-400">
                Người chơi này chưa có rank ở mùa hiện tại.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {data.ranks.map((rank) => (
                  <RankCard key={rank.queueType} rank={rank} />
                ))}
              </div>
            )}
          </section>

          <LiveGameSection live={data.liveGame} version={data.version} />

          <MasterySection masteries={data.masteries} version={data.version} />

          {data.stats && (
            <section>
              <h3 className="mb-4 text-xl font-bold text-white">Thống kê {data.stats.games} trận gần nhất</h3>
              <div className="grid gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:grid-cols-4">
                <div><p className="text-2xl font-black text-white">{data.stats.winRate}%</p><p className="text-xs text-slate-400">tỉ lệ thắng ({data.stats.wins}/{data.stats.games})</p></div>
                <div><p className="text-2xl font-black text-white">{data.stats.kda}</p><p className="text-xs text-slate-400">KDA trung bình</p></div>
                <div><p className="text-2xl font-black text-white">{data.stats.avgKills}/{data.stats.avgDeaths}/{data.stats.avgAssists}</p><p className="text-xs text-slate-400">K/D/A mỗi trận</p></div>
                <div>
                  <p className="text-sm font-bold text-white">Tướng chơi nhiều</p>
                  {data.stats.topChampions.map((c) => (
                    <p key={c.championName} className="text-xs text-slate-400">{c.championName}: {c.games} trận · {c.wins} thắng</p>
                  ))}
                </div>
              </div>
            </section>
          )}

          <section>
            <h3 className="mb-4 text-xl font-bold text-white">
              Lịch sử trận đấu ({data.matches.length} trận gần nhất)
            </h3>
            <div className="mb-4">
              <KdaChart matches={data.matches} />
            </div>
            <div className="mb-4 flex flex-wrap gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
              {MATCH_FILTERS.map((f) => {
                const count = f.key === "all" ? data.matches.length : data.matches.filter((m) => f.queues.includes(m.queueId)).length;
                return (
                  <button key={f.key} type="button" onClick={() => setFilter(f.key)}
                    className={`rounded-lg px-3 py-1.5 text-sm font-bold ${filter === f.key ? "bg-gradient-to-r from-cyan-500 to-violet-600 text-white" : "text-slate-300 hover:bg-white/10"}`}>
                    {f.label} <span className="opacity-70">({count})</span>
                  </button>
                );
              })}
            </div>
            {(() => {
              const f = MATCH_FILTERS.find((x) => x.key === filter) ?? MATCH_FILTERS[0];
              const shown = f.key === "all" ? data.matches : data.matches.filter((m) => f.queues.includes(m.queueId));
              if (data.matches.length === 0)
                return <p className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-slate-400">Chưa có trận đấu nào được ghi nhận gần đây.</p>;
              if (shown.length === 0)
                return <p className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-slate-400">Không có trận {f.label} trong {data.matches.length} trận gần nhất.</p>;
              return (
                <div className="space-y-3">
                  {shown.map((match) => (
                    <MatchRow key={match.matchId} match={match} version={data.version} />
                  ))}
                </div>
              );
            })()}
          </section>
        </div>
      )}
    </div>
  );
}

export default function SummonerPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10 text-slate-400">
          Đang tải trang tra cứu…
        </div>
      }
    >
      <SummonerContent />
    </Suspense>
  );
}
