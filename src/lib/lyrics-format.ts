/** 蝶人序号（蝶人1／蝶人2…）→ 齐唱时展示为「蝶人们」，不出现序号 */
const BUTTERFLY_INDEX_RE = /^蝶人\d+$/;

/** 可作为唱段标注的角色；具名蝶人 solo 保留本名 */
const SPEAKER_TOKENS = new Set([
  "女蝶人们",
  "男蝶人们",
  "蝶人合唱",
  "蝶人们",
  "众蝶人",
  "部分蝶人",
  "其它蝶人",
  "梁山伯",
  "祝英台",
  "老醉鬼",
  "小女孩",
  "浪花儿",
  "浪花",
  "老爹",
  "失败",
  "大笨",
  "寂寞",
  "小灰",
  "劳碌",
  "木讷",
  "变态",
  "绝望",
  "胆小",
  "粗俗",
  "麻木",
  "合",
  "四人合",
  "众人合",
  "每一个人",
  "所有人",
]);

/** 剧本同一行多声部重唱分隔（全角双空格） */
const ENSEMBLE_GAP = "　　";

function baseSpeakerName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return null;
  // 仅「蝶人1／2」等序号齐唱归并为蝶人们；具名 solo 写本名
  if (BUTTERFLY_INDEX_RE.test(trimmed)) return "蝶人们";
  if (
    trimmed === "蝶人们" ||
    trimmed === "女蝶人们" ||
    trimmed === "男蝶人们"
  ) {
    return trimmed;
  }
  // 众蝶人 → 蝶人们；部分／其它蝶人保留，便于两声部重唱区分
  if (trimmed === "众蝶人") return "蝶人们";
  if (SPEAKER_TOKENS.has(trimmed)) return trimmed;
  // 小灰蝶 / 大笨蝶 / 失败蝶 → 去掉「蝶」后缀保留本名
  if (trimmed.endsWith("蝶") && trimmed.length > 1) {
    const stem = trimmed.slice(0, -1);
    if (SPEAKER_TOKENS.has(stem) || BUTTERFLY_INDEX_RE.test(stem)) {
      return baseSpeakerName(stem);
    }
  }
  // 二人合 / 全员合 等合唱标注
  if (trimmed !== "合" && trimmed.endsWith("合") && trimmed.length <= 4) {
    return trimmed;
  }
  return null;
}

/** 解析「梁山伯（浪花儿）」「寂寞（蝶人1）」等唱者标注 */
function canonicalizeSpeakerToken(token: string): string | null {
  const trimmed = token.trim();
  const dual = trimmed.match(/^(.+?)（([^）]+)）$/);
  if (dual) {
    const left = baseSpeakerName(dual[1]);
    const rightRaw = dual[2].trim();
    // 寂寞（蝶人1）→ 寂寞；不展示序号
    if (BUTTERFLY_INDEX_RE.test(rightRaw) && left) return left;
    const right = baseSpeakerName(rightRaw);
    if (!left && !right) return null;
    if (left && right) return left === right ? left : `${left}（${right}）`;
    return left ?? right;
  }
  return baseSpeakerName(trimmed);
}

export type LyricColumn = {
  speaker: string;
  text: string;
};

export type LyricRow = {
  speaker: string;
  text: string;
  /** 剧本同一行多声部；有值时优先按分栏渲染 */
  columns?: LyricColumn[];
};

function normalizeSpeakerLabel(speakers: string[]): string {
  if (speakers.length === 0) return "";
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const name of speakers) {
    if (seen.has(name)) continue;
    seen.add(name);
    unique.push(name);
  }
  return unique.join(" ");
}

/** 单栏：「角色　歌词」；连续角色名合并为同一唱者栏；可仅有角色名（重唱占位）。 */
function formatSingleColumn(segment: string): LyricColumn {
  const trimmed = segment.trim();
  if (!trimmed) {
    return { speaker: "", text: "" };
  }

  const parts = trimmed.split("　").map((part) => part.trim()).filter(Boolean);
  const speakers: string[] = [];
  let index = 0;
  while (index < parts.length) {
    const matched = canonicalizeSpeakerToken(parts[index]);
    if (!matched) break;
    speakers.push(matched);
    index += 1;
  }

  if (speakers.length === 0) {
    return { speaker: "", text: trimmed };
  }

  return {
    speaker: normalizeSpeakerLabel(speakers),
    text: parts.slice(index).join("　"),
  };
}

/** 将「角色　歌词」行拆成唱者栏 + 歌词栏；「　　」分隔同排重唱声部。 */
export function formatLyricLine(line: string): LyricRow {
  if (line.includes(ENSEMBLE_GAP)) {
    const columns = line.split(ENSEMBLE_GAP).map((segment) => formatSingleColumn(segment));
    // 行尾「　　」留下的空栏用于对齐，不要丢掉
    if (!line.endsWith(ENSEMBLE_GAP)) {
      while (
        columns.length > 1 &&
        !columns[columns.length - 1].speaker &&
        !columns[columns.length - 1].text
      ) {
        columns.pop();
      }
    }
    if (columns.length <= 1) {
      const only = columns[0] ?? { speaker: "", text: line };
      return { speaker: only.speaker, text: only.text };
    }
    return {
      speaker: columns.map((c) => c.speaker).filter(Boolean).join(" "),
      text: columns.map((c) => c.text).filter(Boolean).join("　"),
      columns,
    };
  }

  const column = formatSingleColumn(line);
  return { speaker: column.speaker, text: column.text };
}

/** 曲目总序编号：M-01 … M-16 */
export function formatMusicNum(index: number): string {
  return `M-${String(index + 1).padStart(2, "0")}`;
}

/** 曲目演唱者列表：歌队角色名改为蝶人们并去重。 */
export function formatArtists(artists: string): string {
  return artists
    .split(/\s*\/\s*/)
    .map((name) => name.trim())
    .filter(Boolean)
    .map((name) => canonicalizeSpeakerToken(name) ?? name)
    .filter((name, index, list) => list.indexOf(name) === index)
    .join(" / ");
}

/**
 * 连续相同唱者只在首行显示名字；无标注行视为承接上一唱者（栏位留空）。
 * 无标点断行的短尾巴（如「新娘？」「遗忘，」）并回上一行，避免错位。
 * 含「　　」的行为同排重唱，分栏保留。
 */
export function formatLyricLines(lines: string[]): LyricRow[] {
  const rows: LyricRow[] = [];
  let previousSpeaker = "";
  let previousColumnSpeakers: string[] = [];

  for (const line of lines) {
    const row = formatLyricLine(line);

    if (row.columns && row.columns.length > 1) {
      // 分栏数变化时不继承上一块唱者，避免错栏消名
      if (previousColumnSpeakers.length !== row.columns.length) {
        previousColumnSpeakers = [];
      }
      const columns = row.columns.map((col, index) => {
        if (!col.speaker) {
          return col;
        }
        if (col.speaker === previousColumnSpeakers[index]) {
          return { speaker: "", text: col.text };
        }
        return col;
      });
      previousColumnSpeakers = row.columns.map((col, index) => {
        if (col.speaker) return col.speaker;
        return previousColumnSpeakers[index] ?? "";
      });
      previousSpeaker = "";
      rows.push({
        speaker: columns.map((c) => c.speaker).filter(Boolean).join(" "),
        text: columns.map((c) => c.text).filter(Boolean).join("　"),
        columns,
      });
      continue;
    }

    previousColumnSpeakers = [];

    const last = rows[rows.length - 1];
    const isBrokenTail =
      !row.speaker &&
      Boolean(last) &&
      !last.columns &&
      row.text.length > 0 &&
      row.text.length <= 6 &&
      !/[，。！？、；…]$/.test(last.text);

    if (isBrokenTail) {
      last.text += row.text;
      continue;
    }

    if (!row.speaker) {
      rows.push({ speaker: "", text: row.text });
      continue;
    }

    if (row.speaker === previousSpeaker) {
      rows.push({ speaker: "", text: row.text });
      continue;
    }

    previousSpeaker = row.speaker;
    rows.push({ speaker: row.speaker, text: row.text });
  }

  return rows;
}
