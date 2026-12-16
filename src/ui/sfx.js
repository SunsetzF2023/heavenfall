/* ================= 音效引擎 =================
   Kenney CC0 真實音效（RPG/Impact packs），WebAudio 低延遲播放。
   首次互動後才解碼播放（瀏覽器自動播放限制），靜音開關與音樂共用。
*/
import { musicMuted } from './music.js';

import sPunch1 from '../assets/sfx/punch1.mp3';
import sPunch2 from '../assets/sfx/punch2.mp3';
import sPunch3 from '../assets/sfx/punch3.mp3';
import sSlash1 from '../assets/sfx/slash1.mp3';
import sSlash2 from '../assets/sfx/slash2.mp3';
import sSlash3 from '../assets/sfx/slash3.mp3';
import sBlock1 from '../assets/sfx/block1.mp3';
import sBlock2 from '../assets/sfx/block2.mp3';
import sHeavy1 from '../assets/sfx/heavy1.mp3';
import sHeavy2 from '../assets/sfx/heavy2.mp3';
import sMagic1 from '../assets/sfx/magic1.mp3';
import sMagic2 from '../assets/sfx/magic2.mp3';
import sBoss1 from '../assets/sfx/boss1.mp3';
import sHit1 from '../assets/sfx/hit1.mp3';
import sHit2 from '../assets/sfx/hit2.mp3';
import sWhoosh1 from '../assets/sfx/whoosh1.mp3';
import sWhoosh2 from '../assets/sfx/whoosh2.mp3';
import sWhoosh3 from '../assets/sfx/whoosh3.mp3';
import sDraw1 from '../assets/sfx/draw1.mp3';
import sDraw2 from '../assets/sfx/draw2.mp3';
import sDraw3 from '../assets/sfx/draw3.mp3';
import sCoins from '../assets/sfx/coins.mp3';
import sPage1 from '../assets/sfx/page1.mp3';
import sPage2 from '../assets/sfx/page2.mp3';
import sClick from '../assets/sfx/click.mp3';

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
