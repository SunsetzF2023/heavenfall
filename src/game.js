/* ================= 開局 ================= */
import { inst, shuffle } from './utils.js';
import { CFG } from './config.js';
import { G, setG } from './state.js';
import { withSticky } from './map.js';
import { newWorld } from './world.js';
import { BACKGROUNDS, deriveStats } from './backgrounds.js';

export function newGame(name, gender, bgId) {
  setG({ name, gender, maxHp: CFG.startHp, hp: CFG.startHp, apMax: CFG.startAp, baseQi: CFG.startQi, handSize: CFG.handSize,
    level: 1, exp: 0, gold: CFG.startGold, equipSlots: 0, equipped: [], school: null,
    chapter: 1, perks: {}, dao: 0, wu: 0, daoRw: false, wuRw: false, skillCd: {}, pendingTuohen: false, pendingTiegu: false,
    delCount: 0, smithCount: 0, pagesDone: 0, pageDeck: [], pageShown: [], flags: {}, bet: 0, clues: [],
    world: newWorld(),
    deck: ['quanjiao', 'quanjiao', 'quanjiao', 'quanjiao', 'gedang', 'gedang', 'tuna', 'tuna', 'qijin', 'manjin'].map(id => inst(id)) });
  if (bgId && BACKGROUNDS[bgId]) {
    const bg = BACKGROUNDS[bgId];
    G.bg = bgId;
    G.attrs = { ...bg.attrs };
    const d = deriveStats(G.attrs);
    G.maxHp += d.hpBonus; G.hp += d.hpBonus;
    G.apMax += d.apBonus;
    G.baseQi += d.qiBonus;
    G.discount = d.discount;
    G.canSteal = d.stealUnlocked;
    G.luck = d.luckBonus;
    // 背景專屬被動接入既有 perk 通道
    const pid = bg.passive.id;
    if (pid === 'jibengong') { G.baseQi += 1; G.perks.startArmor = (G.perks.startArmor || 0) + 1; }  // 起手 3 護甲（perk 單位 ×3）
    if (pid === 'renmai') { G.gold += 30; G.discount = Math.min(G.discount, 0.9); }
    if (pid === 'mountain') { G.maxHp += 8; G.hp += 8; }
    if (pid === 'wuxin') { G.baseQi += 1; G.expMult = 1.15; }
    if (pid === 'medic_hand') { G.healMult = 1.4; }
    if (pid === 'survive') { G.surviveBonus = true; }
    if (pid === 'longqi') { G.discount = Math.min(G.discount, 0.85); }
    if (pid === 'sticky_fingers') { G.canSteal = true; }
  } else {
    G.attrs = { ti: 3, shen: 3, xin: 3, kou: 3, ji: 3, fu: 3 };
    G.discount = 1; G.canSteal = false; G.luck = 3;
  }
  G.stage = 'village';
  G.pageDeck = withSticky(shuffle(['dazui', 'liubanxian', 'huangmao', 'xiaokun', 'cunzhang', 'wangshen', 'wangda', 'wangmama', 'lisao', 'dog', 'peddler', 'teahouse', 'bundle', 'medicine']), 'gate', 4);
  G.pageShown = ['wangsan', 'zhang', G.pageDeck.pop()];
}
