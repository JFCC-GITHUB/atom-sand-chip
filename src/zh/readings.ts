/**
 * Words the font would read wrongly by itself. The digit after a character picks its reading: 0 is the
 * font's default, 1 the second in the font's table, and so on. Longer words win over shorter ones.
 */
export const READINGS = [
  // 一 before a fourth tone is ㄧˊ, before the others ㄧˋ
  '一1樣', '一1片', '一1次', '一1步', '一1下', '一1部分1',
  '一2根', '一2格', '一2層', '一2顆', '一2整根', '一2枝', '一2起', '一2點',
  // 不 before a fourth tone is ㄅㄨˊ
  '不1是', '找不1到',
  '長1晶', '長1大', '重1複', '重1新',
  '沙子1', '鏡子1', '孩子1',
  '分1子', '冠1狀', '這個1',
  '和1', // always the ㄏㄢˋ that means "and"
  '磨得1', '排得1', '挑1出',
];
