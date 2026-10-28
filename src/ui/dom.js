/* ================= DOM =================
   微型 DOM 工具（h/btn/show）＋ 狀態列、卡牌元件、出牌動畫。
   $app 改為延遲取值，讓資料模組可以在無 DOM 環境（如 vitest）下被 import。
*/
import { B, G } from '../state.js';
import { CFG } from '../config.js';
import { CARDS, cname, cost, costStr, stars } from '../cards/index.js';
import { SCHOOLS } from '../schools.js';
import { R } from '../utils.js';

const $app = () => document.getElementById('app');

export function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const k in (attrs || {})) {
    const val = attrs[k];
    if (k === 'onclick') el.onclick = val;
    else if (k === 'disabled') el.disabled = !!val;
    else if (k === 'cls') el.className = val;
    else el.setAttribute(k, val);
  }
  for (const kid of kids.flat()) { if (kid === null || kid === undefined || kid === false) continue; el.append(kid.nodeType ? kid : document.createTextNode(String(kid))); }
  return el;
}
export const btn = (label, fn, dis, cls) => h('button', { onclick: fn, disabled: dis, cls: cls || '' }, label);
export const para = (...t) => h('p', null, ...t);
export const say = t => h('div', { cls: 'say' }, t);
export function show(...nodes) { const app = $app(); app.innerHTML = ''; if (G) app.append(statusBar()); app.append(...nodes.flat(Infinity).filter(Boolean)); window.scrollTo(0, 0); }
const pill = (txt, cls) => h('span', { cls: 'pill ' + (cls || '') }, txt);
export function statusBar() {
  const sk = G.school ? SCHOOLS[G.school].name : '未入流';
  return h('div', { cls: 'sbar' },
    h('span', { cls: 'who' }, `${G.name}（${sk}）Lv${G.level}`),
    pill(`生命 ${G.hp}/${G.maxHp}`, 'hp'), pill(`真氣 ${G.baseQi}`, 'qi'), pill(`行動力 ${G.apMax}`, 'ap'), pill(`手牌 ${G.handSize}`),
    pill(`銀兩 ${G.gold}`, 'gold'), pill(`經驗 ${G.exp}/${CFG.expTable[G.level] ?? '滿'}`), pill(`道心 ${G.dao}・武魄 ${G.wu}`), pill(`兵器槽 ${G.equipped.length}/${G.equipSlots}`));
}
export function cardBox(ci, onclick, dis, prefix) {
  const d = CARDS[ci.id], c = cost(d, ci.up, ci.free);
  const costTxt = [c.ap ? `行動${c.ap}` : '', c.qi ? `真氣${c.qi}` : ''].filter(Boolean).join('・');
  return h('button', { cls: `card t-${d.type} s${d.star || 0}${ci.up ? ' up' : ''}`, onclick, disabled: dis },
    prefix ? h('div', { cls: 'tag' }, prefix) : null,
    h('div', { cls: 'chead' }, h('span', { cls: 'n' }, cname(ci)), costTxt ? h('span', { cls: 'cost' }, costTxt) : null),
    h('div', { cls: 'ctype' }, `${d.type}${d.star ? ' ' + stars(d) : ''}${ci.free ? '・免費' : ''}`),
    h('div', { cls: 'ctext' }, d.text(ci.up)));
}

/* ---- 出牌動畫 ---- */
export const FX = { hold: 700, step: 1100 };
let $stage = null;
export function flashCard(ci, side, who, hidden) {
  if (typeof document === 'undefined') return;
  if (!$stage) { $stage = document.createElement('div'); $stage.className = 'stage'; document.body.append($stage); }
  const d = CARDS[ci.id];
  const el = hidden
    ? h('div', { cls: 'fcard back ' + side }, h('div', { cls: 'who' }, who), h('div', { cls: 'n' }, '？？？'), h('div', { cls: 't' }, '〔反制・暗置〕'))
    : h('div', { cls: 'fcard ' + side }, h('div', { cls: 'who' }, who), h('div', { cls: 'n' }, cname(ci)),
      h('div', { cls: 't' }, `〔${d.type}${costStr(ci)}〕`), h('div', null, d.text(ci.up)));
  $stage.append(el);
  setTimeout(() => {
    el.className += ' ash';
    for (let i = 0; i < 26; i++) {
      el.append(h('span', { cls: 'ashp', style: `left:${R(100)}%;top:${R(100)}%;animation-delay:${R(250)}ms;--dx:${R(160) - 80}px;--dy:${-40 - R(120)}px` }));
    }
    setTimeout(() => el.remove(), 1100);
  }, FX.hold);
}
/* 延遲執行：只在本場戰鬥仍是敵方回合時才生效（換場/回合結束自動作廢） */
export function later(fn, ms) { const bt = B; setTimeout(() => { if (B === bt && B.phase === 'enemy') fn(); }, ms); }

/* ---- 卡牌懸浮提示（戰鬥日誌等處的【卡牌名】） ---- */
let $tip = null;
export function bindTip(el, id, up) {
  el.onmouseenter = () => {
    if (!$tip) { $tip = document.createElement('div'); $tip.className = 'ctip'; document.body.append($tip); }
    const d = CARDS[id];
    $tip.replaceChildren(
      h('div', { cls: 'n' }, d.name + (up ? '+' : '')),
      h('div', { cls: 't' }, `〔${d.type}〕${stars(d)}`),
      h('div', null, d.text(up)));
    $tip.style.display = 'block';
    const r = el.getBoundingClientRect();
    $tip.style.left = Math.max(4, Math.min(r.left, window.innerWidth - $tip.offsetWidth - 8)) + 'px';
    $tip.style.top = (r.top - $tip.offsetHeight - 8 > 0 ? r.top - $tip.offsetHeight - 8 : r.bottom + 8) + 'px';
  };
  el.onmouseleave = () => { if ($tip) $tip.style.display = 'none'; };
}
