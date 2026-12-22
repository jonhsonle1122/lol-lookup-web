import type { Metadata } from "next";
import MayhemClient from "@/components/MayhemClient";
import { championIcon, getChampions } from "@/lib/ddragon";

export const metadata: Metadata = {
  title: "ARAM Mayhem — Gợi ý chọn lõi theo tướng | RiftLookup",
  description: "Tier lõi augment S-D, gợi ý lõi hợp từng tướng và tier tướng ARAM Mayhem patch 26.24.",
};
export const revalidate = 86400;

export default async function MayhemPage() {
  const { version, champions } = await getChampions();
  return (
    <MayhemClient
      champions={champions.map((c) => ({
        id: c.id, name: c.name, tags: c.tags,
        icon: championIcon(version, c.image.full),
      }))}
    />
  );
}
