"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { REGIONS } from "@/lib/regions";

interface Entry {
  rank: number;
  gameName: string;
  tagLine: string;
  leaguePoints: number;
  wins: number;
  losses: number;
  winRate: number;
}
interface Board {
  demo: boolean;
  region: string;
  tierLabel: string;
  entries: Entry[];
}

const TIERS = [
  { key: "challenger", label: "Thách Đấu" },
  { key: "grandmaster", label: "Đại Cao Thủ" },
  { key: "master", label: "Cao Thủ" },
];

function LeaderboardContent() {
  const params = useSearchParams();
  const [region, setRegion] = useState(params.get("region") ?? "VN2");
  const [tier, setTier] = useState(params.get("tier") ?? "challenger");
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    fetch(`/api/leaderboard?region=${region}&tier=${tier}`)
      .then(async (res) => {
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setBoard(null);
          setError(json.error ?? "Không tải được bảng xếp hạng.");
        } else setBoard(json as Board);
      })
      .catch(() => {
        if (!cancelled) setError("Không gọi được máy chủ. Thử lại sau.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [region, tier]);

  const selectCls =
    "rounded-xl border border-white/10 bg-[#131a2e] px-3 py-2.5 text-sm font-semibold text-cyan-300 outline-none focus:border-cyan-400";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-black text-white">Bảng xếp hạng</h1>
      <p className="mt-2 text-slate-400">
        Top 50 xếp hạng đơn/đôi theo LP. Bấm tên để tra cứu người chơi.
        Kết quả được cache 30 phút để tiết kiệm giới hạn Riot API.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <select value={region} onChange={(e) => setRegion(e.target.value)} aria-label="Chọn server" className={selectCls}>
          {REGIONS.map((r) => (
            <option key={r.code} value={r.code}>{r.label}</option>
          ))}
        </select>
        <div className="flex gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
          {TIERS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTier(t.key)}
              className={`rounded-lg px-3 py-1.5 text-sm font-bold ${tier === t.key ? "bg-gradient-to-r from-cyan-500 to-violet-600 text-white" : "text-slate-300 hover:bg-white/10"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="mt-8 space-y-2" aria-label="Đang tải bảng xếp hạng">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-xl bg-white/5" />
          ))}
          <p className="text-sm text-slate-500">Đang tải bảng xếp hạng…</p>
        </div>
      )}

      {!loading && error && (
        <div className="mt-8 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-6 font-semibold text-rose-200">{error}</div>
      )}

      {!loading && board && (
        <>
          {board.demo && (
            <div className="mt-8 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-5">
              <p className="font-black text-amber-300">CHẾ ĐỘ DEMO — bảng xếp hạng mẫu, không phải người chơi thật.</p>
              <p className="mt-1 text-sm text-amber-200/80">Máy chủ chưa gắn RIOT_API_KEY. Gắn khóa rồi deploy lại để xem bảng thật.</p>
            </div>
          )}
          <div className="mt-8 overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Người chơi</th>
                  <th className="px-4 py-3 text-right">LP</th>
                  <th className="px-4 py-3 text-right">Thắng</th>
                  <th className="px-4 py-3 text-right">Thua</th>
                  <th className="px-4 py-3 text-right">Tỉ lệ thắng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 bg-white/[0.03]">
                {board.entries.map((e) => (
                  <tr key={e.rank} className="hover:bg-white/5">
                    <td className={`px-4 py-3 font-black ${e.rank <= 3 ? "text-amber-300" : "text-slate-400"}`}>{e.rank}</td>
                    <td className="px-4 py-3">
                      {e.tagLine ? (
                        <Link
                          href={`/summoner?name=${encodeURIComponent(e.gameName)}&tag=${encodeURIComponent(e.tagLine)}&region=${board.region}`}
                          className="font-semibold text-white hover:text-cyan-300"
                        >
                          {e.gameName}<span className="text-slate-500">#{e.tagLine}</span>
                        </Link>
                      ) : (
                        <span className="text-slate-300">{e.gameName}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-cyan-300">{e.leaguePoints.toLocaleString("vi-VN")}</td>
                    <td className="px-4 py-3 text-right text-slate-200">{e.wins}</td>
                    <td className="px-4 py-3 text-right text-slate-400">{e.losses}</td>
                    <td className="px-4 py-3 text-right font-medium text-slate-200">{e.winRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default function LeaderboardPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-10"><div className="h-12 animate-pulse rounded-xl bg-white/5" /></div>}>
      <LeaderboardContent />
    </Suspense>
  );
}
