/* ================= 戰後 =================
   勝利結算、升級、戰敗、道心/武魄累積。
*/
import { inst, pick, R } from '../utils.js';
import { CFG } from '../config.js';
import { addNotice, B, G, render, setNotice, setS } from '../state.js';
import { CARDS, cardPool, cname } from '../cards/index.js';
import { SKILLS } from '../schools.js';
import { btn, h, para, show } from '../ui/dom.js';
import { EVENTS } from '../events.js';
import { EVENTS2 } from '../events2.js';
import { lootScreen } from '../ui/lootScreen.js';
import { hanyaSpared, titleScreen } from '../story.js';
import { growthOptions } from '../growth.js';

export function winBattle() {
  B.phase = 'over';
  const d = B.def;
  G.hp = Math.max(1, B.p.hp);
  const pk = G.perks || {};
  let gold = Math.round((d.gold[0] + R(d.gold[1] - d.gold[0] + 1)) * (1 + 0.25 * (pk.goldBonus || 0))) + (B.bonusGold || 0);
  // 經驗倍率用小數累積器，避免小額經驗四捨五入後歸零
  const rawExp = (d.exp + (pk.expBonus || 0)) * (G.expMult || 1);
  G.expFrac = (G.expFrac || 0) + rawExp;
  const exp = Math.floor(G.expFrac);
  G.expFrac -= exp;
  const heal = Math.round(2 * (pk.winHeal || 0) * (G.healMult || 1));
  if (heal) G.hp = Math.min(G.maxHp, G.hp + heal);
  if (G.canSteal) gold = Math.round(gold * 1.15);  // 妙手空空：順手牽羊，戰利品 +15%
  G.gold += gold + B.stolen; G.exp += exp;
  for (const k in G.skillCd) if (G.skillCd[k] > 0) G.skillCd[k]--;
  G.flags['beat_' + B.key] = true;
  setS(() => show(h('h2', null, `擊敗了 ${d.name}！`), h('div', { cls: 'box log' }, B.log.slice(-8).map(l => l.s).join('\n')),
    para(`獲得經驗 ${exp}、銀兩 ${gold}${heal ? `、休養回復 ${heal} 生命` : ''}${B.stolen ? `，並拿回被摸走的 ${B.stolen} 銀兩` : ''}。`), btn('繼續', lootScreen)));
  render();
}
export function afterBattle() {
  if (G.level < CFG.expTable.length && G.exp >= CFG.expTable[G.level]) return levelUp();
  if (B.def.after && !B.afterDone) { B.afterDone = true; return (EVENTS[B.def.after] || EVENTS2[B.def.after])(); }
  B.onWin();
}
function levelUp() {
  G.level++; G.maxHp += 3; G.hp = G.maxHp;
  if (G.level === 3) G.handSize = 4;
  const opts = pick(growthOptions(), 3);
  const newSk = (G.school ? SKILLS[G.school] : []).find(s => s.lv === G.level);
  setS(() => show(h('h2', null, `升級！Lv${G.level}`),
    para(`生命上限 +3，生命回滿。${G.level === 3 ? '手牌上限 +1（4 張）。' : ''}${newSk ? `習得技能【${newSk.name}】。` : ''}`),
    para('選擇一項獎勵：'), opts.map(o => btn(o.t, () => o.f(afterBattle)))));
  render();
}
export function gameOver() {
  if (B.key === 'hanya' && !G.flags.hanya_spared) return hanyaSpared();
  setS(() => show(h('h2', null, '你倒下了'), h('div', { cls: 'box log' }, B.log.slice(-10).map(l => l.s).join('\n')),
    para(`${G.name} 在第${G.chapter >= 2 ? '二' : '一'}章走了 ${G.pagesDone} 頁。父親的遺願……還沒完成。`), btn('重新開始', titleScreen)));
  render();
}
export function addDao(n) { G.dao += n; if (G.dao >= 4 && !G.daoRw) { G.daoRw = true; G.gold += 15; addNotice('　道心達 4：鄉親們湊了 15 銀兩給你當盤纏。'); } }
export function addWu(n) { G.wu += n; if (G.wu >= 4 && !G.wuRw) { G.wuRw = true; G.maxHp += 4; G.hp += 4; addNotice('　武魄達 4：一身煞氣，生命上限 +4。'); } }
