import type { Metadata } from "next";
import Header from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "RiftLookup — Tra cứu người chơi & tướng Liên Minh Huyền Thoại",
  description:
    "Tra cứu Riot ID, rank, lịch sử trận đấu và thông tin tướng Liên Minh Huyền Thoại. Dữ liệu tướng từ Data Dragon của Riot Games.",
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
          </div>
        </footer>
      </body>
    </html>
  );
}
