export type RehearsalEvent = {
  date: string;
  title: string;
  description: string;
  /** 对应舞台剧照相册 id（有则时间线右侧显示「查看剧照」） */
  albumId?: string;
};

/** 排演时间线以原首页时间线为准。 */
export const REHEARSAL_TIMELINE: RehearsalEvent[] = [
  {
    date: "2026.04.18–20",
    title: "演员面试",
    description: "进行演员选拔面试，确定主要卡司。",
  },
  {
    date: "2026.05.02",
    title: "剧组破冰",
    description: "导演团队和演员进行首次线下破冰活动，《蝶》剧组正式成立。",
  },
  {
    date: "2026.06-2026.07",
    title: "线上声乐学习与剧本研读",
    description: "演员进行唱段与和声学习，并研读剧本，创作角色小传。",
  },
  {
    date: "2026.07.12",
    title: "《湾区长歌·时光织梦》大湾区高校音乐剧展演",
    description: "演出《蝶》选段及《千分之一》《飞鸟和鱼》",
    albumId: "bay-area",
  },
  {
    date: "2026.08.03",
    title: "香港中文大学2026暑期学校荧星晚会",
    description: "表演音乐剧《6个说谎的大学生》歌曲选段《千分之一》",
    albumId: "yingxing",
  },
  {
    date: "2026.09.06",
    title: "首次线下声乐联排",
    description: "进行线下合唱排练。",
  },
  {
    date: "2026.09中旬",
    title: "幕后人员招募",
    description: "构建完整制作与幕后技术团队。",
  },
  {
    date: "2026.09.23",
    title: "香港中文大学（深圳）中秋晚会",
    description:
      "和港中深 Encore 音乐剧社演唱改编版《We don't talk about Final(Bruno)》，选自《魔法满屋》",
    albumId: "cuhksz-midautumn",
  },
  {
    date: "2026.09.23",
    title: "香港中文大学2026 Mnight中秋晚会",
    description: "演唱《知己》，选自《风声》",
    albumId: "cuhk-mnight",
  },
  {
    date: "2026.09–2026.10",
    title: "剧目集中排练",
    description: "进行表演及舞蹈训练，打磨整体舞台调度。",
  },
  {
    date: "2026.10.17",
    title: "《蝶》精简版 首演",
    description: "深圳安托山公共文化中心向日葵厅。",
    albumId: "antuoshan",
  },
  {
    date: "2026.11.21–22",
    title: "《蝶》沉浸式版 演出",
    description: "香港中文大学（深圳）时光胶囊黑匣子。",
    albumId: "cuhksz",
  },
];
