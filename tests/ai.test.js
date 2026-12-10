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
describe('AI 沙盒與評分邊界', () => {
  it('掠奪試算不摧毀玩家真實兵器（G.equipped/G.deck 不變）', () => {
    const { e, p } = setup(30, 30, ['lueduo', 'e_bite']);
    const weapon = inst('mudun');
    G.deck = [weapon];
    G.equipped = [weapon.uid];
    aiPick(e, p, canPlay);
    expect(G.equipped.length).toBe(1);
    expect(G.deck.length).toBe(1);
  });
  it('同歸於盡不如不動：自爆牌不得優先', () => {
    // xianxue 鮮血突襲是吸血的，這裡直接驗證致死反震情境：敵 2 血，玩家反震 99
    const { e, p } = setup(2, 30, ['e_bite', 'e_kaiguang']);
    p.st.fanzhen = 99;
    // 撕咬會被反震震死 → 應改出開光或不出
    const id = pickId(e, p);
    expect(id).not.toBe('e_bite');
  });
  it('暗置已滿 2 張時不再埋反制', () => {
    const { e, p } = setup(30, 30, ['e_pianshu']);
    e.traps = [{ card: inst('e_pianshu') }, { card: inst('e_pianshu') }];
    expect(pickId(e, p)).toBe(null);
  });
});
