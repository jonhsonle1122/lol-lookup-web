import type { Metadata } from "next";
import ChampionBrowser from "@/components/ChampionBrowser";
import { getChampions } from "@/lib/ddragon";

export const metadata: Metadata = {
  title: "Danh sách tướng — RiftLookup",
  description:
    "Toàn bộ tướng Liên Minh Huyền Thoại từ Data Dragon: tìm kiếm và lọc theo vai trò.",
};

export const revalidate = 86400;

export default async function ChampionsPage() {
  const { version, champions } = await getChampions();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-black text-white">Danh sách tướng</h1>
      <p className="mt-2 text-slate-400">
        Dữ liệu thật từ Data Dragon của Riot Games · Patch {version} ·{" "}
        {champions.length} tướng
      </p>
      <div className="mt-8">
        {champions.length === 0 ? (
          <p className="rounded-xl border border-white/10 bg-white/5 p-8 text-center text-slate-400">
            Chưa tải được dữ liệu từ Data Dragon. Kiểm tra kết nối mạng rồi
            tải lại trang.
          </p>
        ) : (
          <ChampionBrowser version={version} champions={champions} />
        )}
      </div>
    </div>
  );
}
