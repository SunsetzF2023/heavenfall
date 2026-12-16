/* ================= 戰鬥特效引擎 =================
   全螢幕 fixed 覆蓋層（#fxlayer，pointer-events:none），獨立於 #app，
   因此 render() 重建 DOM 時動畫不受影響。
   所有函數在無 DOM 環境（vitest）下自動 no-op。

   定位方式：要用特效時才 query .unit.me / .unit.foe 的最新位置，
   所以重渲染後位置永遠是對的。
*/
import { R } from '../utils.js';
import { h } from './dom.js';
import { sfx } from './sfx.js';

let MUTED = 0;
export const fxMute = on => { MUTED += on ? 1 : -1; if (MUTED < 0) MUTED = 0; };
export const fxMuted = () => MUTED > 0;
const ok = () => typeof document !== 'undefined' && !MUTED;
let $fx = null;
export function fxLayer() {
  if (!ok()) return null;
  if (!$fx || !$fx.isConnected) {
    $fx = document.createElement('div');
    $fx.id = 'fxlayer';
    document.body.append($fx);
  }
  return $fx;
}
const el = (tag, cls, style) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (style) e.style.cssText = style;
  return e;
};
/* 目標單位的中心點（player=me / foe） */
export function unitPoint(side) {
  if (!ok()) return { x: innerWidth / 2, y: innerHeight / 2, w: 120 };
  const u = document.querySelector(side === 'me' ? '.unit.me' : '.unit.foe');
  if (!u) return { x: innerWidth / 2, y: innerHeight / 2, w: 120 };
  const r = u.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, top: r.top, h: r.height };
}

/* ---- 浮動數字：傷害/治療/護甲/刻痕 ----
   kind: dmg | pierce | heal | armor | hen | block | qi               */
export function fxNumber(side, txt, kind, delay = 0) {
  if (!ok()) return;
  setTimeout(() => {
    const layer = fxLayer();
    const p = unitPoint(side);
    const jitter = R(60) - 30;
    const n = el('div', 'fxnum fx-' + kind, `left:${p.x + jitter}px;top:${p.top ? p.top + 6 : p.y - 30}px`);
    n.textContent = txt;
    layer.append(n);
    setTimeout(() => n.remove(), 1250);
  }, delay);
}

/* ---- 粒子爆發 ---- */
export function fxParticles(x, y, color, n = 14, spread = 90) {
  if (!ok()) return;
  const layer = fxLayer();
  for (let i = 0; i < n; i++) {
    const ang = Math.random() * Math.PI * 2;
    const dist = 30 + Math.random() * spread;
    const s = 3 + Math.random() * 5;
    const p = el('span', 'fxp',
      `left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:${color};box-shadow:0 0 ${s + 4}px ${color};` +
      `--dx:${Math.cos(ang) * dist}px;--dy:${Math.sin(ang) * dist - 20}px;animation-duration:${450 + R(350)}ms`);
    layer.append(p);
    setTimeout(() => p.remove(), 900);
  }
}

/* ---- 斬擊：刀光劃過目標 ---- */
export function fxSlash(side, delay = 0, big = false) {
  if (!ok()) return;
  setTimeout(() => {
    sfx(big ? 'heavy' : 'slash', big ? 0.6 : 0.45);
    const layer = fxLayer();
    const p = unitPoint(side);
    const w = Math.min(p.w * (big ? 1.15 : 0.85), 560);
    const ang = big ? -18 : (R(2) ? 24 : -24);
    const s = el('div', 'fxslash', `left:${p.x - w / 2}px;top:${p.y - 14}px;width:${w}px;transform:rotate(${ang}deg)`);
    layer.append(s);
    const s2 = el('div', 'fxslash fxslash2', `left:${p.x - w / 2}px;top:${p.y - 14}px;width:${w}px;transform:rotate(${ang + (R(30) + 50) * (ang > 0 ? -1 : 1)}deg);animation-delay:60ms`);
    if (big) layer.append(s2), setTimeout(() => s2.remove(), 500);
    fxFlashUnit(side);
    fxParticles(p.x, p.y, '#ffd9a0', big ? 22 : 10);
    fxShake(big ? 7 : 4);
    setTimeout(() => s.remove(), 450);
  }, delay);
}

/* ---- 單位受擊閃紅 ---- */
export function fxFlashUnit(side, cls = 'fxhit') {
  if (!ok()) return;
  const u = document.querySelector(side === 'me' ? '.unit.me' : '.unit.foe');
  if (!u) return;
  u.classList.remove(cls);
  void u.offsetWidth;
  u.classList.add(cls);
  setTimeout(() => u.classList.remove(cls), 480);
}

/* ---- 屏幕震動 ---- */
export function fxShake(mag = 4) {
  if (!ok()) return;
  const app = document.getElementById('app');
  if (!app) return;
  app.style.setProperty('--shx', mag + 'px');
  app.classList.remove('fxshake');
  void app.offsetWidth;
  app.classList.add('fxshake');
  setTimeout(() => app.classList.remove('fxshake'), 420);
}

/* ---- 爆痕：紫紅爆裂 + 大字 ---- */
export function fxHenBurst(side, delay = 0) {
  if (!ok()) return;
  setTimeout(() => {
    const layer = fxLayer();
    const p = unitPoint(side);
    const ring = el('div', 'fxring', `left:${p.x}px;top:${p.y}px;border-color:#c678dd;box-shadow:0 0 30px #c678dd,inset 0 0 20px #c678dd`);
    layer.append(ring);
    setTimeout(() => ring.remove(), 650);
    fxParticles(p.x, p.y, '#c678dd', 26, 120);
    fxParticles(p.x, p.y, '#ff8a9a', 12, 80);
    fxFlashUnit(side);
    fxShake(6);
    const t = el('div', 'fxnum fx-henbig', `left:${p.x}px;top:${(p.top || p.y) - 20}px`);
    t.textContent = '爆痕！';
    layer.append(t);
    setTimeout(() => t.remove(), 1250);
  }, delay);
}

/* ---- 法術命中：藍紫魔爆 ---- */
export function fxSpellHit(side, color = '#61afef', delay = 0) {
  if (!ok()) return;
  setTimeout(() => {
    sfx('magic', 0.45);
    const layer = fxLayer();
    const p = unitPoint(side);
    const ring = el('div', 'fxring', `left:${p.x}px;top:${p.y}px;border-color:${color};box-shadow:0 0 26px ${color},inset 0 0 18px ${color}`);
    layer.append(ring);
    setTimeout(() => ring.remove(), 650);
    fxParticles(p.x, p.y, color, 18, 100);
    fxFlashUnit(side);
    fxShake(3);
  }, delay);
}

/* ---- 護甲：玉色護罩一閃 ---- */
export function fxArmorUp(side, delay = 0) {
  if (!ok()) return;
  setTimeout(() => {
    sfx('block', 0.4);
    const layer = fxLayer();
    const p = unitPoint(side);
    const d = el('div', 'fxshield', `left:${p.x}px;top:${p.y}px;width:${Math.max(90, p.w * 0.5)}px;height:${(p.h || 90) + 30}px`);
    layer.append(d);
    setTimeout(() => d.remove(), 700);
  }, delay);
}

/* ---- 治療：青綠生機 ---- */
export function fxHeal(side, delay = 0) {
  if (!ok()) return;
  setTimeout(() => {
    sfx('magic', 0.3, 1.15);
    const p = unitPoint(side);
    fxParticles(p.x, p.y + 10, '#98c379', 14, 70);
    const u = document.querySelector(side === 'me' ? '.unit.me' : '.unit.foe');
    if (u) {
      u.classList.remove('fxheal'); void u.offsetWidth; u.classList.add('fxheal');
      setTimeout(() => u.classList.remove('fxheal'), 700);
    }
  }, delay);
}

/* ---- 抽牌：牌背從牌庫飛入手牌 ---- */
export function fxDrawCards(n, side = 'me') {
  if (!ok()) return;
  for (let i = 0; i < n; i++) setTimeout(() => sfx('draw', 0.35), i * 110 + 60);
  const layer = fxLayer();
  const hand = document.querySelector('.hand');
  const hr = hand ? hand.getBoundingClientRect() : null;
  const toX = hr ? hr.left + hr.width / 2 : innerWidth / 2;
  const toY = hr ? hr.top + 40 : innerHeight - 160;
  const fromX = side === 'me' ? innerWidth * 0.86 : innerWidth * 0.14;
  const fromY = side === 'me' ? innerHeight - 60 : 100;
  for (let i = 0; i < Math.min(n, 6); i++) {
    setTimeout(() => {
      const c = el('div', 'fxdraw');
      c.style.left = fromX + 'px';
      c.style.top = fromY + 'px';
      layer.append(c);
      requestAnimationFrame(() => {
        c.style.transform = `translate(${toX - fromX + (R(120) - 60)}px,${toY - fromY}px) rotate(${(R(40) - 20)}deg) scale(.55)`;
        c.style.opacity = '0';
      });
      setTimeout(() => c.remove(), 600);
    }, i * 90);
  }
}

/* ---- 出牌飛行：從手牌位置飛向舞台中央 ----
   fromRect 是點擊瞬間記下的卡牌位置（重渲染前）。 */
export function fxFlyCard(fromRect, color, done) {
  if (!ok() || !fromRect) { if (done) done(); return; }
  const layer = fxLayer();
  sfx('whoosh', 0.4);
  const c = el('div', 'fxfly', `left:${fromRect.left}px;top:${fromRect.top}px;width:${fromRect.width}px;height:${fromRect.height}px;border-color:${color}`);
  layer.append(c);
  const tx = innerWidth / 2 - fromRect.width / 2;
  const ty = innerHeight * 0.3;
  requestAnimationFrame(() => {
    c.style.transform = `translate(${tx - fromRect.left}px,${ty - fromRect.top}px) scale(1.08)`;
    c.style.opacity = '0';
  });
  setTimeout(() => { c.remove(); if (done) done(); }, 300);
}

/* ---- 致命一擊：白閃 + 大震 ---- */
export function fxDeathBlow(side, delay = 0) {
  if (!ok()) return;
  setTimeout(() => {
    sfx('boss', 0.6, 0.9);
    const layer = fxLayer();
    const p = unitPoint(side);
    fxParticles(p.x, p.y, '#ffffff', 30, 150);
    fxParticles(p.x, p.y, '#ffb35c', 20, 120);
    const f = el('div', 'fxwhite');
    layer.append(f);
    setTimeout(() => f.remove(), 500);
    fxShake(10);
  }, delay);
}

/* ---- 反制觸發：紫鏡碎光 ---- */
export function fxCounterFire(delay = 0) {
  if (!ok()) return;
  setTimeout(() => {
    sfx('heavy', 0.45, 1.1);
    const f = el('div', 'fxcounter');
    fxLayer().append(f);
    setTimeout(() => f.remove(), 480);
    fxShake(3);
  }, delay);
}

/* ---- 卡牌專屬打擊特效變體 ---- */
export function fxImpact(side, delay = 0) {
  if (!ok()) return;
  const p = unitPoint(side); if (!p) return;
  const L = fxLayer(); if (!L) return;
  setTimeout(() => {
    sfx('punch', 0.55);
    const ring = h('div', { cls: 'fximpactring' });
    ring.style.cssText = `left:${p.x}px;top:${p.y}px`;
    L.append(ring);
    fxParticles(p.x, p.y, '#c9b18a', 10, 70);
    fxShake(5);
    setTimeout(() => ring.remove(), 500);
  }, delay);
}

export function fxLightning(side, delay = 0) {
  if (!ok()) return;
  const p = unitPoint(side); if (!p) return;
  const L = fxLayer(); if (!L) return;
  setTimeout(() => {
    sfx('heavy', 0.5, 1.3);
    for (let i = 0; i < 3; i++) {
      const bolt = h('div', { cls: 'fxbolt' });
      bolt.style.cssText = `left:${p.x + (Math.random() - .5) * 50}px;top:${p.y - 90}px;height:${100 + Math.random() * 30}px;transform:rotate(${(Math.random() - .5) * 24}deg)`;
      L.append(bolt);
      setTimeout(() => bolt.remove(), 350);
    }
    fxParticles(p.x, p.y, '#aee2ff', 18, 100);
    fxShake(7);
  }, delay);
}

export function fxFireFx(side, delay = 0) {
  if (!ok()) return;
  const p = unitPoint(side); if (!p) return;
  setTimeout(() => {
    sfx('hit', 0.4, 0.8);
    fxParticles(p.x, p.y + 10, '#ff7a3c', 20, 90);
    fxParticles(p.x, p.y - 10, '#ffc46b', 10, 60);
    fxShake(4);
  }, delay);
}

export function fxBloodBurst(side, delay = 0) {
  if (!ok()) return;
  const p = unitPoint(side); if (!p) return;
  setTimeout(() => {
    sfx('punch', 0.4, 0.85);
    fxParticles(p.x, p.y, '#c0392b', 16, 95);
    fxParticles(p.x, p.y, '#7b1e14', 8, 60);
  }, delay);
}

export function fxMultiShot(side, delay = 0, n = 4) {
  if (!ok()) return;
  const p = unitPoint(side); if (!p) return;
  const L = fxLayer(); if (!L) return;
    for (let i = 0; i < n; i++) setTimeout(() => sfx('slash', 0.3, 1.25), delay + i * 90);
  for (let i = 0; i < n; i++) {
    setTimeout(() => {
      const s = h('div', { cls: 'fxslashline small' });
      const ang = Math.random() * 120 - 60;
      s.style.cssText = `left:${p.x + (Math.random() - .5) * 60}px;top:${p.y + (Math.random() - .5) * 50}px;transform:rotate(${ang}deg)`;
      L.append(s);
      setTimeout(() => s.remove(), 280);
    }, delay + i * 90);
  }
}
