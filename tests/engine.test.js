/* 引擎規則單元測試：combat.js 無 DOM 依賴，直接對 unit 物件操作 */
import { beforeEach, describe, expect, it } from 'vitest';
import { B as B_, setB, setG } from '../src/state.js';
import { ENEMIES } from '../src/enemies.js';
import { SCHOOLS } from '../src/schools.js';
import { CFG } from '../src/config.js';
import { inst } from '../src/utils.js';
import {
  addHen, armor, attack, canPlay, draw, equipHook, mkUnit, resolveCard, sweepHand,
  turnStartTick, zhan,
} from '../src/engine/combat.js';

const me = () => mkUnit({ name: '我', isPlayer: true, apMax: 3, ap: 3, qi: 9, maxHp: 20, hp: 20, battleDeck: [] });
const foe = () => mkUnit({ name: '對手', apMax: 2, ap: 1, qi: 0, maxHp: 30, hp: 30, deck: [] });

beforeEach(() => {
  setG({ equipped: [], deck: [], gold: 0, handSize: CFG.handSize });
  setB({ log: [] });
});

describe('canPlay', () => {
  it('反制牌可以打出（過去被 !d.play 擋死）', () => {
    expect(canPlay(me(), foe(), inst('lanlv'))).toBe(true);
  });
  it('兵器與雜念不可打出', () => {
    expect(canPlay(me(), foe(), inst('caidao'))).toBe(false);
    expect(canPlay(me(), foe(), inst('j_touyun'))).toBe(false);
  });
});

describe('痕', () => {
  it('痕滿後再刻會爆痕：痕歸零並受上限等值穿刺傷', () => {
    const e = foe(); e.hen = e.henCap; e.armor = 9;
    addHen(e, 1, me());
    expect(e.hen).toBe(0);
    expect(e.hp).toBe(30 - e.henCap);   // 穿刺，護甲不擋
    expect(e.armor).toBe(9);
  });
  it('斬清痕／半清', () => {
    const p = me(), e = foe(); e.hen = 4;
    expect(zhan({ me: p, foe: e }, true)).toBe(4);
    expect(e.hen).toBe(2);
  });
  it('無痕時斬不清痕', () => {
    const p = me(), e = foe(); e.hen = 4; p.st.wuhen = 1;
    zhan({ me: p, foe: e });
    expect(e.hen).toBe(4);
  });
  it('移痕反制：刻痕轉刻到出手者身上', () => {
    const p = me(), e = foe();
    e.traps.push({ card: inst('lh_yihen') });
    addHen(e, 2, p);
    expect(p.hen).toBe(2);
    expect(e.hen).toBe(0);
    expect(e.traps.length).toBe(0);
  });
});

describe('攻擊結算', () => {
  it('dmgScale 只加在每次攻擊的第一下（多段不吃多倍）', () => {
    const p = me(), e = foe(); p.st.dmgScale = 2;
    const total = attack(p, e, 2, { hits: 3 });
    expect(total).toBe((2 + 2) + 2 + 2);   // 8，不是 (2+2)*3=12
  });
  it('護甲有上限', () => {
    const p = me();
    armor(p, 40);
    expect(p.armor).toBe(CFG.armorCap);
  });
});

describe('反制', () => {
  it('打出反制牌會暗置進 traps', () => {
    const p = me(), e = foe();
    resolveCard(p, e, inst('lanlv'));
    expect(p.traps.length).toBe(1);
  });
  it('對手打武技時觸發 negate，攻擊無效且消耗反制', () => {
    const p = me(), e = foe();
    p.traps.push({ card: inst('lanlv') });
    resolveCard(e, p, inst('e_bite'));   // 敵方打 4 傷害武技
    expect(p.hp).toBe(20);
    expect(p.traps.length).toBe(0);
  });
});

describe('抽牌與雜念', () => {
  it('drawDiscard：抽到牌時隨機丟 1 張進 removed（雙方一致）', () => {
    const e = foe();
    e.pile = [inst('e_bite'), inst('e_pounce')];
    e.st.drawDiscard = 1;
    draw(e, 1);
    expect(e.hand.length).toBe(0);
    expect(e.removed.length).toBe(1);
  });
  it('sweepHand 把手牌中的雜念掃進 removed', () => {
    const e = foe();
    e.hand = [inst('j_touyun'), inst('e_bite')];
    sweepHand(e);
    expect(e.hand.length).toBe(1);
    expect(e.removed.length).toBe(1);
  });
});

describe('卡牌效果', () => {
  it('匠人怒錘：打散當前與下回合行動力', () => {
    const p = me(), e = foe(); e.ap = 1; e.apMax = 2;
    resolveCard(p, e, inst('nuichui'));
    expect(e.ap).toBe(0);
    expect(e.st.apDown).toBe(2);
    expect(e.hp).toBeLessThan(30);   // 基礎 + 打散加成
  });
});

describe('咒術機制', () => {
  it('天音咒：吟唱 2 回合後穿刺爆發', () => {
    const e = foe(); e.armor = 9;
    e.st.delayed = { t: 2, d: 12 };
    turnStartTick(e);
    expect(e.hp).toBe(30);
    expect(e.st.delayed.t).toBe(1);
    turnStartTick(e);
    expect(e.hp).toBe(18);           // 穿刺，護甲不擋
    expect(e.st.delayed).toBe(0);
  });
  it('小周天：每回合開始真氣 +1 共 N 回合', () => {
    const e = foe(); e.st.qiRegen = [1, 2];
    turnStartTick(e);
    expect(e.qi).toBe(1);
    expect(e.st.qiRegen).toEqual([1, 1]);
    turnStartTick(e);
    expect(e.qi).toBe(2);
    expect(e.st.qiRegen).toBe(0);
  });
  it('迴響：神通打出後回到手牌（只作用一次，自身不回彈）', () => {
    const p = me(), e = foe();
    p.st.echo = 1;
    const ci = inst('qijin');
    resolveCard(p, e, ci);
    expect(p.hand[p.hand.length - 1]).toBe(ci);
    expect(p.st.echo).toBe(0);
    // 迴響咒自己不該把自己彈回來
    const p2 = me(), e2 = foe();
    resolveCard(p2, e2, inst('huixiang'));
    expect(p2.st.echo).toBe(1);
    expect(p2.hand.length).toBe(0);
  });
  it('五雷轟頂：真氣 ≥3 才能打，傾瀉全部真氣', () => {
    const p = me(), e = foe();
    p.qi = 2;
    expect(canPlay(p, e, inst('wuji'))).toBe(false);
    p.qi = 5;
    expect(canPlay(p, e, inst('wuji'))).toBe(true);
    resolveCard(p, e, inst('wuji'));
    expect(p.qi).toBe(0);
    expect(e.hp).toBe(30 - 5 * 2);   // 未升級每點 2 傷
  });
});

describe('護衛／橡膠／昏睡（第二章機制）', () => {
  it('護衛各擋一次非穿刺攻擊；穿刺無視護衛', () => {
    const p = me(), e = foe(); e.st.crew = 2;
    attack(p, e, 3, { hits: 3 });
    expect(e.st.crew).toBe(0);
    expect(e.hp).toBe(30 - 3);
    e.st.crew = 2;
    attack(p, e, 3, { pierce: true });
    expect(e.st.crew).toBe(2);
    expect(e.hp).toBe(30 - 6);
  });
  it('護衛替持有者的攻擊增傷（只加第一下）', () => {
    const p = me(), e = foe(); p.st.crew = 2; p.st.crewAtk = 2;
    expect(attack(p, e, 1, { hits: 2 })).toBe((1 + 4) + 1);
  });
  it('橡膠：非穿刺每一下 -X，穿刺不受影響', () => {
    const p = me(), e = foe(); e.st.rubber = 2;
    expect(attack(p, e, 3, { hits: 3 })).toBe(1 * 3);
    expect(attack(p, e, 1, { hits: 4, pierce: true })).toBe(4);
  });
  it('昏睡時什麼牌都打不出', () => {
    const p = me(); p.st.stunned = 1;
    expect(canPlay(p, foe(), inst('quanjiao'))).toBe(false);
  });
  it('震懾可疊多層，逐張扣除', () => {
    const p = me(), e = foe(); e.st.silenced = 2;
    resolveCard(e, p, inst('e_bite'));
    resolveCard(e, p, inst('e_bite'));
    resolveCard(e, p, inst('e_bite'));
    expect(p.hp).toBe(16);
    expect(e.st.silenced).toBe(0);
  });
  it('麻醉針：造成穿刺並令對手昏睡', () => {
    const p = me(), e = foe();
    resolveCard(p, e, inst('e_mazuizhen'));
    expect(e.st.stunned).toBe(1);
  });
  it('真相只有一個：揭穿暗置並造成穿刺傷', () => {
    const p = me(), e = foe(); e.traps.push({ card: inst('lanlv') }, { card: inst('lanlv') });
    resolveCard(p, e, inst('e_zhenxiang'));
    expect(e.traps.length).toBe(0);
    expect(e.hp).toBe(30 - 6);
  });
  it('影分身之術：複製手牌中一張牌', () => {
    const e = foe(); e.hand = [inst('e_kunai')];
    resolveCard(e, me(), inst('e_yingfenshen'));
    expect(e.hand.length).toBe(2);
  });
  it('碰瓷：攻擊者失去生命，攻擊照常結算', () => {
    const p = me(), e = foe(); e.traps.push({ card: inst('pengci') });
    resolveCard(p, e, inst('quanjiao'));
    expect(p.hp).toBe(20 - 4);
    expect(e.hp).toBe(30 - 2);
  });
});

describe('補完的兵器', () => {
  const equip = (id, up) => { const ci = inst(id, up); G_.deck.push(ci); G_.equipped.push(ci.uid); return ci; };
  let G_;
  beforeEach(() => { G_ = { equipped: [], deck: [], gold: 0, handSize: CFG.handSize }; setG(G_); });
  it('連枷：回合結束對手牌組每 4 張造成 1 穿刺', () => {
    const p = me(), e = foe(); e.deck = Array.from({ length: 9 }, () => inst('e_bite'));
    setB({ log: [], p, e }); equip('lianjia');
    equipHook('turnEnd');
    expect(e.hp).toBe(30 - 2);
  });
  it('彈弓：每次身法對手受傷', () => {
    const p = me(), e = foe(); setB({ log: [], p, e }); equip('tanggong');
    resolveCard(p, e, inst('gedang'));
    expect(e.hp).toBe(29);
  });
  it('防禦火炮：獲得護甲時對手受傷', () => {
    const p = me(), e = foe(); setB({ log: [], p, e }); equip('fangyupao');
    armor(p, 5);
    expect(e.hp).toBe(28);
  });
  it('桃木劍：累計傷害回血', () => {
    const p = me(), e = foe(); p.hp = 10; setB({ log: [], p, e }); equip('taomujian');
    attack(p, e, 9);
    expect(p.hp).toBe(12);
  });
  it('奇怪的斗篷：對手回合前 N 張牌無效', () => {
    const p = me(), e = foe(); setB({ log: [], p, e }); equip('qiguaidoupeng');
    equipHook('foeTurnStart');
    expect(e.st.silenced).toBe(1);
  });
  it('馬蹄鐵：每件兵器 1 護甲', () => {
    const p = me(), e = foe(); setB({ log: [], p, e }); equip('mati'); equip('mudun');
    equipHook('turnStart');
    expect(p.armor).toBe(2 + 2);
  });
  it('工匠背包：身法牌入手且消耗變 0', () => {
    const p = me(), e = foe(); const zm = inst('zhamabu'); p.battleDeck = [zm]; setB({ log: [], p, e }); equip('gongjiangbao');
    equipHook('turnStart');
    expect(p.hand).toContain(zm);
    expect(zm.free).toBe(true);
    p.ap = 0;
    expect(canPlay(p, e, zm)).toBe(true);
  });
  it('沒收：被沒收的兵器不再生效', () => {
    const p = me(), e = foe(); setB({ log: [], p, e, seized: [] }); const ci = equip('tanggong');
    B_.seized = [ci.uid];
    resolveCard(p, e, inst('gedang'));
    expect(e.hp).toBe(30);
  });
});

describe('流派解鎖條件', () => {
  it('留痕：3 張多段牌；負山：4 張護甲牌 + 2 件兵器', () => {
    const G2 = { deck: [] }; setG(G2);
    expect(SCHOOLS.liuhen.unlock.check()).toBe(false);
    ['lianhuan', 'wangbaquan', 'meihuazhen'].forEach(id => G2.deck.push(inst(id)));
    expect(SCHOOLS.liuhen.unlock.check()).toBe(true);
    ['gedang', 'gedang', 'zhuangsi', 'zhamabu', 'mudun'].forEach(id => G2.deck.push(inst(id)));
    expect(SCHOOLS.fushan.unlock.check()).toBe(false);
    G2.deck.push(inst('biandan'));
    expect(SCHOOLS.fushan.unlock.check()).toBe(true);
  });
});

describe('敵人機制鉤子', () => {
  it('奧特慢：第 4 回合起能量耗盡並自損', () => {
    const e = foe(); e.apMax = 2; e.draw = 2; e.st.dmgScale = 3;
    ENEMIES.aoteman.onTurn(e, me(), 4);
    expect(e.apMax).toBe(1);
    expect(e.st.dmgScale).toBe(0);
    expect(e.hp).toBe(26);
  });
  it('進擊的巨蛋：蛋殼期每回合 12 護甲，半血孵化', () => {
    const e = foe(); e.maxHp = 30; e.hp = 30; e.apMax = 1; e.draw = 2;
    ENEMIES.baidan.onTurn(e, me(), 1);
    expect(e.armor).toBe(12);
    e.hp = 14;
    ENEMIES.baidan.onTurn(e, me(), 2);
    expect(e.st.hatched).toBe(1);
    expect(e.apMax).toBe(2);
  });
});
