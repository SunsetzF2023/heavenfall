import { describe, expect, it } from 'vitest';
import { setB, setG } from '../src/state.js';
import { CFG } from '../src/config.js';
import { inst } from '../src/utils.js';
import { canPlay, mkUnit, resolveCard, turnStartTick, burnTick } from '../src/engine/combat.js';
import { CARDS } from '../src/cards/index.js';
import { ENEMIES } from '../src/enemies.js';

describe('每張牌雙方都能打出且不丟例外', () => {
  it('all cards both sides', () => {
    for (const side of [0, 1]) for (const id of Object.keys(CARDS)) for (const up of [false, true]) {
      const g = { equipped: [], deck: [inst('mudun'), inst('caidao')], gold: 50, handSize: 3, perks: {}, chapter: 2 }; g.equipped = g.deck.map(c => c.uid); setG(g);
      const p = mkUnit({ name: '我', isPlayer: true, apMax: 3, ap: 3, qi: 9, maxHp: 30, hp: 30, battleDeck: [inst('quanjiao'), inst('gedang')] });
      p.hand = [inst('quanjiao'), inst('gedang')];
      const e = mkUnit({ name: '敵', apMax: 3, ap: 3, qi: 9, maxHp: 40, hp: 40, deck: [inst('e_bite')] });
      e.hand = [inst('e_bite'), inst('e_bite')]; e.traps.push({ card: inst('lanlv') });
      setB({ p, e, log: [], stolen: 0, seized: [], turn: 1 });
      const [me, foe] = side ? [p, e] : [e, p];
      const ci = inst(id, up);
      if (CARDS[id].type === '兵器' || !canPlay(me, foe, ci)) continue;
      try { resolveCard(me, foe, ci); turnStartTick(me); burnTick(me); } catch (err) { throw new Error(`${id} up=${up} side=${side}: ${err.message}`); }
    }
  });
  it('enemy hooks run', () => {
    for (const [k, d] of Object.entries(ENEMIES)) {
      setG({ equipped: [], deck: [], gold: 0, handSize: 3, perks: {} });
      const e = mkUnit({ name: d.name, apMax: d.ap, maxHp: d.hp, hp: d.hp, draw: d.draw }); setB({ log: [], e, p: mkUnit({ name: 'p', isPlayer: true, maxHp: 20, hp: 20 }) });
      if (d.onBattle) d.onBattle(e, null); for (let n = 1; n < 6; n++) if (d.onTurn) d.onTurn(e, null, n);
      for (const id of d.deck) expect(CARDS[id], k + id).toBeDefined();
    }
  });
});
