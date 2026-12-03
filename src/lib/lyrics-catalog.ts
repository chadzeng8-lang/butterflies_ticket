export type SongIndex = {
  slug: string;
  title: string;
  act: string;
  num: string;
  artists: string;
  file: string;
};

export type SongMeta = Omit<SongIndex, "file"> & { lines: string[] };

export const SONG_INDEX: SongIndex[] = [
  {
    slug: "世界的尽头",
    title: "世界的尽头",
    act: "第一幕",
    num: "1",
    artists: "蝶人们 / 小女孩",
    file: "世界的尽头.ts"
  },
  {
    slug: "诗人的旅途",
    title: "诗人的旅途",
    act: "第一幕",
    num: "2",
    artists: "梁山伯 / 老醉鬼",
    file: "诗人的旅途.ts"
  },
  {
    slug: "婚礼",
    title: "婚礼",
    act: "第一幕",
    num: "3",
    artists: "蝶人们 / 老爹 / 祝英台 / 老醉鬼",
    file: "婚礼.ts"
  },
  {
    slug: "新娘",
    title: "新娘",
    act: "第一幕",
    num: "4",
    artists: "梁山伯 / 祝英台 / 女蝶人们 / 浪花儿",
    file: "新娘.ts"
  },
  {
    slug: "他究竟是谁",
    title: "他究竟是谁",
    act: "第一幕",
    num: "5",
    artists: "祝英台 / 浪花儿 / 老爹 / 小灰 / 大笨",
    file: "他究竟是谁.ts"
  },
  {
    slug: "夜色",
    title: "夜色",
    act: "第一幕",
    num: "6",
    artists: "梁山伯 / 老爹 / 老醉鬼",
    file: "夜色.ts"
  },
  {
    slug: "消息",
    title: "消息",
    act: "第一幕",
    num: "7",
    artists: "祝英台 / 蝶人们 / 老爹 / 浪花儿",
    file: "消息.ts"
  },
  {
    slug: "诗句",
    title: "诗句",
    act: "第一幕",
    num: "8",
    artists: "梁山伯 / 祝英台",
    file: "诗句.ts"
  },
  {
    slug: "欲望之酒",
    title: "欲望之酒",
    act: "第一幕",
    num: "9",
    artists: "老爹 / 浪花儿 / 蝶人们 / 梁山伯 / 老醉鬼",
    file: "欲望之酒.ts"
  },
  {
    slug: "以做人的名义",
    title: "以做人的名义",
    act: "第二幕",
    num: "1",
    artists: "蝶人们 / 梁山伯 / 老爹",
    file: "以做人的名义.ts"
  },
  {
    slug: "为什么让我爱上了你",
    title: "为什么让我爱上了你",
    act: "第二幕",
    num: "2",
    artists: "祝英台 / 梁山伯 / 老醉鬼",
    file: "为什么让我爱上了你.ts"
  },
  {
    slug: "新世界",
    title: "新世界",
    act: "第二幕",
    num: "3",
    artists: "蝶人们 / 梁山伯 / 祝英台 / 小女孩",
    file: "新世界.ts"
  },
  {
    slug: "蝴蝶的声音",
    title: "蝴蝶的声音",
    act: "第二幕",
    num: "4",
    artists: "浪花儿 / 小女孩 / 蝶人们",
    file: "蝴蝶的声音.ts"
  },
  {
    slug: "判决",
    title: "判决",
    act: "第二幕",
    num: "5",
    artists: "老爹 / 蝶人们 / 梁山伯 / 祝英台 / 浪花儿",
    file: "判决.ts"
  },
  {
    slug: "心脏",
    title: "心脏",
    act: "第二幕",
    num: "6",
    artists: "祝英台 / 梁山伯",
    file: "心脏.ts"
  },
  {
    slug: "化蝶之火",
    title: "化蝶之火",
    act: "第二幕",
    num: "7",
    artists: "蝶人们 / 老醉鬼 / 老爹 / 祝英台 / 梁山伯 / 浪花儿",
    file: "化蝶之火.ts"
  }
];

const loaders: Record<string, () => Promise<{ lines: readonly string[] }>> = {
  "世界的尽头": () => import("./lyrics-songs/世界的尽头"),
  "诗人的旅途": () => import("./lyrics-songs/诗人的旅途"),
  "婚礼": () => import("./lyrics-songs/婚礼"),
  "新娘": () => import("./lyrics-songs/新娘"),
  "他究竟是谁": () => import("./lyrics-songs/他究竟是谁"),
  "夜色": () => import("./lyrics-songs/夜色"),
  "消息": () => import("./lyrics-songs/消息"),
  "诗句": () => import("./lyrics-songs/诗句"),
  "欲望之酒": () => import("./lyrics-songs/欲望之酒"),
  "以做人的名义": () => import("./lyrics-songs/以做人的名义"),
  "为什么让我爱上了你": () => import("./lyrics-songs/为什么让我爱上了你"),
  "新世界": () => import("./lyrics-songs/新世界"),
  "蝴蝶的声音": () => import("./lyrics-songs/蝴蝶的声音"),
  "判决": () => import("./lyrics-songs/判决"),
  "心脏": () => import("./lyrics-songs/心脏"),
  "化蝶之火": () => import("./lyrics-songs/化蝶之火"),
};

function decodeSlug(slug: string): string {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

export function getSongIndex(slug: string): SongIndex | null {
  const decoded = decodeSlug(slug);
  return SONG_INDEX.find((s) => s.slug === decoded || s.title === decoded) ?? null;
}

export async function loadSong(slug: string): Promise<SongMeta | null> {
  const meta = getSongIndex(slug);
  if (!meta) return null;
  const mod = await loaders[meta.slug]();
  return {
    slug: meta.slug,
    title: meta.title,
    act: meta.act,
    num: meta.num,
    artists: meta.artists,
    lines: [...mod.lines],
  };
}

export function getAdjacentSongs(slug: string): {
  prev: SongIndex | null;
  next: SongIndex | null;
} {
  const meta = getSongIndex(slug);
  if (!meta) return { prev: null, next: null };
  const index = SONG_INDEX.findIndex((s) => s.slug === meta.slug);
  return {
    prev: index > 0 ? SONG_INDEX[index - 1] : null,
    next: index >= 0 && index < SONG_INDEX.length - 1 ? SONG_INDEX[index + 1] : null,
  };
}
