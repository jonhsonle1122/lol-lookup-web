import type { Metadata } from "next";
import Header from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://lol-lookup-web.vercel.app"),
  title: "RiftLookup — Tra cứu người chơi & tướng Liên Minh Huyền Thoại",
  description:
    "Tra cứu Riot ID, rank, lịch sử trận, live game, thông thạo tướng, bảng xếp hạng Thách Đấu và thông tin tướng Liên Minh Huyền Thoại.",
  openGraph: {
    title: "RiftLookup — Tra cứu Liên Minh Huyền Thoại",
    description:
      "Rank, lịch sử trận, live game, thông thạo và bảng xếp hạng người chơi LoL theo Riot ID.",
    url: "https://lol-lookup-web.vercel.app",
    siteName: "RiftLookup",
    locale: "vi_VN",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "RiftLookup — Tra cứu Liên Minh Huyền Thoại",
    description: "Tra cứu Riot ID, rank, lịch sử trận và tướng LoL.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body className="min-h-screen bg-[#0a0e1a] font-sans text-slate-200 antialiased">
        <Header />
        <main>{children}</main>
        <footer className="border-t border-white/10 py-8">
          <div className="mx-auto max-w-6xl px-4 text-center text-xs leading-relaxed text-slate-500">
            <p>
              RiftLookup là dự án độc lập, không liên kết với Riot Games hay
              Blitz. League of Legends và mọi hình ảnh tướng là tài sản của
              Riot Games, Inc. Dữ liệu tướng lấy từ Data Dragon; dữ liệu
              người chơi lấy từ Riot Games API khi đã gắn khóa.
            </p>
            <p className="mt-2">
              Dữ liệu mẫu (ghi rõ tại chỗ): tier list, build/ngọc gợi ý,
              thứ tự nâng kỹ năng và tướng khắc chế — các mục này cần
              production key gom lượng lớn trận đấu mới có số thật. Chưa gắn
              khóa thì tra cứu/bảng xếp hạng chạy DEMO.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
