/* ================= 音效引擎 =================
   Kenney CC0 真實音效（RPG/Impact packs），WebAudio 低延遲播放。
   首次互動後才解碼播放（瀏覽器自動播放限制），靜音開關與音樂共用。
*/
import { musicMuted } from './music.js';

import sPunch1 from '../assets/sfx/punch1.ogg';
import sPunch2 from '../assets/sfx/punch2.ogg';
import sPunch3 from '../assets/sfx/punch3.ogg';
import sSlash1 from '../assets/sfx/slash1.ogg';
import sSlash2 from '../assets/sfx/slash2.ogg';
import sSlash3 from '../assets/sfx/slash3.ogg';
import sBlock1 from '../assets/sfx/block1.ogg';
import sBlock2 from '../assets/sfx/block2.ogg';
import sHeavy1 from '../assets/sfx/heavy1.ogg';
import sHeavy2 from '../assets/sfx/heavy2.ogg';
import sMagic1 from '../assets/sfx/magic1.ogg';
import sMagic2 from '../assets/sfx/magic2.ogg';
import sBoss1 from '../assets/sfx/boss1.ogg';
import sHit1 from '../assets/sfx/hit1.ogg';
import sHit2 from '../assets/sfx/hit2.ogg';
import sWhoosh1 from '../assets/sfx/whoosh1.ogg';
import sWhoosh2 from '../assets/sfx/whoosh2.ogg';
import sWhoosh3 from '../assets/sfx/whoosh3.ogg';
import sDraw1 from '../assets/sfx/draw1.ogg';
import sDraw2 from '../assets/sfx/draw2.ogg';
import sDraw3 from '../assets/sfx/draw3.ogg';
import sCoins from '../assets/sfx/coins.ogg';
import sPage1 from '../assets/sfx/page1.ogg';
import sPage2 from '../assets/sfx/page2.ogg';
import sClick from '../assets/sfx/click.ogg';

const BANK = {
  punch: [sPunch1, sPunch2, sPunch3],
  slash: [sSlash1, sSlash2, sSlash3],
  block: [sBlock1, sBlock2],
  heavy: [sHeavy1, sHeavy2],
  magic: [sMagic1, sMagic2],
  boss: [sBoss1],
  hit: [sHit1, sHit2],
  whoosh: [sWhoosh1, sWhoosh2, sWhoosh3],
  draw: [sDraw1, sDraw2, sDraw3],
  coins: [sCoins],
  page: [sPage1, sPage2],
  click: [sClick],
};

let ac = null, buffers = {}, loading = {};

function ctx() {
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  return ac;
}

async function load(url) {
  if (buffers[url]) return buffers[url];
  if (loading[url]) return loading[url];
  loading[url] = fetch(url)
    .then(r => r.arrayBuffer())
    .then(ab => ac.decodeAudioData(ab))
    .then(b => { buffers[url] = b; return b; })
    .catch(() => null);
  return loading[url];
}

/* 預熱：首次互動時呼叫一次，解鎖音頻並預載全部音效 */
export function warmSfx() {
  const a = ctx();
  if (!a) return;
  if (a.state === 'suspended') a.resume().catch(() => {});
  for (const k in BANK) BANK[k].forEach(load);
}

export function sfx(kind, vol = 0.5, rate = 1) {
  if (musicMuted()) return;
  const a = ctx();
  if (!a || a.state !== 'running') return;
  const urls = BANK[kind];
  if (!urls) return;
  const url = urls[Math.floor(Math.random() * urls.length)];
  const buf = buffers[url];
  if (!buf) { load(url); return; } // 首次觸發時開始載，下次即命中
  try {
    const src = a.createBufferSource(), g = a.createGain();
    src.buffer = buf;
    // 隨機微調音高避免重複感
    src.playbackRate.value = rate * (0.94 + Math.random() * 0.12);
    g.gain.value = vol;
    src.connect(g).connect(a.destination);
    src.start();
  } catch { /* 播放失敗無害 */ }
}

/* 綁到全域首次互動（與音樂同一時機） */
let hooked = false;
export function hookSfx() {
  if (hooked) return;
  hooked = true;
  const kick = () => warmSfx();
  document.addEventListener('pointerdown', kick);
  document.addEventListener('keydown', kick);
}
