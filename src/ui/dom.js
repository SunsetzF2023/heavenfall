/* ================= DOM =================
   微型 DOM 工具（h/btn/show）＋ 狀態列、卡牌元件、出牌動畫。
   $app 改為延遲取值，讓資料模組可以在無 DOM 環境（如 vitest）下被 import。
*/
import { B, G } from '../state.js';
import { CFG } from '../config.js';
import { CARDS, cname, cost, costStr, stars } from '../cards/index.js';
import { SCHOOLS } from '../schools.js';
import { R } from '../utils.js';
import { fxMuted } from './fx.js';
import artWuji from '../assets/art-wuji.webp';
import { CARD_ART } from '../cards/art.js';
import artShenfa from '../assets/art-shenfa.webp';
import artShentong from '../assets/art-shentong.webp';
import artTuna from '../assets/art-tuna.webp';
import artFanzhi from '../assets/art-fanzhi.webp';
import artBingqi from '../assets/art-bingqi.webp';
import artZanian from '../assets/art-zanian.webp';
export const TYPE_ART = { '武技': artWuji, '身法': artShenfa, '神通': artShentong, '吐納': artTuna, '反制': artFanzhi, '兵器': artBingqi, '雜念': artZanian };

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
  const orbs = [];
  if (c.ap) orbs.push(h('span', { cls: 'orb orb-ap', title: '行動力' }, c.ap));
  if (c.qi) orbs.push(h('span', { cls: 'orb orb-qi', title: '真氣' }, c.qi));
  return h('button', { cls: `card t-${d.type} s${d.star || 0}${ci.up ? ' up' : ''}`, onclick, disabled: dis },
    prefix ? h('div', { cls: 'tag' }, prefix) : null,
    h('div', { cls: 'cart', style: `background-image:url(${CARD_ART[ci.id] || TYPE_ART[d.type] || artZanian})` },
      orbs.length ? h('div', { cls: 'orbs' }, orbs) : null,
      h('div', { cls: 'cbanner' }, h('span', { cls: 'n' }, cname(ci)))),
    h('div', { cls: 'ctype' }, `${d.type}${d.star ? ' ' + stars(d) : ''}${ci.free ? '・免費' : ''}`),
    h('div', { cls: 'ctext' }, d.text(ci.up)));
}

/* ---- 出牌動畫 ---- */
export const FX = { hold: 520, step: 1150 };
let $stage = null;
export function flashCard(ci, side, who, hidden, fromRect) {
  if (typeof document === 'undefined' || fxMuted()) return;
  const d = CARDS[ci.id];
  const W = 200, H = 120;
  const cx = innerWidth / 2 - W / 2, cy = innerHeight * 0.3;
  const sx = fromRect ? fromRect.left + fromRect.width / 2 - W / 2 : innerWidth / 2 - W / 2;
  const sy = fromRect ? fromRect.top : (side === 'me' ? innerHeight - 140 : -H);
  const el = hidden
    ? h('div', { cls: 'fcard back ' + side }, h('div', { cls: 'who' }, who), h('div', { cls: 'n' }, '？？？'), h('div', { cls: 't' }, '〔反制・暗置〕'))
    : h('div', { cls: `fcard t-${d.type} ` + side },
      h('div', { cls: 'fart', style: `background-image:url(${CARD_ART[ci.id] || TYPE_ART[d.type] || artZanian})` }),
      h('div', { cls: 'who' }, who), h('div', { cls: 'n' }, cname(ci)),
      h('div', { cls: 't' }, `〔${d.type}${costStr(ci)}〕`), h('div', { cls: 'fx' }, d.text(ci.up)));
  el.style.cssText += `;left:${sx}px;top:${sy}px;width:${W}px;transform:scale(.55);opacity:0`;
  document.body.append(el);
  const tgtSide = side === 'me' ? 'foe' : 'me';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    el.style.transform = `translate(${cx - sx}px,${cy - sy}px) scale(1)`;
    el.style.opacity = '1';
  }));
  setTimeout(() => {
    const isAtk = d.type === '武技' && !hidden;
    const u = document.querySelector(tgtSide === 'me' ? '.unit.me' : '.unit.foe');
    if (isAtk && u) {
      const r = u.getBoundingClientRect();
      const tx = r.left + r.width / 2 - W / 2 - cx, ty = r.top + r.height / 2 - cy;
      el.style.transition = 'transform .22s cubic-bezier(.55,0,.85,.36),opacity .3s';
      el.style.transform = `translate(${cx - sx + tx}px,${cy - sy + ty}px) scale(.25)`;
      el.style.opacity = '0';
      for (let i = 0; i < 18; i++) {
        el.append(h('span', { cls: 'ashp', style: `left:${R(100)}%;top:${R(100)}%;animation-delay:${R(200)}ms;--dx:${R(160) - 80}px;--dy:${-40 - R(120)}px` }));
      }
      setTimeout(() => el.remove(), 420);
    } else {
      el.className += ' ash';
      for (let i = 0; i < 26; i++) {
        el.append(h('span', { cls: 'ashp', style: `left:${R(100)}%;top:${R(100)}%;animation-delay:${R(250)}ms;--dx:${R(160) - 80}px;--dy:${-40 - R(120)}px` }));
      }
      setTimeout(() => el.remove(), 1100);
    }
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
