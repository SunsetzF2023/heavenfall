/* ================= 戰後獎勵：三選一 =================
   擊敗敵人後，從敵人牌組中翻出最多 3 張不同的牌，點選一張收進牌組（也可以都不要）。
*/
import { sfx } from './sfx.js';
import { inst, pick } from '../utils.js';
import { B, G, render, setS } from '../state.js';
import { btn, cardBox, h, show } from './dom.js';
import { afterBattle } from '../engine/aftermath.js';

export function lootScreen() {
  const seen = new Set();
  const drops = pick(B.e.deck, B.e.deck.length).filter(c => !seen.has(c.id) && seen.add(c.id)).slice(0, 3);

  sfx('magic', 0.3, 1.2);
  const finish = card => {
    if (card) G.deck.push(inst(card.id, card.up));
    afterBattle();
  };

  setS(() => show(
    h('h2', null, '戰利品'),
    h('div', { cls: 'dim' }, drops.length ? `${B.def.name} 的牌散了一地。點選一張收進牌組，或都不要。` : '什麼都沒留下。'),
    h('div', { cls: 'lootrow' }, drops.map((ci, i) => {
      const box = cardBox(ci, () => finish(ci), false);
      box.classList.add('lootcard');
      box.style.setProperty('--d', `${i * 0.12}s`);
      return box;
    })),
    h('div', { cls: 'box' }, btn('都不要', () => finish(null)))));
  render();
}
