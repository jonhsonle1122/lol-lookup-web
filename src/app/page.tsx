import Image from "next/image";
import Link from "next/link";
import SearchForm from "@/components/SearchForm";
import RecentSearches from "@/components/RecentSearches";
import {
  championIcon,
  championLoading,
  getChampions,
  ROLE_LABELS,
} from "@/lib/ddragon";
import { FEATURED_CHAMPION_IDS, SAMPLE_TIER_LIST } from "@/lib/sample-data";

export const revalidate = 86400;

const TIER_STYLES: Record<string, string> = {
  S: "bg-rose-500/20 text-rose-300 border-rose-400/40",
  A: "bg-amber-500/20 text-amber-300 border-amber-400/40",
  B: "bg-sky-500/20 text-sky-300 border-sky-400/40",
};

export default async function HomePage() {
  const { version, champions } = await getChampions();
  const byId = new Map(champions.map((c) => [c.id, c]));
  const featured = FEATURED_CHAMPION_IDS.map((id) => byId.get(id)).filter(
    (c) => c !== undefined,
  );

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(34,211,238,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(139,92,246,0.16),transparent_55%)]" />
        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-20 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-cyan-400">
            League of Legends · Patch {version}
          </p>
          <h1 className="mx-auto max-w-3xl text-4xl font-black leading-tight text-white sm:text-5xl">
            Tra cứu người chơi &amp; tướng{" "}
            <span className="bg-gradient-to-r from-cyan-400 to-violet-500 bg-clip-text text-transparent">
              Liên Minh Huyền Thoại
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-400">
            Nhập Riot ID để xem rank và lịch sử trận đấu, hoặc khám phá thông
            tin, kỹ năng của hơn {champions.length || 160} vị tướng.
          </p>
          <div className="mx-auto mt-8 max-w-2xl">
            <SearchForm large />
            <p className="mt-3 text-xs text-slate-500">
              Server: VN2 · KR · EUW · NA — chưa gắn Riot API key thì kết quả
              hiển thị dữ liệu DEMO.
            </p>
            <RecentSearches />
          </div>
        </div>
      </section>

      {/* ARAM Mayhem */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <Link href="/mayhem" className="block rounded-2xl border border-fuchsia-400/30 bg-gradient-to-r from-fuchsia-500/15 to-cyan-500/10 p-6 transition hover:border-fuchsia-400/60">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-fuchsia-300">ARAM Mayhem</p>
          <h2 className="mt-1 text-2xl font-bold text-white">Chọn lõi nào cho tướng của bạn?</h2>
          <p className="mt-1 text-slate-400">235 lõi xếp hạng S–D, gợi ý theo từng tướng, tier tướng Mayhem patch 26.24 →</p>
        </Link>
      </section>

      {/* Tướng nổi bật */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="text-2xl font-bold text-white">Tướng nổi bật</h2>
          <Link href="/champions" className="text-sm font-semibold text-cyan-400 hover:text-cyan-300">
            Xem tất cả tướng →
          </Link>
        </div>
        {featured.length === 0 ? (
          <p className="rounded-xl border border-white/10 bg-white/5 p-6 text-slate-400">
            Chưa tải được dữ liệu tướng từ Data Dragon. Kiểm tra kết nối mạng
            rồi tải lại trang.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {featured.map((c) => (
              <Link
                key={c.id}
                href={`/champion/${c.id}`}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:border-cyan-400/50 hover:bg-white/10"
              >
                <div className="relative aspect-[308/560] max-h-64 w-full overflow-hidden">
                  <Image
                    src={championLoading(c.id)}
                    alt={c.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover object-top transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-3 pt-10">
                    <p className="font-bold text-white">{c.name}</p>
                    <p className="text-xs capitalize text-slate-300">{c.title}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 p-3">
                  {c.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-medium text-slate-300"
                    >
                      {ROLE_LABELS[t] ?? t}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Tier list mẫu */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-2xl font-bold text-white">Tier list</h2>
          <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
            DỮ LIỆU MẪU — chưa phải thống kê trận đấu thật
          </span>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3">Tier</th>
                <th className="px-4 py-3">Tướng</th>
                <th className="px-4 py-3">Vị trí</th>
                <th className="px-4 py-3 text-right">Tỉ lệ thắng (mẫu)</th>
                <th className="px-4 py-3 text-right">Tỉ lệ chọn (mẫu)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 bg-white/[0.03]">
              {SAMPLE_TIER_LIST.map((entry) => {
                const champ = byId.get(entry.championId);
                return (
                  <tr key={`${entry.championId}-${entry.role}`} className="hover:bg-white/5">
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border font-black ${TIER_STYLES[entry.tier]}`}
                      >
                        {entry.tier}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/champion/${entry.championId}`}
                        className="flex items-center gap-3 font-semibold text-white hover:text-cyan-300"
                      >
                        {champ && (
                          <Image
                            src={championIcon(version, champ.image.full)}
                            alt={champ.name}
                            width={36}
                            height={36}
                            className="rounded-lg"
                          />
                        )}
                        {champ?.name ?? entry.championId}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-300">{entry.role}</td>
                    <td className="px-4 py-3 text-right font-medium text-slate-200">
                      {entry.winRate.toFixed(1)}%
                    </td>
                    <td className="px-4 py-3 text-right text-slate-400">
                      {entry.pickRate.toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Tier list thật cần thu thập lượng lớn trận đấu qua Riot API
          (production key) rồi thống kê theo patch / bậc rank — xem README.
        </p>
      </section>
    </div>
  );
}
