/* ================= 戰鬥畫面 ================= */
import { B, G } from '../state.js';
import { CARDS, cname } from '../cards/index.js';
import { SKILLS, SCHOOLS } from '../schools.js';
import { canPlay, equippedList } from '../engine/combat.js';
import { discard, endTurn, playerPlay, useBattleSkill } from '../engine/battle.js';
import { bindTip, btn, cardBox, h, show } from './dom.js';
import { charSprite, CHAR_ART } from './character.js';
import { setScene } from './music.js';

/* 卡名 → id 索引（同名卡會記多個 id；日誌中有打出紀錄時優先用實際卡） */
const NAME2IDS = {};
for (const id in CARDS) (NAME2IDS[CARDS[id].name] = NAME2IDS[CARDS[id].name] || []).push(id);

function tipSpan(label, id, up) {
  const el = h('span', { cls: 'cref' }, label);
  bindTip(el, id, up);
  return el;
}
/* 日誌一行：【卡牌名】變成可懸浮查看的引用 */
function logLine(l) {
  const refs = (l && l.r) || [];
  return h('div', null, String(l ? l.s : l).split(/(【[^】]+】)/g).map(part => {
    const m = /^【(.+)】$/.exec(part);
    if (!m) return part;
    const inner = m[1], up = inner.endsWith('+'), nm = up ? inner.slice(0, -1) : inner;
    const ref = refs.find(r => r.name === inner);
    const id = ref ? ref.id : (NAME2IDS[nm] || [])[0];
    return id ? tipSpan(part, id, ref ? ref.up : up) : part;
  }));
}

export function renderBattle() {
  setScene(B.def && B.def.boss ? 'boss' : 'battle');
  const { p, e } = B;
  const stTxt = u => {
    const s = [];
    if (u.st.nextAtk) s.push(`下次攻擊+${u.st.nextAtk}`);
    if (u.st.nextDouble) s.push('下次攻擊翻倍');
    if (u.st.nextHen) s.push(`下張武技多刻${u.st.nextHen}痕`);
    if (u.st.fanzhen) s.push(`反震${u.st.fanzhen}`);
    if (u.st.huishan) s.push('回山');
    if (u.st.wuhen) s.push('無痕');
    if (u.st.ninghen) s.push('凝痕');
    if (u.st.shanhun) s.push(`山魂×${u.st.shanhun}`);
    if (u.st.henlie) s.push(`痕裂×${u.st.henlie}`);
    if (u.st.apDown) s.push(`下回合行動力-${u.st.apDown}`);
    if (u.st.drawDown) s.push(`下回合少抽${u.st.drawDown}張`);
    if (u.st.drawDiscard) s.push('抽牌時會丟牌');
    if (u.st.poison) s.push(`中毒${u.st.poison}`);
    if (u.st.burn) s.push(`燒傷${u.st.burn}`);
    if (u.st.doom) s.push(`血光之災${u.st.doom}回合`);
    if (u.st.delayed) s.push(`天音${u.st.delayed.t}回合後爆發${u.st.delayed.d}傷`);
    if (u.st.qiRegen) s.push(`周天：回合始真氣+${u.st.qiRegen[0]}×${u.st.qiRegen[1]}`);
    if (u.st.echo) s.push('迴響');
    if (u.st.silenced) s.push('下一張牌被震懾');
    if (u.st.dmgUp) s.push(`傷害+${u.st.dmgUp}`);
    if (u.st.crew) s.push(`護衛×${u.st.crew}（各擋一次非穿刺攻擊${u.st.crewAtk ? `，每個替攻擊 +${u.st.crewAtk}` : ''}）`);
    if (u.st.rubber) s.push(`橡膠：非穿刺的每一下 -${u.st.rubber}`);
    if (u.st.charge) s.push(`蓄氣${u.st.charge}`);
    if (u.st.sharpen) s.push(`磨刀+${u.st.sharpen}`);
    if (u.st.stunned) s.push('昏睡（下回合什麼牌都打不出）');
    if (u.st.sj) s.push('變身中');
    if (u.st.tired) s.push('能量耗盡');
    if (u.st.hatched) s.push('已破殼');
    if (u.isPlayer && B.seized && B.seized.length) s.push(`被沒收兵器 ${B.seized.length} 件`);
    if (u.xihen) s.push('吸痕');
    return s;
  };
  const hpBar = u => h('div', { cls: 'hpbar' }, h('div', { cls: 'fill' + (u.isPlayer ? ' me' : ''), style: `width:${Math.max(0, Math.min(100, u.hp / u.maxHp * 100))}%` }), h('span', null, `${Math.max(0, u.hp)} / ${u.maxHp}`));
  const pill = (t, c) => h('span', { cls: 'pill ' + c }, t);
  const showHen = u => u.hen > 0 || (u.isPlayer && G.school === 'liuhen');
  const res = u => h('div', { cls: 'res' }, pill(`護甲 ${u.armor}`, 'arm'), pill(`真氣 ${u.qi}`, 'qi'), pill(`行動力 ${u.ap}${u.isPlayer ? '' : '/' + u.apMax}`, 'ap'), showHen(u) ? pill(`痕 ${u.hen}/${u.henCap}`, 'hen') : null);
  const chips = u => stTxt(u).map(t => h('span', { cls: 'chip' }, t));
  const tag = B.def.boss ? '首領' : B.def.elite ? '精英' : '';
  const avatar = (u, cls) => (cls === 'afoe' && CHAR_ART[B.key]) ? charSprite(B.key, 'md') : h('div', { cls: 'avatar ' + cls }, h('span', null, u.name.replace(/[\s・].*$/, '')[0]));
  const eBox = h('div', { cls: 'unit foe' + (B.def.boss ? ' boss' : B.def.elite ? ' elite' : '') },
    h('div', { cls: 'uava' }, avatar(e, 'afoe'),
      h('div', { cls: 'dim ehand' }, e.hand.length ? e.hand.map(() => h('span', { cls: 'hback' })) : null, e.traps.length ? ` 反制${e.traps.length}` : '')),
    h('div', { cls: 'uinfo' },
      h('div', { cls: 'uhead' }, h('span', { cls: 'uname' }, e.name, tag ? h('span', { cls: 'utag' }, tag) : null), h('span', { cls: 'dim' }, `Lv${e.lv}`)),
      hpBar(e), res(e), h('div', { cls: 'chips' }, chips(e))));
  const eqNames = equippedList().map(x => cname(x.ci)).join('、');
  const pBox = h('div', { cls: 'unit me' },
    h('div', { cls: 'uava' }, avatar(p, 'ame')),
    h('div', { cls: 'uinfo' },
      h('div', { cls: 'uhead' }, h('span', { cls: 'uname' }, p.name, G.school ? h('span', { cls: 'utag' }, SCHOOLS[G.school].name) : null), h('span', { cls: 'dim' }, `牌庫 ${p.pile.length}`)),
      hpBar(p), res(p), h('div', { cls: 'chips' }, chips(p)),
      p.traps.length || eqNames ? h('div', { cls: 'dim eqline' }, p.traps.length ? `暗置：${p.traps.map(t => cname(t.card)).join('、')}　` : '', eqNames || '') : null));
  let handBox;
  if (B.phase === 'discard') {
    handBox = h('div', { cls: 'box' }, h('div', null, `手牌超過上限 ${G.handSize}，點選要棄掉的牌（還要棄 ${p.hand.length - G.handSize} 張）：`),
      h('div', { cls: 'hand' }, p.hand.map((ci, i) => cardBox(ci, () => discard(i), false, '棄掉'))));
  } else {
    const n = p.hand.length;
    handBox = h('div', { cls: 'box handwrap' }, p.st.stunned ? h('div', { cls: 'dim' }, '你昏睡中，打不出牌') : null,
      h('div', { cls: 'hand fan' }, p.hand.map((ci, i) => {
        const card = cardBox(ci, () => playerPlay(i), !canPlay(p, e, ci));
        const off = i - (n - 1) / 2;
        card.style.setProperty('--rot', (off * 5.2) + 'deg');
        card.style.setProperty('--fy', (Math.abs(off) * Math.abs(off) * 4.5) + 'px');
        card.style.zIndex = 10 + i;
        // 重疊量隨牌數與可用寬度動態收緊，窄屏多牌時每張都露出可點的邊
        const cw = innerWidth <= 860 ? 150 : 168;
        const avail = Math.max(260, Math.min(innerWidth - 90, innerWidth <= 860 ? innerWidth - 90 : 620));
        const step = n > 1 ? Math.min(cw * 0.72, (avail - cw) / (n - 1)) : cw;
        const half = Math.max(0, (cw - step) / 2) - 2;
        card.style.marginLeft = -half + 'px';
        card.style.marginRight = -half + 'px';
        return card;
      })));
  }
  const skills = (G.school ? SKILLS[G.school] : []).filter(s => s.where === 'battle' && G.level >= s.lv);
  const ctrl = h('div', { cls: 'box ctrl' },
    btn(B.phase === 'enemy' ? '對方出牌中…' : '結束回合', endTurn, B.phase !== 'player', 'primary'),
    skills.map(s => btn(`技能・${s.name}（${s.text}）${G.skillCd[s.id] ? `［冷卻 ${G.skillCd[s.id]} 場］` : ''}`, () => useBattleSkill(s), !!G.skillCd[s.id] || B.phase !== 'player')));
  const logBox = h('div', { cls: 'box log' }, B.log.slice(-60).map(logLine));
  const inBattle = !!document.querySelector('.battle');
  const sy = window.scrollY;
  show(h('div', { cls: 'battle' }, h('div', { cls: 'main' }, eBox, pBox, handBox, ctrl), h('div', { cls: 'side' }, logBox)));
  if (inBattle && sy > 0) window.scrollTo(0, sy);
  logBox.scrollTop = logBox.scrollHeight;
}
