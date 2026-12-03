/** 人格结果角色 → 人物小传 slug；无独立小传时回退人物列表 */
const ROLE_TO_CHARACTER_SLUG: Record<string, string> = {
  梁山伯: "liang-shanbo",
  祝英台: "zhu-yingtai",
  浪花: "langhua",
  浪花儿: "langhua",
  老爹: "laodie",
  老醉鬼: "lao-zuigui",
  小女孩: "xiao-nvhai",
};

export function getCharacterBioHref(role: string): string {
  const slug = ROLE_TO_CHARACTER_SLUG[role.trim()];
  return slug ? `/characters/${slug}` : "/characters";
}
