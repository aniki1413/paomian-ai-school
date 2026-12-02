export type RuleExample = {
  icon: string;
  hear: string;
  say: string;
  play: string;
};

/** 五則規則各用一個例子。第 6 則起用 index % 5 重複。不要預填進輸入框。 */
export const RULE_EXAMPLES: RuleExample[] = [
  { icon: "☔", hear: "例如：下雨", say: "例如：出門記得帶傘", play: "天氣小提醒" },
  { icon: "😴", hear: "例如：想睡", say: "例如：先刷牙，再鑽進被窩", play: "生活習慣" },
  { icon: "🎨", hear: "例如：無聊", say: "例如：來畫一隻戴帽子的恐龍", play: "找事做" },
  { icon: "🙏", hear: "例如：謝謝、感謝", say: "例如：不客氣，小事一件！", play: "示範「、」可放多個字" },
  { icon: "🐱", hear: "例如：貓、喵", say: "例如：喵～你好呀！", play: "有趣的擬聲" },
];
