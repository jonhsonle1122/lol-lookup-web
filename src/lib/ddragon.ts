// Data Dragon (CDN tĩnh chính thức của Riot) — không cần API key.
// Fetch phía server + cache 24h qua Next.js fetch revalidate.

const DDRAGON = "https://ddragon.leagueoflegends.com";
const LOCALE = "vi_VN";
const FALLBACK_VERSION = "16.24.1";
const REVALIDATE = 60 * 60 * 24; // 24h — Data Dragon chỉ đổi theo patch

export interface ChampionSummary {
  id: string;
  key: string;
  name: string;
  title: string;
  blurb: string;
  tags: string[];
  image: { full: string };
  info: { attack: number; defense: number; magic: number; difficulty: number };
  stats: Record<string, number>;
}

export interface ChampionSpell {
  id: string;
  name: string;
  description: string;
  tooltip: string;
  maxrank: number;
  cooldownBurn: string;
  costBurn: string;
  image: { full: string };
}

export interface ChampionDetail extends ChampionSummary {
  lore: string;
  allytips: string[];
  enemytips: string[];
  passive: { name: string; description: string; image: { full: string } };
  spells: ChampionSpell[];
  skins: { id: string; num: number; name: string }[];
}

export async function getLatestVersion(): Promise<string> {
  try {
    const res = await fetch(`${DDRAGON}/api/versions.json`, {
      next: { revalidate: REVALIDATE },
    });
    if (!res.ok) return FALLBACK_VERSION;
    const versions = (await res.json()) as string[];
    return versions[0] ?? FALLBACK_VERSION;
  } catch {
    return FALLBACK_VERSION;
  }
}

export async function getChampions(): Promise<{
  version: string;
  champions: ChampionSummary[];
}> {
  const version = await getLatestVersion();
  try {
    const res = await fetch(
      `${DDRAGON}/cdn/${version}/data/${LOCALE}/champion.json`,
      { next: { revalidate: REVALIDATE } },
    );
    if (!res.ok) throw new Error(`Data Dragon ${res.status}`);
    const json = (await res.json()) as {
      data: Record<string, ChampionSummary>;
    };
    const champions = Object.values(json.data).sort((a, b) =>
      a.name.localeCompare(b.name, "vi"),
    );
    return { version, champions };
  } catch {
    // Mất mạng lúc build/render: trả danh sách rỗng thay vì sập trang.
    return { version, champions: [] };
  }
}

export async function getChampion(
  id: string,
): Promise<{ version: string; champion: ChampionDetail } | null> {
  const version = await getLatestVersion();
  try {
    const res = await fetch(
      `${DDRAGON}/cdn/${version}/data/${LOCALE}/champion/${encodeURIComponent(id)}.json`,
      { next: { revalidate: REVALIDATE } },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data: Record<string, ChampionDetail>;
    };
    const champion = json.data[id] ?? Object.values(json.data)[0];
    if (!champion) return null;
    return { version, champion };
  } catch {
    return null;
  }
}

// --- URL ảnh ---
export const championIcon = (version: string, imageFull: string) =>
  `${DDRAGON}/cdn/${version}/img/champion/${imageFull}`;

export const championSplash = (id: string) =>
  `${DDRAGON}/cdn/img/champion/splash/${id}_0.jpg`;

export const championLoading = (id: string) =>
  `${DDRAGON}/cdn/img/champion/loading/${id}_0.jpg`;

export const spellIcon = (version: string, imageFull: string) =>
  `${DDRAGON}/cdn/${version}/img/spell/${imageFull}`;

export const passiveIcon = (version: string, imageFull: string) =>
  `${DDRAGON}/cdn/${version}/img/passive/${imageFull}`;

export const profileIcon = (version: string, iconId: number) =>
  `${DDRAGON}/cdn/${version}/img/profileicon/${iconId}.png`;

export const itemIcon = (version: string, itemId: number) =>
  `${DDRAGON}/cdn/${version}/img/item/${itemId}.png`;

export const ROLE_LABELS: Record<string, string> = {
  Fighter: "Đấu Sĩ",
  Mage: "Pháp Sư",
  Assassin: "Sát Thủ",
  Tank: "Đỡ Đòn",
  Marksman: "Xạ Thủ",
  Support: "Hỗ Trợ",
};

export const stripHtml = (html: string) =>
  html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

// Phép bổ trợ: summonerSpellId -> file ảnh Data Dragon.
export const SUMMONER_SPELLS: Record<number, string> = {
  1: "SummonerBoost.png", 3: "SummonerExhaust.png", 4: "SummonerFlash.png",
  6: "SummonerHaste.png", 7: "SummonerHeal.png", 11: "SummonerSmite.png",
  12: "SummonerTeleport.png", 13: "SummonerMana.png", 14: "SummonerDot.png",
  21: "SummonerBarrier.png", 30: "SummonerPoroRecall.png", 31: "SummonerPoroThrow.png",
  32: "SummonerSnowball.png", 39: "SummonerSnowURFSnowball_Mark.png",
  54: "Summoner_UltBookPlaceholder.png", 55: "Summoner_UltBookSmitePlaceholder.png",
};
export const summonerSpellIcon = (version: string, spellId: number) =>
  SUMMONER_SPELLS[spellId]
    ? `${DDRAGON}/cdn/${version}/img/spell/${SUMMONER_SPELLS[spellId]}`
    : null;

// championId số -> {id chữ, tên tiếng Việt} từ champion.json (cache 24h).
export async function getChampionIdMap(): Promise<
  Record<number, { id: string; name: string }>
> {
  const { champions } = await getChampions();
  const map: Record<number, { id: string; name: string }> = {};
  for (const c of champions) map[Number(c.key)] = { id: c.id, name: c.name };
  return map;
}

// Ngọc bổ trợ chính (keystone) id -> đường dẫn icon Data Dragon.
export async function getRuneIconMap(): Promise<Record<number, string>> {
  const version = await getLatestVersion();
  try {
    const res = await fetch(
      `${DDRAGON}/cdn/${version}/data/${LOCALE}/runesReforged.json`,
      { next: { revalidate: REVALIDATE } },
    );
    if (!res.ok) return {};
    const trees = (await res.json()) as Array<{
      icon: string;
      slots: Array<{ runes: Array<{ id: number; icon: string }> }>;
    }>;
    const map: Record<number, string> = {};
    for (const tree of trees)
      for (const slot of tree.slots)
        for (const rune of slot.runes)
          map[rune.id] = `${DDRAGON}/cdn/img/${rune.icon}`;
    return map;
  } catch {
    return {};
  }
}

export interface ItemInfo { name: string; plaintext: string }
export async function getItems(): Promise<Record<number, ItemInfo>> {
  const version = await getLatestVersion();
  try {
    const res = await fetch(`${DDRAGON}/cdn/${version}/data/${LOCALE}/item.json`, { next: { revalidate: REVALIDATE } });
    if (!res.ok) return {};
    const json = (await res.json()) as { data: Record<string, { name: string; plaintext?: string }> };
    const map: Record<number, ItemInfo> = {};
    for (const [id, item] of Object.entries(json.data)) map[Number(id)] = { name: item.name, plaintext: item.plaintext ?? "" };
    return map;
  } catch { return {}; }
}
export interface RuneInfo { id: number; name: string; icon: string; treeName: string }
export interface RuneTree { id: number; name: string; icon: string; runes: RuneInfo[] }
export async function getRuneTrees(): Promise<RuneTree[]> {
  const version = await getLatestVersion();
  try {
    const res = await fetch(`${DDRAGON}/cdn/${version}/data/${LOCALE}/runesReforged.json`, { next: { revalidate: REVALIDATE } });
    if (!res.ok) return [];
    const trees = (await res.json()) as Array<{ id:number; name:string; icon:string; slots:Array<{runes:Array<{id:number;name:string;icon:string}>}> }>;
    return trees.map(t => ({ id:t.id, name:t.name, icon:`${DDRAGON}/cdn/img/${t.icon}`,
      runes:t.slots.flatMap(slot=>slot.runes.map(r=>({id:r.id,name:r.name,icon:`${DDRAGON}/cdn/img/${r.icon}`,treeName:t.name}))) }));
  } catch { return []; }
}
