import Link from "next/link";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0e1a]/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-violet-600 text-lg font-black text-white">
            R
          </span>
          <span className="text-lg font-bold tracking-tight text-white">
            Rift<span className="text-cyan-400">Lookup</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-[13px] font-medium sm:text-sm text-slate-300">
          <Link href="/" className="rounded-md px-2 py-2 hover:bg-white/10 hover:text-white sm:px-3">
            Trang chủ
          </Link>
          <Link href="/champions" className="rounded-md px-2 py-2 hover:bg-white/10 hover:text-white sm:px-3">
            Tướng
          </Link>
          <Link href="/summoner" className="rounded-md px-2 py-2 hover:bg-white/10 hover:text-white sm:px-3">
            Tra cứu
          </Link>
          <Link href="/mayhem" className="rounded-md px-2 py-2 hover:bg-white/10 hover:text-white sm:px-3">
            ARAM Mayhem
          </Link>
          <Link href="/leaderboard" className="rounded-md px-2 py-2 hover:bg-white/10 hover:text-white sm:px-3">
            Xếp hạng
          </Link>
        </nav>
      </div>
    </header>
  );
}
