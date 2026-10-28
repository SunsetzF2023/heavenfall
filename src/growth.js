/* ================= 成長與天賦 =================
   天賦（perks）：可疊層的被動，來源＝升級／寶箱／事件。效果在 battle.js / aftermath.js / combat.js 讀取 G.perks。
   growthOptions()：升級時抽 3 項的候選池（有上限的項目滿了就不會再出現）。
*/
import { inst, pick } from './utils.js';
import { G, setNotice } from './state.js';
import { CARDS, CH2_POOL, COMMON_POOL, RARE_POOL, cardPool, cname, stars } from './cards/index.js';
import { eventScreen } from './events.js';
import { pickCardScreen } from './map.js';

export const PERKS = {
  startArmor: { name: '鐵布衫', text: '每場戰鬥開始獲得 3 護甲', max: 4 },
  startQi: { name: '氣沉丹田', text: '每場戰鬥開始真氣 +1', max: 3 },
  turnArmor: { name: '護體勁', text: '每回合開始獲得 1 護甲', max: 3 },
  openDraw: { name: '未卜先知', text: '每場戰鬥第一回合多抽 1 張', max: 2 },
  firstStrike: { name: '先手必勝', text: '每回合第一張武技 +2 傷害', max: 3 },
  winHeal: { name: '休養生息', text: '每場戰鬥勝利後回復 2 生命', max: 4 },
  goldBonus: { name: '生財有道', text: '戰鬥獲得的銀兩 +25%', max: 3 },
  expBonus: { name: '好學不倦', text: '每場戰鬥勝利額外 +1 經驗', max: 2 },
};
export const perkLv = id => (G.perks && G.perks[id]) || 0;
export const canPerk = id => perkLv(id) < PERKS[id].max;
export function addPerk(id) { G.perks = G.perks || {}; G.perks[id] = perkLv(id) + 1; return PERKS[id]; }
export const randomPerk = () => { const ids = Object.keys(PERKS).filter(canPerk); return ids.length ? pick(ids, 1)[0] : null; };
export const perkSummary = () => Object.keys(PERKS).filter(k => perkLv(k)).map(k => `${PERKS[k].name}×${perkLv(k)}`).join('、');

export const gearPool = maxStar => [...COMMON_POOL, ...CH2_POOL, ...RARE_POOL].filter(id => CARDS[id].type === '兵器' && CARDS[id].star <= maxStar);
export const randomGear = maxStar => pick(gearPool(maxStar), 1)[0];

/* 三選一卡牌畫面：fromPool 為候選 id 陣列 */
export function chooseCardScreen(title, lines, ids, done, skipText) {
  const opts = ids.map(id => ({ t: `【${CARDS[id].name}】${stars(CARDS[id])}〔${CARDS[id].type}〕${CARDS[id].text(false)}`, f: () => { G.deck.push(inst(id)); done(); } }));
  if (skipText) opts.push({ t: skipText, f: done });
  eventScreen(title, lines, opts);
}

const sync = fn => done => { fn(); done(); };
export function growthOptions() {
  const gearStar = G.chapter >= 2 ? 2 : 1;
  const list = [
    { t: '生命上限 +6（並回復 6）', ok: true, f: sync(() => { G.maxHp += 6; G.hp += 6; }) },
    { t: '基礎真氣 +1', ok: G.baseQi < 4, f: sync(() => { G.baseQi += 1; }) },
    { t: '行動力上限 +1', ok: G.apMax < 3, f: sync(() => { G.apMax += 1; }) },
    { t: '每回合多抽 1 張牌（手牌上限 +1）', ok: G.handSize < 6, f: sync(() => { G.handSize += 1; }) },
    { t: '兵器槽 +1', ok: G.equipSlots < 3, f: sync(() => { G.equipSlots += 1; }) },
    { t: '獲得大量銀兩（+40）', ok: true, f: sync(() => { G.gold += 40; setNotice('錢袋沉甸甸的。'); }) },
    { t: '悟道：隨機升級 2 張牌', ok: G.deck.some(c => !c.up), f: sync(() => { const cs = pick(G.deck.filter(c => !c.up), 2); cs.forEach(c => { c.up = true; }); setNotice(`升級了 ${cs.map(cname).join('、')}`); }) },
    { t: '忘招：刪掉牌組中的一張牌（免費）', ok: G.deck.length > 8, f: done => pickCardScreen('頓悟・刪卡', '刪除一張牌（免費）', () => G.deck, 0, ci => { if (G.equipped.includes(ci.uid)) G.equipped = G.equipped.filter(x => x !== ci.uid); G.deck = G.deck.filter(c => c !== ci); setNotice(`刪除了【${cname(ci)}】`); }, done) },
    { t: '機緣：獲得一件隨機兵器', ok: true, f: sync(() => { const id = randomGear(gearStar); G.deck.push(inst(id)); setNotice(`獲得兵器【${CARDS[id].name}】`); }) },
    { t: '博學：從 3 張牌中選 1 張', ok: true, f: done => chooseCardScreen('博學', ['你翻閱各家拳譜，挑一招帶走。'], pick(cardPool().filter(id => CARDS[id].star >= 2 && CARDS[id].type !== '兵器'), 3), done) },
  ];
  for (const id of Object.keys(PERKS)) list.push({ t: `天賦【${PERKS[id].name}】${PERKS[id].text}${perkLv(id) ? `（已 ${perkLv(id)} 層）` : ''}`, ok: canPerk(id), f: sync(() => { addPerk(id); }) });
  return list.filter(o => o.ok);
}
