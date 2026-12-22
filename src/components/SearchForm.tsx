"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { REGIONS } from "@/lib/regions";

export default function SearchForm({
  initialName = "",
  initialTag = "",
  initialRegion = "VN2",
  large = false,
}: {
  initialName?: string;
  initialTag?: string;
  initialRegion?: string;
  large?: boolean;
}) {
  const router = useRouter();
  const [riotId, setRiotId] = useState(
    initialName ? `${initialName}#${initialTag}` : "",
  );
  const [region, setRegion] = useState(initialRegion);
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const value = riotId.trim();
    const hashIndex = value.lastIndexOf("#");
    if (hashIndex <= 0 || hashIndex === value.length - 1) {
      setError("Nhập Riot ID dạng Tên#Tag, ví dụ: Hide on bush#KR1");
      return;
    }
    const name = value.slice(0, hashIndex).trim();
    const tag = value.slice(hashIndex + 1).trim();
    setError("");
    router.push(
      `/summoner?name=${encodeURIComponent(name)}&tag=${encodeURIComponent(tag)}&region=${region}`,
    );
  }

  return (
    <form onSubmit={submit} className="w-full">
      <div
        className={`flex w-full flex-col gap-2 rounded-2xl border border-white/15 bg-white/5 p-2 shadow-2xl shadow-black/40 sm:flex-row ${
          large ? "sm:p-2.5" : ""
        }`}
      >
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          aria-label="Chọn server"
          className={`rounded-xl border border-white/10 bg-[#131a2e] px-3 font-semibold text-cyan-300 outline-none focus:border-cyan-400 ${
            large ? "py-3.5 text-base" : "py-2.5 text-sm"
          }`}
        >
          {REGIONS.map((r) => (
            <option key={r.code} value={r.code}>
              {r.code}
            </option>
          ))}
        </select>
        <input
          value={riotId}
          onChange={(e) => setRiotId(e.target.value)}
          placeholder="Nhập Riot ID: Tên#Tag (vd: Faker#KR1)"
          aria-label="Riot ID dạng Tên#Tag"
          className={`min-w-0 flex-1 rounded-xl bg-transparent px-3 text-white placeholder:text-slate-500 outline-none ${
            large ? "py-3.5 text-base" : "py-2.5 text-sm"
          }`}
        />
        <button
          type="submit"
          className={`shrink-0 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 font-bold text-white transition hover:brightness-110 ${
            large ? "px-7 py-3.5 text-base" : "px-5 py-2.5 text-sm"
          }`}
        >
          Tra cứu
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-rose-400">{error}</p>}
    </form>
  );
}
