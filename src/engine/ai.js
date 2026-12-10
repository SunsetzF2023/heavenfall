/* ================= 敵人智能出牌 =================
   不做寫死的規則，而是「試算」：把每張可出的牌在克隆出來的沙盒局勢裡
   真實結算一遍（resolveCard 全套邏輯，含玩家的暗置反制、護衛、反震），
   量測雙方狀態差異打分。因此任何新卡——包括玩家自創卡——不需要標註，
   AI 自然知道它是奶、是甲、是斬殺還是干擾。

   評分構成：
     傷害/斬殺  最重；穿刺與多段由模擬自然體現
     治療      只算實際回上的血（滿血用治療牌自然得 0 分）
     護甲      適中，溢出的部分不算（護甲上限自然體現）
     真氣      小分（投資未來）
     減益      牽制/少抽/昏睡/血光/中毒燒傷，按對方 st 差異給分
     塞牌      對手牌庫變髒，每張 +5
     增益鋪墊  nextAtk/nextDouble/蓄氣等：手上有攻擊牌可接力才給分，否則倒扣
     反制      類型基礎分，暗置已多則遞減
*/
import { CARDS } from '../cards/index.js';
import { resolveCard, simuEnter, simuExit } from './combat.js';
import { B, G } from '../state.js';
import { fxMute } from '../ui/fx.js';

const SETUP_KEYS = ['nextAtk', 'nextDouble', 'nextHen', 'charge', 'echo', 'shanhun', 'sharpen'];
const DEBUFF_KEYS = ['apDown', 'drawDown', 'stunned', 'doom', 'burn', 'poison', 'delayed', 'drawDiscard'];

function cloneUnit(u) {
  return {
    ...u,
    st: JSON.parse(JSON.stringify(u.st || {})),
    hand: u.hand.map(c => ({ ...c })),
    pile: u.pile.map(c => ({ ...c })),
    removed: u.removed.map(c => ({ ...c })),
    traps: u.traps.map(t => ({ card: { ...t.card } })),
    battleDeck: u.battleDeck ? u.battleDeck.map(c => ({ ...c })) : undefined,
    deck: u.deck ? u.deck.map(c => ({ ...c })) : undefined,
  };
}

/* 在沙盒裡結算一張牌，回傳局勢差異 */
function simulate(ci, e, p) {
  const d = CARDS[ci.id];
  if (!d.play) return null;
  const e2 = cloneUnit(e), p2 = cloneUnit(p);
  p2.traps = [];   // 暗置反制對敵人是隱藏資訊：試算時看不到，否則會全知躲反制、永遠不攻擊
  const ci2 = { ...ci };
  // G 深快照：卡牌可能直接改寫 G（掠奪 pop G.equipped、重賦 G.deck、燒牌改 x.up…）
  const gSnap = structuredClone(G);
  const stolen = B.stolen, logLen = B.log.length, seized = B.seized ? B.seized.slice() : null, bonusGold = B.bonusGold;
  fxMute(true); simuEnter();
  try {
    resolveCard(e2, p2, ci2);
  } catch (err) {
    return null;   // 試算炸掉的牌不隨便出
  } finally {
    simuExit(); fxMute(false);
    for (const k of Object.keys(G)) delete G[k];
    Object.assign(G, gSnap);
    B.stolen = stolen; B.bonusGold = bonusGold;
    if (seized) { B.seized.length = 0; B.seized.push(...seized); }
    B.log.length = logLen;
  }
  return { e2, p2 };
}

const stDelta = (before, after, keys) => keys.reduce((n, k) => {
  const b = before[k] || 0, a = after[k] || 0;
  const bv = typeof b === 'object' ? 1 : b, av = typeof a === 'object' ? 1 : a;
  return n + Math.max(0, av - bv);
}, 0);

export function aiScore(ci, e, p, hand) {
  const d = CARDS[ci.id];
  const sim = simulate(ci, e, p);
  if (!sim) return d.type === '反制' ? (e.traps.length >= 2 ? -8 : 4) : -100;
  const { e2, p2 } = sim;
  let s = 0;

  // 傷害與斬殺
  const dmg = Math.max(0, p.hp - p2.hp);
  const armorDown = Math.max(0, p.armor - p2.armor);
  s += dmg * 3 + armorDown * 1.2;
  if (p2.hp <= 0 && e2.hp > 0) s += 500;
  if (e2.hp <= 0) s -= 800;   // 同歸於盡是玩家贏（checkEnd 先判敵死），自爆棋絕不能下

  // 治療（滿血自然 0 分）與自損
  const healed = Math.max(0, e2.hp - e.hp);
  s += healed * (1 + 4 * (1 - e.hp / e.maxHp));   // 血越少奶越值錢
  s -= Math.max(0, e.hp - e2.hp) * 2.5;

  // 護甲（上限外的不算）
  s += Math.max(0, e2.armor - e.armor) * 1.1;

  // 真氣投資：牌庫還有神通才值錢
  const qiGain = Math.max(0, e2.qi - e.qi);
  if (qiGain) {
    const spellsLeft = e.deck.some(x => (CARDS[x.id].qi || 0) > 0) || hand.some(x => x !== ci && (CARDS[x.id].qi || 0) > 0);
    s += qiGain * (spellsLeft ? 1.6 : 0.4);
  }

  // 對玩家的減益
  s += stDelta(p.st, p2.st, DEBUFF_KEYS) * 7;

  // 塞髒牌/拆手牌
  if (p2.battleDeck && p.battleDeck) s += Math.max(0, p2.battleDeck.length - p.battleDeck.length) * 5;
  else if (p2.deck && p.deck) s += Math.max(0, p2.deck.length - p.deck.length) * 5;
  s += Math.max(0, p.hand.length - p2.hand.length) * 6;

  // 增益鋪墊：有攻擊牌接力才有意義
  const setup = stDelta(e.st, e2.st, SETUP_KEYS);
  if (setup) {
    const hasAtk = hand.some(x => x !== ci && CARDS[x.id].type === '武技');
    s += setup * (hasAtk ? 12 : -6);
  }

  // 類型基礎分
  if (d.type === '武技') s += 3;
  if (d.type === '反制') s += e.traps.length >= 2 ? -8 : 5;
  if (d.type === '吐納') s += 1.5;
  if (d.type === '雜念') s -= 4;   // 雜念卡手，能不出就不出

  // 隨機微擾，避免同分永遠同一張
  s += Math.random() * 1.5;
  return s;
}

/* 從可出的牌裡挑一張；都沒價值就回 null（寧可不出） */
export function aiPick(e, p, canPlayFn) {
  const playable = e.hand.filter(x => canPlayFn(e, p, x));
  if (!playable.length) return null;
  let best = null, bestScore = -Infinity;
  for (const ci of playable) {
    const sc = aiScore(ci, e, p, e.hand);
    if (sc > bestScore) { bestScore = sc; best = ci; }
  }
  return bestScore > 0.5 ? best : null;
}
