import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  championIcon,
  championSplash,
  getChampion,
  getChampions,
  getItems,
  getRuneTrees,
  itemIcon,
  passiveIcon,
  ROLE_LABELS,
  spellIcon,
  stripHtml,
} from "@/lib/ddragon";
import { sampleBuildFor, sampleCounters, sampleSkillSequence } from "@/lib/sample-data";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const result = await getChampion(id);
  if (!result) return { title: "Không tìm thấy tướng — RiftLookup" };
  const { champion } = result;
  return {
    title: `${champion.name} — ${champion.title} | RiftLookup`,
    description: stripHtml(champion.blurb),
  };
}

const SPELL_KEYS = ["Q", "W", "E", "R"];

const STAT_LABELS: Array<[string, string]> = [
  ["hp", "Máu"],
  ["hpperlevel", "Máu / cấp"],
  ["mp", "Năng lượng"],
  ["armor", "Giáp"],
  ["spellblock", "Kháng phép"],
  ["attackdamage", "Sức mạnh công kích"],
  ["attackspeed", "Tốc độ đánh"],
  ["movespeed", "Tốc độ di chuyển"],
  ["attackrange", "Tầm đánh"],
];

function InfoBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="text-slate-400">{label}</span>
        <span className="font-semibold text-slate-200">{value}/10</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500"
          style={{ width: `${value * 10}%` }}
        />
      </div>
    </div>
  );
}

export default async function ChampionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getChampion(id);
  if (!result) notFound();
  const { version, champion } = result;
  const build = sampleBuildFor(champion.tags);
  const [items, runeTrees, allChamps] = await Promise.all([
    getItems(),
    getRuneTrees(),
    getChampions(),
  ]);
  const champById = new Map(allChamps.champions.map((c) => [c.id, c]));
  const primaryTree = runeTrees.find((t) => t.id === build.primaryTreeId);
  const secondaryTree = runeTrees.find((t) => t.id === build.secondaryTreeId);
  const runeById = new Map(runeTrees.flatMap((t) => t.runes.map((r) => [r.id, r])));
  const keystone = runeById.get(build.keystoneId);
  const skillSeq = sampleSkillSequence(build.skillOrder);
  const counters = sampleCounters(champion.id, champion.tags);

  return (
    <div>
      {/* Splash header */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={championSplash(champion.id)}
            alt={champion.name}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_20%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0e1a] via-[#0a0e1a]/55 to-transparent" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-44">
          <Link href="/champions" className="text-sm font-semibold text-cyan-300 hover:text-cyan-200">
            ← Tất cả tướng
          </Link>
          <h1 className="mt-3 text-5xl font-black text-white">{champion.name}</h1>
          <p className="mt-1 text-xl capitalize text-slate-300">{champion.title}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {champion.tags.map((t) => (
              <span
                key={t}
                className="rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-200"
              >
                {ROLE_LABELS[t] ?? t}
              </span>
            ))}
            <span className="rounded-full border border-white/20 bg-black/30 px-3 py-1 text-xs text-slate-300">
              Patch {version} · Data Dragon
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 pb-20 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          {/* Lore */}
          <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <h2 className="mb-3 text-xl font-bold text-white">Tiểu sử</h2>
            <p className="leading-relaxed text-slate-300">
              {stripHtml(champion.lore || champion.blurb)}
            </p>
          </section>

          {/* Kỹ năng */}
          <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <h2 className="mb-5 text-xl font-bold text-white">Kỹ năng</h2>
            <div className="space-y-5">
              <div className="flex gap-4">
                <Image
                  src={passiveIcon(version, champion.passive.image.full)}
                  alt={champion.passive.name}
                  width={56}
                  height={56}
                  className="h-14 w-14 shrink-0 rounded-xl border border-white/15"
                />
                <div>
                  <p className="font-bold text-white">
                    <span className="mr-2 rounded bg-violet-500/25 px-1.5 py-0.5 text-xs font-black text-violet-200">
                      Nội tại
                    </span>
                    {champion.passive.name}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-400">
                    {stripHtml(champion.passive.description)}
                  </p>
                </div>
              </div>
              {champion.spells.map((spell, i) => (
                <div key={spell.id} className="flex gap-4">
                  <Image
                    src={spellIcon(version, spell.image.full)}
                    alt={spell.name}
                    width={56}
                    height={56}
                    className="h-14 w-14 shrink-0 rounded-xl border border-white/15"
                  />
                  <div>
                    <p className="font-bold text-white">
                      <span className="mr-2 rounded bg-cyan-500/25 px-1.5 py-0.5 text-xs font-black text-cyan-200">
                        {SPELL_KEYS[i] ?? i + 1}
                      </span>
                      {spell.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Hồi chiêu: {spell.cooldownBurn}s · Năng lượng: {spell.costBurn}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-400">
                      {stripHtml(spell.description)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Build mẫu */}
          <section className="rounded-2xl border border-amber-400/25 bg-amber-500/[0.06] p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-white">Build &amp; ngọc gợi ý</h2>
              <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
                DỮ LIỆU MẪU theo vai trò — chưa phải thống kê thật
              </span>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-400">Ngọc (mẫu)</h3>
                {keystone && (
                  <div className="flex items-center gap-3">
                    <Image src={keystone.icon} alt={keystone.name} width={44} height={44} className="rounded-full bg-black/40" />
                    <div>
                      <p className="font-bold text-white">{keystone.name}</p>
                      <p className="text-xs text-slate-400">Ngọc siêu cấp · nhánh {primaryTree?.name}</p>
                    </div>
                    {primaryTree && <Image src={primaryTree.icon} alt={primaryTree.name} width={28} height={28} className="ml-auto" />}
                  </div>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {build.minorRuneIds.map((id) => {
                    const r = runeById.get(id);
                    return r ? (
                      <span key={id} className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-2.5 text-xs text-slate-200">
                        <Image src={r.icon} alt={r.name} width={20} height={20} className="rounded-full bg-black/40" />{r.name}
                      </span>
                    ) : null;
                  })}
                </div>
                <p className="mt-4 flex items-center gap-2 text-sm text-slate-300">
                  Nhánh phụ: <span className="font-semibold text-white">{secondaryTree?.name}</span>
                  {secondaryTree && <Image src={secondaryTree.icon} alt={secondaryTree.name} width={22} height={22} />}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {build.secondaryRuneIds.map((id) => {
                    const r = runeById.get(id);
                    return r ? (
                      <span key={id} className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-2.5 text-xs text-slate-200">
                        <Image src={r.icon} alt={r.name} width={20} height={20} className="rounded-full bg-black/40" />{r.name}
                      </span>
                    ) : null;
                  })}
                </div>
                <h3 className="mb-2 mt-5 text-sm font-bold uppercase tracking-wide text-slate-400">Phép bổ trợ (mẫu)</h3>
                <p className="text-sm text-slate-300">{build.spells}</p>
              </div>
              <div>
                <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-400">Trang bị mẫu</h3>
                <ol className="space-y-2">
                  {build.itemIds.map((itemId, i) => (
                    <li key={itemId} className="flex items-center gap-3 text-sm">
                      <span className="w-4 text-right font-bold text-slate-500">{i + 1}</span>
                      <Image src={itemIcon(version, itemId)} alt={items[itemId]?.name ?? `Trang bị ${itemId}`} width={36} height={36} className="rounded-lg border border-white/10" />
                      <span>
                        <span className="font-semibold text-white">{items[itemId]?.name ?? `Trang bị ${itemId}`}</span>
                        {items[itemId]?.plaintext && <span className="block text-xs text-slate-500">{items[itemId].plaintext}</span>}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
            <h3 className="mb-2 mt-6 text-sm font-bold uppercase tracking-wide text-slate-400">
              Thứ tự nâng kỹ năng (mẫu) — ưu tiên {build.skillOrder.join(" → ")}
            </h3>
            <div className="flex flex-wrap gap-1">
              {skillSeq.map((k, i) => (
                <span key={i} className={`flex h-8 w-8 flex-col items-center justify-center rounded-md text-[11px] font-black ${k === "R" ? "bg-violet-500/30 text-violet-100" : "bg-white/10 text-slate-200"}`} title={`Cấp ${i + 1}: ${k}`}>
                  {k}<span className="text-[8px] font-medium opacity-60">{i + 1}</span>
                </span>
              ))}
            </div>
          </section>

          {/* Khắc chế mẫu */}
          <section className="rounded-2xl border border-amber-400/25 bg-amber-500/[0.06] p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-white">Tướng khắc chế {champion.name}</h2>
              <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
                DỮ LIỆU MẪU — chưa phải thống kê đối đầu thật
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {counters.map((c) => {
                const champ = champById.get(c.championId);
                return (
                  <Link key={c.championId} href={`/champion/${c.championId}`} className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-center hover:border-rose-400/50 hover:bg-white/10">
                    {champ && <Image src={championIcon(version, champ.image.full)} alt={champ.name} width={48} height={48} className="mx-auto rounded-lg" />}
                    <p className="mt-2 text-sm font-bold text-white">{champ?.name ?? c.championId}</p>
                    <p className="text-xs text-rose-300">thắng {c.sampleWinRate}% (mẫu)</p>
                  </Link>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-slate-500">Tỉ lệ thắng đối đầu thật cần gom lượng lớn trận qua production key rồi thống kê theo patch/rank.</p>
          </section>
        </div>

        {/* Chỉ số */}
        <aside className="space-y-8">
          <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <h2 className="mb-4 text-xl font-bold text-white">Đánh giá tổng quan</h2>
            <div className="space-y-4">
              <InfoBar label="Tấn công" value={champion.info.attack} />
              <InfoBar label="Phòng thủ" value={champion.info.defense} />
              <InfoBar label="Phép thuật" value={champion.info.magic} />
              <InfoBar label="Độ khó" value={champion.info.difficulty} />
            </div>
          </section>
          <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <h2 className="mb-4 text-xl font-bold text-white">Chỉ số cơ bản</h2>
            <dl className="divide-y divide-white/5 text-sm">
              {STAT_LABELS.map(([key, label]) => (
                <div key={key} className="flex justify-between py-2">
                  <dt className="text-slate-400">{label}</dt>
                  <dd className="font-semibold text-slate-100">
                    {champion.stats[key] ?? "—"}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
