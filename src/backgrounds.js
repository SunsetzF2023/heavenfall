/* ================= 出身背景（這具身體在江湖裡的來歷） =================
   參考博德之門3：初始背景決定六維屬性，屬性衍生被動。
   穿越者的靈魂裝進了一個有故事的身份——身體自帶前世因果，
   村民也許認得「你」，江湖也許還記得「你」的賬。
*/
export const ATTRS = {
  ti: '體魄',    // 生命、挨揍
  shen: '身手',  // 行動力、閃避
  xin: '心智',   // 真氣、悟性
  kou: '口才',   // 遊說、砍價
  ji: '機敏',    // 偷竊、洞察
  fu: '福緣',    // 奇遇、掉落
};

export const BACKGROUNDS = {
  zongmen: {
    name: '宗门子弟', icon: '⛩️',
    desc: '小宗門的外門弟子。宗門被併吞後四散逃命，根基還在。',
    attrs: { ti: 3, shen: 3, xin: 5, kou: 2, ji: 2, fu: 2 },
    passive: { id: 'jibengong', name: '基本功紮實', desc: '基礎真氣 +1；每場戰鬥起手獲得 2 點護甲。' },
    intro: '這具身體的肌肉裡還留著日復一日的晨功記憶——站桩、吐納、再站桩。',
  },
  shijia: {
    name: '世家子弟', icon: '🏮',
    desc: '沒落世家的庶出。見過世面，也見過世態炎涼。',
    attrs: { ti: 2, shen: 2, xin: 3, kou: 5, ji: 3, fu: 2 },
    passive: { id: 'renmai', name: '世家餘蔭', desc: '初始銀兩 +30；商店價格 9 折。' },
    intro: '這具身體習慣了挺直腰板走路——哪怕包袱裡只剩下幾個銅板。',
  },
  qiaofu: {
    name: '樵夫后人', icon: '🪓',
    desc: '深山砍柴人的孩子。力氣是日頭底下練出來的。',
    attrs: { ti: 5, shen: 4, xin: 2, kou: 2, ji: 3, fu: 1 },
    passive: { id: 'mountain', name: '山民筋骨', desc: '生命上限額外 +8；野外事件的負面效果減輕。' },
    intro: '這雙手上的繭比你的年紀還老。山裡的路，閉著眼都摸得出來。',
  },
  daozei: {
    name: '盗贼传人', icon: '🗝️',
    desc: '祖上三代吃「翻山越嶺」這碗飯。手比腦子快。',
    attrs: { ti: 2, shen: 4, xin: 2, kou: 3, ji: 6, fu: 1 },
    passive: { id: 'sticky_fingers', name: '妙手空空', desc: '解鎖偷竊選項；戰鬥掉落與額外收益提升。' },
    intro: '這具身體的手指總是閒不住——看到別人的錢袋，指腹就開始發癢。',
  },
  huangzi: {
    name: '流亡皇子', icon: '👑',
    desc: '宮變中逃出來的龍種。普天之下，皆是危險。',
    attrs: { ti: 2, shen: 2, xin: 3, kou: 5, ji: 2, fu: 4 },
    passive: { id: 'longqi', name: '龍氣未散', desc: '口才判定大幅加成；部分 NPC 會對你莫名敬畏。' },
    intro: '這具身體照水自照的時候，眉眼間有種說不出的貴氣——與這身粗布衣裳格格不入。',
  },
  liumin: {
    name: '流民之徒', icon: '🍂',
    desc: '災年裡爬出來的。什麼苦都吃過，所以什麼都不怕。',
    attrs: { ti: 4, shen: 4, xin: 2, kou: 2, ji: 4, fu: 2 },
    passive: { id: 'survive', name: '求生本能', desc: '生命低於 30% 時，造成的傷害 +2。' },
    intro: '這具身體瘦得肋條分明，但眼睛亮得嚇人——餓過肚子的人，眼神都不一樣。',
  },
  shuojing: {
    name: '说经人', icon: '📿',
    desc: '破廟裡給香客講經的。半部經書，滿嘴故事。',
    attrs: { ti: 2, shen: 2, xin: 6, kou: 4, ji: 2, fu: 2 },
    passive: { id: 'wuxin', name: '悟性過人', desc: '基礎真氣 +1；獲得經驗 +15%。' },
    intro: '這具身體張嘴就是「話說」——經書裡的道理未必懂，故事倒是張口就來。',
  },
  chijiao: {
    name: '赤脚医生学徒', icon: '🌿',
    desc: '跟著赤腳大夫跑遍了十里八鄉。認得草藥，也認得人心。',
    attrs: { ti: 3, shen: 2, xin: 4, kou: 3, ji: 3, fu: 2 },
    passive: { id: 'medic_hand', name: '岐黃之手', desc: '所有治療效果 +40%。' },
    intro: '這具身體聞到藥草味就安心——師父的藥箱，好像還壓在肩上。',
  },
};

/* 屬性衍生數值：在開局結算時應用 */
export function deriveStats(attrs) {
  return {
    hpBonus: attrs.ti * 3,
    apBonus: attrs.shen >= 5 ? 1 : 0,
    qiBonus: attrs.xin >= 5 ? 1 : 0,
    discount: attrs.kou >= 6 ? 0.8 : attrs.kou >= 4 ? 0.9 : 1,
    stealUnlocked: attrs.ji >= 5,
    luckBonus: attrs.fu,
  };
}
