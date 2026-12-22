"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { championIcon, ROLE_LABELS, type ChampionSummary } from "@/lib/ddragon";

const ROLES = ["Fighter", "Mage", "Assassin", "Tank", "Marksman", "Support"];

export default function ChampionBrowser({
  version,
  champions,
}: {
  version: string;
  champions: ChampionSummary[];
}) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return champions.filter((c) => {
      if (role && !c.tags.includes(role)) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q)
      );
    });
  }, [champions, query, role]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm tướng theo tên… (vd: Ahri, Yasuo, hồ ly)"
          aria-label="Tìm tướng"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400"
        />
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setRole(null)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              role === null
                ? "bg-cyan-500 text-white"
                : "border border-white/15 text-slate-300 hover:bg-white/10"
            }`}
          >
            Tất cả
          </button>
          {ROLES.map((r) => (
            <button
              key={r}
              onClick={() => setRole(role === r ? null : r)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                role === r
                  ? "bg-cyan-500 text-white"
                  : "border border-white/15 text-slate-300 hover:bg-white/10"
              }`}
            >
              {ROLE_LABELS[r]}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-4 text-sm text-slate-400">
        {filtered.length} / {champions.length} tướng
        {role ? ` · vai trò ${ROLE_LABELS[role]}` : ""}
      </p>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-white/10 bg-white/5 p-8 text-center text-slate-400">
          Không tìm thấy tướng nào khớp. Thử từ khóa hoặc vai trò khác.
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {filtered.map((c) => (
            <Link
              key={c.id}
              href={`/champion/${c.id}`}
              className="group rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-center transition hover:border-cyan-400/50 hover:bg-white/10"
            >
              <Image
                src={championIcon(version, c.image.full)}
                alt={c.name}
                width={72}
                height={72}
                className="mx-auto rounded-xl"
              />
              <p className="mt-2 truncate text-sm font-semibold text-white group-hover:text-cyan-300">
                {c.name}
              </p>
              <p className="truncate text-[11px] capitalize text-slate-500">
                {c.title}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
