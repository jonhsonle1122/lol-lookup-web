"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  clearRecentSearches,
  loadRecentSearches,
  SAMPLE_RIOT_IDS,
  type RecentSearch,
} from "@/lib/history";

export default function RecentSearches() {
  const [recent, setRecent] = useState<RecentSearch[]>([]);
  useEffect(() => {
    setRecent(loadRecentSearches());
  }, []);

  return (
    <div className="mt-5">
      {recent.length > 0 && (
        <div className="mb-3">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
            Tra cứu gần đây{" "}
            <button
              type="button"
              onClick={() => {
                clearRecentSearches();
                setRecent([]);
              }}
              className="ml-1 font-semibold normal-case text-slate-400 underline hover:text-slate-200"
            >
              xóa
            </button>
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {recent.map((e) => (
              <Link
                key={`${e.name}#${e.tag}-${e.region}`}
                href={`/summoner?name=${encodeURIComponent(e.name)}&tag=${encodeURIComponent(e.tag)}&region=${e.region}`}
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-sm font-medium text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200"
              >
                {e.name}<span className="text-slate-500">#{e.tag}</span>
                <span className="ml-1.5 text-xs text-cyan-400">{e.region}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Thử nhanh</p>
      <div className="flex flex-wrap justify-center gap-2">
        {SAMPLE_RIOT_IDS.map((e) => (
          <Link
            key={e.label}
            href={`/summoner?name=${encodeURIComponent(e.name)}&tag=${encodeURIComponent(e.tag)}&region=${e.region}`}
            className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1.5 text-sm font-medium text-cyan-200 hover:bg-cyan-500/20"
          >
            {e.label}
          </Link>
        ))}
        <Link
          href="/leaderboard"
          className="rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1.5 text-sm font-medium text-violet-200 hover:bg-violet-500/20"
        >
          Bảng xếp hạng Thách Đấu
        </Link>
      </div>
    </div>
  );
}
