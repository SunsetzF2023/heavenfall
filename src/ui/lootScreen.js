/* ================= 戰利品盲盒 =================
   擊敗敵人後：敵人牌組的牌背飛進盒子 → 點擊開箱 →
   盒子搖晃發光爆炸 → 一張牌旋轉放大揭示真身（類皇室戰爭寶箱）。
   獎勵：從敵人牌組中隨機翻出最多 3 張不同的牌，三選一（也可以都不要）。
*/
import { inst, pick, R } from '../utils.js';
import { B, G, render, setS } from '../state.js';
import { CARDS, cname, costStr } from '../cards/index.js';
import { btn, h, show } from './dom.js';
import { afterBattle } from '../engine/aftermath.js';

export function lootScreen() {
  const seen = new Set();
  const drops = pick(B.e.deck, B.e.deck.length).filter(c => !seen.has(c.id) && seen.add(c.id)).slice(0, 3);
  const st = { phase: 'fly' };   // fly → ready → shake → boom → reveal
  const flies = B.e.deck.map(() => ({ sx: R(400) - 200, sy: R(240) - 120, delay: R(400) }));

  const finish = card => {
    if (card) G.deck.push(inst(card.id, card.up));
    afterBattle();
  };
  const open = () => {
    if (st.phase !== 'ready') return;
    st.phase = 'shake'; render();
    setTimeout(() => {
      if (st.phase !== 'shake') return;
      st.phase = 'boom'; render();
      setTimeout(() => { st.phase = 'reveal'; render(); }, 450);
    }, 900);
  };

  setS(() => {
    const boxCls = { ready: 'lootbox ready', shake: 'lootbox shake', boom: 'lootbox boom' }[st.phase] || 'lootbox';
    const stage = h('div', { cls: 'lootstage' },
      st.phase === 'fly' ? flies.map(f => h('div', { cls: 'lootfly', style: `--sx:${f.sx}px;--sy:${f.sy}px;animation-delay:${f.delay}ms` })) : null,
      st.phase !== 'reveal' ? h('div', { cls: boxCls, onclick: st.phase === 'ready' ? open : null }, '盲盒') : null);
    const row = h('div', { cls: 'lootrow' }, drops.map((ci, i) => h('button', { cls: `lootcard t-${CARDS[ci.id].type}`, style: `--d:${i * 0.18}s`, onclick: () => finish(ci) },
      h('div', { cls: 'who' }, '開出'), h('div', { cls: 'n' }, cname(ci)),
      h('div', { cls: 't' }, `〔${CARDS[ci.id].type}${costStr(ci)}〕`), h('div', null, CARDS[ci.id].text(ci.up)))));

    if (st.phase === 'fly' || st.phase === 'ready') {
      show(h('h2', null, '戰利品'),
        h('div', { cls: 'dim' }, `${B.def.name} 的牌散了一地，自己收進了一只箱子。`),
        stage,
        h('div', { cls: 'box' }, st.phase === 'ready'
          ? [btn('開箱', open), btn('不要了', () => finish(null))]
          : h('div', { cls: 'dim' }, '……')));
    } else if (st.phase === 'shake' || st.phase === 'boom') {
      show(h('h2', null, '戰利品'), stage);
    } else {
      show(h('h2', null, '開到'), h('div', { cls: 'dim' }, drops.length ? '點選一張收進牌組，或都不要。' : '箱子是空的。'), row,
        h('div', { cls: 'box' }, btn('都不要', () => finish(null))));
    }
  });
  render();
  setTimeout(() => { if (st.phase === 'fly') { st.phase = 'ready'; render(); } }, 1100);
}
