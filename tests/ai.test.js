/* AI 智能出牌行為測試 */
import { describe, expect, it } from 'vitest';
import { B, G, setB, setG } from '../src/state.js';
import { canPlay, mkUnit } from '../src/engine/combat.js';
import { aiPick } from '../src/engine/ai.js';
import { inst } from '../src/utils.js';

function setup(eHp, pHp, hand, eExtra = {}) {
  setG({ gold: 50, deck: [], equipped: [], skillCd: {}, perks: {} });
  const e = mkUnit({ name: '敵', maxHp: 30, hp: eHp, ap: 3, apMax: 3, qi: 3 });
  const p = mkUnit({ name: '你', maxHp: 30, hp: pHp, isPlayer: true });
  Object.assign(e, eExtra);
  e.hand = hand.map(id => inst(id));
  e.deck = [];
  setB({ p, e, def: {}, log: [], turn: 1, eturn: 1, stolen: 0, seized: [], phase: 'enemy' });
  return { e, p };
}
const pickId = (e, p) => { const c = aiPick(e, p, canPlay); return c ? c.id : null; };

describe('敵人 AI', () => {
  it('滿血不用治療牌', () => {
    const { e, p } = setup(30, 30, ['e_xiandan', 'e_bite']);
    expect(pickId(e, p)).toBe('e_bite');
  });
  it('殘血會治療', () => {
    const { e, p } = setup(8, 30, ['e_xiandan', 'e_bite']);
    expect(pickId(e, p)).toBe('e_xiandan');
  });
  it('手上有攻擊牌時先放增益', () => {
    const { e, p } = setup(30, 30, ['e_yaohe', 'e_dadao']);
    expect(pickId(e, p)).toBe('e_yaohe');
  });
  it('沒有攻擊牌不空放增益', () => {
    const { e, p } = setup(30, 30, ['e_yaohe', 'e_kaiguang']);
    expect(pickId(e, p)).toBe('e_kaiguang');
  });
  it('能斬殺時必出斬殺牌', () => {
    const { e, p } = setup(30, 5, ['e_kaiguang', 'e_zhongquan']);
    expect(pickId(e, p)).toBe('e_zhongquan');
  });
  it('反制牌會出但會節制', () => {
    const { e, p } = setup(30, 30, ['e_pianshu']);
    expect(pickId(e, p)).toBe('e_pianshu');
  });
  it('試算不泄漏：gold/log/stolen/seized 不變', () => {
    const { e, p } = setup(30, 30, ['e_popi', 'e_mushou']);
    const g0 = G.gold;
    aiPick(e, p, canPlay);
    expect(G.gold).toBe(g0);
    expect(B.log.length).toBe(0);
    expect(B.stolen).toBe(0);
    expect(B.seized.length).toBe(0);
  });
});