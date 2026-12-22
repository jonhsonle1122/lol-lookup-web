"use client";
import { useMemo, useState } from "react";
import Image from "next/image";
import { AUGMENTS, CHAMPION_COMBOS, MAYHEM_CHAMPIONS, MAYHEM_META, ROLE_AUGMENTS, type Augment } from "@/lib/mayhem-data";
import { AUGMENT_VI } from "@/lib/mayhem-vi";

export interface MayhemChampProp { id: string; name: string; tags: string[]; icon: string }
const RARITY_VI: Record<string, string> = { Silver: "Bạc", Gold: "Vàng", Prismatic: "Lăng kính" };
const RARITY_STYLE: Record<string, string> = {
  Silver: "border-slate-300/40 bg-slate-300/10 text-slate-200",
  Gold: "border-amber-400/50 bg-amber-400/10 text-amber-300",
  Prismatic: "border-fuchsia-400/50 bg-fuchsia-400/10 text-fuchsia-300",
};
const TIER_STYLE: Record<string, string> = {
  "S+": "bg-rose-500 text-white", S: "bg-rose-500/25 text-rose-200 border border-rose-400/50",
  A: "bg-amber-500/25 text-amber-200 border border-amber-400/50",
  B: "bg-sky-500/25 text-sky-200 border border-sky-400/50",
  C: "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40",
  D: "bg-slate-500/25 text-slate-300 border border-slate-400/40",
};
const ROLE_VI: Record<string, string> = { Fighter: "Đấu Sĩ", Mage: "Pháp Sư", Assassin: "Sát Thủ", Tank: "Đỡ Đòn", Marksman: "Xạ Thủ", Support: "Hỗ Trợ" };
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
const byName = new Map(AUGMENTS.map((a) => [a.name, a]));

function AugmentRow({ aug, reason, rank }: { aug: Augment; reason?: string; rank?: number }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
      {rank !== undefined && <span className="w-6 text-center text-sm font-bold text-slate-500">{rank}</span>}
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-black ${TIER_STYLE[aug.tier]}`}>{aug.tier}</span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-white">
          {AUGMENT_VI[aug.name]?.vi ?? aug.name}{" "}
          <span className="text-xs font-normal text-slate-500">({aug.name})</span>
        </p>
        {AUGMENT_VI[aug.name]?.desc && <p className="text-xs text-slate-300">{AUGMENT_VI[aug.name].desc}</p>}
        {reason && <p className="text-xs text-slate-500">{reason}</p>}
      </div>
      <span className={`hidden shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold sm:inline ${RARITY_STYLE[aug.rarity]}`}>{RARITY_VI[aug.rarity]}</span>
      <div className="shrink-0 text-right text-xs">
        <p className="font-bold text-slate-100">{aug.winRate !== null ? `${aug.winRate.toFixed(2)}% thắng` : "Chưa có số"}</p>
        <p className="text-slate-500">{aug.pickRate !== null ? `${aug.pickRate.toFixed(2)}% chọn` : "tham khảo"}</p>
      </div>
    </div>
  );
}

export default function MayhemClient({ champions }: { champions: MayhemChampProp[] }) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(champions[0]?.id ?? "");
  const [rarity, setRarity] = useState("All");
  const [augQuery, setAugQuery] = useState("");
  const selected = champions.find((c) => c.id === selectedId) ?? champions[0];
  const filteredChamps = useMemo(() => champions.filter((c) => norm(c.name).includes(norm(query)) || norm(c.id).includes(norm(query))).slice(0, 60), [champions, query]);

  const recommendations = useMemo(() => {
    if (!selected) return [];
    const seen = new Set<string>(); const out: { aug: Augment; reason: string }[] = [];
    const push = (name: string, reason: string) => { const aug = byName.get(name); if (aug && !seen.has(name)) { seen.add(name); out.push({ aug, reason }); } };
    for (const combo of CHAMPION_COMBOS[selected.id] ?? []) push(combo.name, combo.reason);
    for (const tag of selected.tags) for (const rec of ROLE_AUGMENTS[tag] ?? []) push(rec.name, rec.reason);
    // Lõi đa dụng mạnh toàn cục bổ sung
    for (const name of ["Mad Scientist", "Weapon of Destiny", "BEES!!!", "Transmute: Prismatic"]) push(name, "Lõi đa dụng mạnh toàn cục, cân nhắc khi 3 lựa chọn còn lại yếu");
    const order = { S: 0, A: 1, B: 2, C: 3, D: 4 } as const;
    return out.sort((a, b) => order[a.aug.tier] - order[b.aug.tier] || (b.aug.winRate ?? 0) - (a.aug.winRate ?? 0));
  }, [selected]);

  const globalAugments = useMemo(() => AUGMENTS.filter((a) =>
    (rarity === "All" || a.rarity === rarity) &&
    (norm(a.name).includes(norm(augQuery)) ||
      norm(AUGMENT_VI[a.name]?.vi ?? "").includes(norm(augQuery)) ||
      norm(AUGMENT_VI[a.name]?.desc ?? "").includes(norm(augQuery)))), [rarity, augQuery]);
  const champTier = useMemo(() => {
    const map = new Map(champions.map((c) => [norm(c.name), c]));
    const mapId = new Map(champions.map((c) => [norm(c.id), c]));
    return MAYHEM_CHAMPIONS.map((m) => ({ ...m, champ: map.get(norm(m.name)) ?? mapId.get(norm(m.name.replace(/[^a-z]/gi, ""))) }));
  }, [champions]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-fuchsia-400">ARAM Mayhem · Patch {MAYHEM_META.patch}</p>
      <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">Chọn lõi (augment) theo tướng</h1>
      <p className="mt-3 max-w-3xl text-slate-400">
        {AUGMENTS.length} lõi xếp hạng S–D theo tỉ lệ thắng toàn cục (nguồn {MAYHEM_META.augmentSource}, patch {MAYHEM_META.patch}).
        Gợi ý theo tướng dựa trên vai trò + combo đặc thù, mang tính tham khảo — lõi hợp tướng này chưa chắc hợp tướng khác.
        Tier tướng nguồn {MAYHEM_META.championSource}, cập nhật {MAYHEM_META.updated}.
        Tên lõi hiện tiếng Việt cho dễ hiểu, tên tiếng Anh gốc để nhỏ trong ngoặc để đối chiếu khi chọn lõi trong game.
      </p>

      {/* Chọn tướng */}
      <section className="mt-8">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm tướng… (vd: Yasuo, Ahri, Lee Sin)"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 focus:border-fuchsia-400 focus:outline-none" />
        <div className="mt-3 flex max-h-44 flex-wrap gap-2 overflow-y-auto rounded-xl border border-white/10 bg-white/[0.02] p-3">
          {filteredChamps.map((c) => (
            <button key={c.id} onClick={() => setSelectedId(c.id)}
              className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 text-sm font-medium transition ${c.id === selected?.id ? "border-fuchsia-400 bg-fuchsia-400/15 text-white" : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"}`}>
              <Image src={c.icon} alt={c.name} width={24} height={24} className="rounded" />{c.name}
            </button>
          ))}
          {filteredChamps.length === 0 && <p className="text-sm text-slate-500">Không thấy tướng khớp.</p>}
        </div>
      </section>

      {selected && (
        <section className="mt-8">
          <div className="flex items-center gap-3">
            <Image src={selected.icon} alt={selected.name} width={48} height={48} className="rounded-xl" />
            <div>
              <h2 className="text-2xl font-bold text-white">Lõi nên chọn cho {selected.name}</h2>
              <p className="text-sm text-slate-400">{selected.tags.map((t) => ROLE_VI[t] ?? t).join(" · ")} — xếp S → D, ưu tiên lõi trên cùng khi xuất hiện</p>
            </div>
          </div>
          <div className="mt-4 grid gap-2 lg:grid-cols-2">
            {recommendations.map(({ aug, reason }, i) => <AugmentRow key={aug.name} aug={aug} reason={reason} rank={i + 1} />)}
          </div>
        </section>
      )}

      {/* Tier lõi toàn cục */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold text-white">Tier lõi toàn cục S–D</h2>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {["All", "Silver", "Gold", "Prismatic"].map((r) => (
            <button key={r} onClick={() => setRarity(r)}
              className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${rarity === r ? "border-fuchsia-400 bg-fuchsia-400/15 text-white" : "border-white/15 text-slate-300 hover:bg-white/10"}`}>
              {r === "All" ? "Tất cả" : RARITY_VI[r]}
            </button>
          ))}
          <input value={augQuery} onChange={(e) => setAugQuery(e.target.value)} placeholder="Tìm lõi tiếng Việt hoặc tiếng Anh… (vd: trái tim thép, ong, Steel)"
            className="min-w-48 flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-fuchsia-400 focus:outline-none" />
        </div>
        {(["S", "A", "B", "C", "D"] as const).map((tier) => {
          const list = globalAugments.filter((a) => a.tier === tier);
          if (!list.length) return null;
          return (
            <div key={tier} className="mt-5">
              <h3 className="mb-2 flex items-center gap-2 font-bold text-white">
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg font-black ${TIER_STYLE[tier]}`}>{tier}</span>
                {list.length} lõi
              </h3>
              <div className="grid gap-2 lg:grid-cols-2">{list.map((aug) => <AugmentRow key={aug.name} aug={aug} />)}</div>
            </div>
          );
        })}
        {globalAugments.length === 0 && <p className="mt-4 text-slate-500">Không thấy lõi khớp.</p>}
      </section>

      {/* Tier tướng */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold text-white">Tier tướng Mayhem</h2>
        <p className="mt-1 text-sm text-slate-500">Nguồn {MAYHEM_META.championSource} patch {MAYHEM_META.patch}, cập nhật {MAYHEM_META.updated}. Tỉ lệ thắng chỉ hiện với top 10 nguồn công bố, còn lại không bịa số.</p>
        {(["S+", "S", "A", "B", "C"] as const).map((tier) => {
          const list = champTier.filter((c) => c.tier === tier);
          return (
            <div key={tier} className="mt-5 flex gap-3">
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-black ${TIER_STYLE[tier]}`}>{tier}</span>
              <div className="flex flex-wrap gap-2">
                {list.map((m) => (
                  <button key={m.name} onClick={() => m.champ && setSelectedId(m.champ.id)} title={m.winRate ? `${m.winRate}% thắng` : m.name}
                    className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1.5 text-sm text-slate-200 hover:border-fuchsia-400/60">
                    {m.champ && <Image src={m.champ.icon} alt={m.name} width={26} height={26} className="rounded" />}
                    {m.champ?.name ?? m.name}{m.winRate ? <span className="text-xs font-bold text-emerald-300">{m.winRate}%</span> : null}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
