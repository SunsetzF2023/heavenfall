/* ================= 卡牌：第二章通用池・稀有（★3）・補完兵器 =================
   第二章（武道城）才會出現的通用牌與 ★2 兵器；★3 牌與兵器只由寶箱／黑心商人／精英掉落。
   包含「卡牌新增工作表」裡原本未實裝的 8 件兵器。
*/
import { v, R, pick, inst } from '../utils.js';
import { B, G } from '../state.js';
import { armor, attack, draw, equippedList, gainAp, gainCard, gainQi, heal, log, loseHp } from '../engine/combat.js';
import { CARDS, COMMON_POOL, cname } from './index.js';

const poolAtk = () => COMMON_POOL.filter(id => CARDS[id].type === '武技' && !CARDS[id].req && !CARDS[id].exile);

export const EXTRA_CARDS = {
  yayu_card: { name: '鴉羽', type: '武技', star: 2, text: u => `造成 ${v(u, 3, 5)} 傷害 ×2`, play: c => c.atk(v(c.u, 3, 5), { hits: 2 }) },
  // ---- 兵器（工作表） ----
  lianjia: { name: '連枷', type: '兵器', star: 2, text: u => `回合結束時，對手牌組每有 ${v(u, 4, 3)} 張牌，造成 1 穿刺傷害`, eq: { turnEnd: u => { const n = Math.floor(B.e.deck.length / v(u, 4, 3)); if (n) { log(`連枷揮出：${n} 穿刺傷害`); attack(B.p, B.e, n, { pierce: true }); } } } },
  tanggong: { name: '彈弓', type: '兵器', star: 2, text: u => `每使用 1 張身法牌，對手受 ${v(u, 1, 2)} 傷害`, eq: { onShenfa: u => attack(B.p, B.e, v(u, 1, 2)) } },
  fangyupao: { name: '防禦火炮', type: '兵器', star: 2, text: u => `每當你獲得護甲，對手受 ${v(u, 2, 3)} 傷害`, eq: { onArmor: u => attack(B.p, B.e, v(u, 2, 3)) } },
  mati: { name: '馬蹄鐵', type: '兵器', star: 2, text: u => `每回合開始，你每裝備 1 件兵器（含它）獲得 ${v(u, 1, 2)} 護甲`, eq: { turnStart: u => armor(B.p, equippedList().length * v(u, 1, 2)) } },
  famufu: { name: '伐木斧', type: '兵器', star: 3, text: u => `每回合開始，獲得 ${v(u, 1, 2)} 張隨機武技牌`, eq: { turnStart: u => { for (let i = 0; i < v(u, 1, 2); i++) gainCard(B.p, pick(poolAtk(), 1)[0]); } } },
  gongjiangbao: { name: '工匠背包', type: '兵器', star: 3, text: u => `每回合開始，從牌庫抽 ${v(u, 1, 2)} 張身法牌，其消耗變為 0（沒有身法牌則無效果）`, eq: { turnStart: u => {
    const p = B.p, keep = new Set(p.hand.concat(p.removed, p.traps.map(t => t.card)).map(c => c.uid));
    pick(p.battleDeck.filter(x => CARDS[x.id].type === '身法' && !keep.has(x.uid)), v(u, 1, 2)).forEach(c => { p.hand.push(c); c.free = true; log(`工匠背包：【${cname(c)}】入手，消耗變 0`, c); });
  } } },
  taomujian: { name: '桃木劍', type: '兵器', star: 3, text: u => `你每累計造成 ${v(u, 4, 3)} 點傷害，回復 1 生命`, eq: { onDealt: (u, d) => {
    const k = v(u, 4, 3); B.peach = (B.peach || 0) + d; const n = Math.floor(B.peach / k);
    if (n) { B.peach -= n * k; heal(B.p, n); }
  } } },
  qiguaidoupeng: { name: '奇怪的斗篷', type: '兵器', star: 3, text: u => `對手每回合使用的前 ${v(u, 1, 2)} 張牌無效`, eq: { foeTurnStart: u => { B.e.st.silenced = (B.e.st.silenced || 0) + v(u, 1, 2); log('奇怪的斗篷散發出詭異的氣場……'); } } },
  // ---- 第二章通用池 ----
  meihuazhen: { name: '梅花針', type: '武技', star: 2, text: u => `造成 1 穿刺傷害 ×${v(u, 4, 5)}`, play: c => c.atk(1, { hits: v(c.u, 4, 5), pierce: true }) },
  caishenqi: { name: '財大氣粗', type: '武技', star: 2, req: c => !c.me.isPlayer || G.gold >= v(c.u, 10, 8), text: u => `花 ${v(u, 10, 8)} 銀兩，造成 ${v(u, 12, 15)} 傷害（銀兩不足無法打出）`, play: c => { if (c.me.isPlayer) { G.gold -= v(c.u, 10, 8); log(`撒出 ${v(c.u, 10, 8)} 銀兩`); } c.atk(v(c.u, 12, 15)); } },
  taojia: { name: '討價還價', type: '吐納', star: 1, text: u => `真氣 +1，本場戰鬥獲勝後額外 +${v(u, 6, 10)} 銀兩`, play: c => { gainQi(c.me, 1); if (c.me.isPlayer) { B.bonusGold = (B.bonusGold || 0) + v(c.u, 6, 10); log('你把價錢又砍了一刀'); } } },
  xuzhang: { name: '虛張聲勢', type: '身法', star: 1, ap: 1, text: u => `獲得護甲：對手每有 1 張手牌 +${v(u, 3, 4)}`, play: c => armor(c.me, c.foe.hand.length * v(c.u, 3, 4)) },
  modao: { name: '磨刀不誤砍柴工', type: '身法', star: 2, ap: 1, text: u => `本場戰鬥你的武技每一下永久 +${v(u, 1, 2)} 傷害`, play: c => { c.me.st.sharpen = (c.me.st.sharpen || 0) + v(c.u, 1, 2); log('刀越磨越快'); } },
  zhaomao: { name: '照貓畫虎', type: '身法', star: 2, ap: 1, apU: 0, text: () => '複製手牌中隨機一張牌（僅本場戰鬥）', play: c => {
    const h = c.me.hand; if (!h.length) return log('手裡沒東西可學');
    const x = h[R(h.length)], n = inst(x.id, x.up); h.push(n); if (c.me.isPlayer) c.me.battleDeck.push(n); log(`照貓畫虎：複製了【${cname(x)}】`, x);
  } },
  yangsheng: { name: '養生茶', type: '身法', star: 1, ap: 1, text: u => `回復 ${v(u, 3, 5)} 生命，抽 1 張`, play: c => { heal(c.me, v(c.u, 3, 5)); draw(c.me, 1); } },
  jinchuang: { name: '金瘡藥', type: '吐納', star: 1, exile: true, text: u => `回復 ${v(u, 6, 9)} 生命。移除`, play: c => heal(c.me, v(c.u, 6, 9)) },
  pengci: { name: '碰瓷', type: '反制', star: 2, ap: 1, text: u => `暗置。對手打出武技時，其失去 ${v(u, 4, 6)} 生命（不吃護甲，攻擊照常），你獲得 3 銀兩`, trap: { trigger: 'attack', fire: t => { loseHp(t.foe, v(t.u, 4, 6)); if (t.me.isPlayer) { G.gold += 3; log('碰瓷成功，訛了 3 銀兩'); } return {}; } } },
  juedi: { name: '絕地求生', type: '神通', star: 2, qi: 1, req: c => c.me.hp * 2 < c.me.maxHp, text: u => `生命低於一半才能打：抽 ${v(u, 3, 4)} 張，行動力 +1，獲得 ${v(u, 6, 9)} 護甲`, play: c => { draw(c.me, v(c.u, 3, 4)); gainAp(c.me, 1); armor(c.me, v(c.u, 6, 9)); } },
  // ---- 稀有（★3） ----
  tiannv: { name: '天女散花', type: '武技', star: 3, text: u => `造成 1 穿刺傷害 ×${v(u, 8, 10)}`, play: c => c.atk(1, { hits: v(c.u, 8, 10), pierce: true }) },
  jinzhong: { name: '金鐘罩', type: '身法', star: 3, ap: 1, exile: true, text: u => `獲得 ${v(u, 20, 28)} 護甲，抽 1 張。移除`, play: c => { armor(c.me, v(c.u, 20, 28)); draw(c.me, 1); } },
  shilaiyunzhuan: { name: '時來運轉', type: '神通', star: 3, qi: 3, qiU: 2, exile: true, text: () => '抽 4 張，行動力 +2。移除', play: c => { draw(c.me, 4); gainAp(c.me, 2); } },
  // ---- 事件／商人限定 ----
  e_xiangshang: { name: '祖傳暗器', type: '武技', star: 2, text: u => `造成 3 穿刺傷害 ×${v(u, 3, 4)}（黑心商人：「祖傳的，真的」）`, play: c => c.atk(3, { hits: v(c.u, 3, 4), pierce: true }) },
  j_zhaimao: { name: '欠條', type: '雜念', req: () => false, autoDiscard: true, text: () => '無法使用，回合結束自動丟棄（黑心商人的收據，會佔你一個抽牌位，到茶館可「忘掉」）' },
  zhanlipin: { name: '破舊戰利品', type: '吐納', star: 1, exile: true, text: () => '真氣 +1，抽 1 張。移除', play: c => { gainQi(c.me, 1); draw(c.me, 1); } },
};
