import calmTrack from '../assets/music-calm.mp3';
/* ================= 程序化配樂 =================
   WebAudio 生成式武侠配樂：五聲音階撥弦（仿古筝/琵琶）+ 低音鋪底 + 竹笛旋律，
   戰鬥加鼓點。不依賴任何外部音頻素材，場景切換自動變換情緒。
   場景：title(悠遠) map(平靜) battle(緊張) boss(激烈) event(輕快)
   瀏覽器自動播放限制：首次點擊後才會啟動。
*/
const SCALE = [0, 2, 4, 7, 9]; // 五聲音階（宮商角徵羽）
const BASE = 220; // A3

let ctx = null, master = null, scene = 'title', timer = null, beat = 0, started = false;

let memMute = null; // null = 未動過開關，跟隨儲存值；一旦切換過，以記憶體為準
export function musicMuted() {
  if (memMute !== null) return memMute;
  try { return localStorage.getItem('hf_mute') === '1'; } catch { return false; }
}
export function toggleMute() {
  const next = !musicMuted();
  memMute = next;
  try { localStorage.setItem('hf_mute', next ? '1' : '0'); } catch { /* 儲存受阻時靜音狀態僅保留在記憶體 */ }
  if (master) master.gain.value = next ? 0 : 0.5;
  if (calmAudio) { if (next) calmAudio.pause(); else updateCalm(); }
  return next;
}

function ensureCtx() {
  if (ctx) return true;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = musicMuted() ? 0 : 0.5;
    master.connect(ctx.destination);
  } catch { return false; }
  return true;
}

const noteFreq = (deg, oct = 0) => BASE * Math.pow(2, oct + SCALE[deg % 5] / 12 + Math.floor(deg / 5));

/* 撥弦：三角波+快速衰減，仿弹拨乐 */
function pluck(freq, t, vol = 0.22, decay = 1.4, pan = 0) {
  const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner();
  o.type = 'triangle'; o.frequency.value = freq;
  const o2 = ctx.createOscillator(), g2 = ctx.createGain();
  o2.type = 'sine'; o2.frequency.value = freq * 2; g2.gain.value = vol * 0.3;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.001, t + decay);
  g2.gain.setValueAtTime(0, t);
  g2.gain.linearRampToValueAtTime(vol * 0.25, t + 0.01);
  g2.gain.exponentialRampToValueAtTime(0.001, t + decay * 0.6);
  p.pan.value = pan;
  o.connect(g); o2.connect(g2); g.connect(p); g2.connect(p); p.connect(master);
  o.start(t); o.stop(t + decay + 0.1); o2.start(t); o2.stop(t + decay + 0.1);
}

/* 竹笛：正弦+顫音長音 */
function flute(freq, t, dur = 1.6, vol = 0.07, pan = 0.2) {
  const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner();
  const lfo = ctx.createOscillator(), lg = ctx.createGain();
  o.type = 'sine'; o.frequency.value = freq;
  lfo.frequency.value = 5; lg.gain.value = freq * 0.006;
  lfo.connect(lg); lg.connect(o.frequency);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.25);
  g.gain.setValueAtTime(vol, t + dur - 0.4);
  g.gain.linearRampToValueAtTime(0, t + dur);
  p.pan.value = pan;
  o.connect(g); g.connect(p); p.connect(master);
  o.start(t); o.stop(t + dur + 0.1); lfo.start(t); lfo.stop(t + dur + 0.1);
}

/* 鼓：低頻正弦轟+噪聲打擊 */
function drum(t, big = false, vol = 0.3) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(big ? 110 : 160, t);
  o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + (big ? 0.35 : 0.18));
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + 0.4);
  const len = ctx.sampleRate * 0.06, buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const n = ctx.createBufferSource(); n.buffer = buf;
  const ng = ctx.createGain(); ng.gain.value = vol * 0.35;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
  n.connect(f); f.connect(ng); ng.connect(master);
  n.start(t);
}

/* 低音鋪底 drone */
function drone(t, dur, freq, vol = 0.05) {
  const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = 'sawtooth'; o.frequency.value = freq;
  f.type = 'lowpass'; f.frequency.value = 240;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + dur * 0.3);
  g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(f); f.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + 0.1);
}

const SCENES = {
  title:  { bpm: 46, droneVol: 0.055, melodyChance: 0.5, fluteChance: 0.55, drums: false, oct: 0 },
  map:    { bpm: 60, droneVol: 0.04,  melodyChance: 0.65, fluteChance: 0.35, drums: false, oct: 0 },
  event:  { bpm: 72, droneVol: 0.03,  melodyChance: 0.8, fluteChance: 0.3, drums: false, oct: 0 },
  battle: { bpm: 108, droneVol: 0.05, melodyChance: 0.85, fluteChance: 0.15, drums: true, drumBig: false, oct: 0, drive: true },
  boss:   { bpm: 126, droneVol: 0.065, melodyChance: 0.9, fluteChance: 0.1, drums: true, drumBig: true, oct: 0, drive: true },
};

function tick() {
  if (!ctx) return;
  const s = SCENES[scene] || SCENES.map;
  const spb = 60 / s.bpm; // 每拍秒數
  const t = ctx.currentTime + 0.08;
  beat++;
  // 低音鋪底：每 8 拍換一次根音（五聲音階低八度）
  if (beat % 8 === 0) drone(t, spb * 8.5, noteFreq([0, 3, 4, 2][Math.floor(beat / 8) % 4], -1), s.droneVol);
  // 撥弦旋律：按機率在拍點與半拍上落音
  if (Math.random() < s.melodyChance) {
    const deg = Math.floor(Math.random() * 8);
    pluck(noteFreq(deg, s.oct), t, 0.16 + Math.random() * 0.1, 1.2, (Math.random() - 0.5) * 0.6);
    if (Math.random() < (s.drive ? 0.6 : 0.35)) pluck(noteFreq(deg + 2, s.oct), t + spb / 2, 0.12, 1.0, (Math.random() - 0.5) * 0.6);
  }
  // 竹笛長音：偶爾飄一聲
  if (Math.random() < s.fluteChance / 8) flute(noteFreq(Math.floor(Math.random() * 5) + 3, 1), t, spb * 3, 0.05, 0.25);
  // 鼓點：戰鬥每拍出鼓、四拍循環加附點推動，boss 更重更密
  if (s.drums) {
    const pos = beat % 4;
    if (pos === 0) drum(t, s.drumBig, s.drumBig ? 0.42 : 0.32);
    else drum(t, false, pos === 2 ? 0.2 : 0.12);
    if (Math.random() < (s.drumBig ? 0.65 : 0.4)) drum(t + spb / 2, false, 0.13);
    if (s.drumBig && pos === 3) drum(t + spb * 0.75, false, 0.16);
  }
  // 急促低音撥弦脈衝：半拍上反覆根音，製造推進感
  if (s.drive && Math.random() < 0.75) pluck(noteFreq(0, -1), t + spb / 2, 0.11, 0.5, -0.1);
}

export function setScene(s) { if (SCENES[s]) scene = s; updateCalm(); }

export function startMusic() {
  if (started || !ensureCtx()) return;
  if (ctx.state === 'suspended') { ctx.resume(); if (ctx.state === 'suspended') return; }
  started = true;
  timer = setInterval(tick, 30000 / (SCENES[scene] || SCENES.map).bpm / 2);
  // 用可變間隔：每 tick 重新排（bpm 隨場景變）
  clearInterval(timer);
  let last = 0;
  const loop = () => {
    const s = SCENES[scene] || SCENES.map;
    tick();
    timer = setTimeout(loop, (60 / s.bpm) * 1000);
  };
  loop();
  updateCalm();
}

/* 首次使用者互動時啟動（瀏覽器自動播放限制） */
export function hookMusicAutostart() {
  const kick = () => {
    startMusic();
    if (!started) return; // AudioContext 仍 suspended，留待下次互動重試
    document.removeEventListener('pointerdown', kick);
    document.removeEventListener('keydown', kick);
  };
  document.addEventListener('pointerdown', kick);
  document.addEventListener('keydown', kick);
}

/* ---- 真實樂曲層：非戰鬥場景播放 CC0 東方樂曲（古箏/三味線/尺八），
   戰鬥與首領戰維持程序生成鼓點（節奏更緊） ---- */
let calmAudio = null;

function calmEl() {
  if (!calmAudio) {
    calmAudio = new Audio(calmTrack);
    calmAudio.loop = true;
    calmAudio.volume = 0.42;
  }
  return calmAudio;
}

function updateCalm() {
  if (!started) return;
  const el = calmEl();
  const wantCalm = scene === 'title' || scene === 'map' || scene === 'event';
  if (wantCalm && !musicMuted()) {
    if (el.paused) el.play().catch(() => {});
    // 平靜場景：生成音樂只留極淡鋪底，避免雙層打架
    if (master) master.gain.value = 0.12;
  } else {
    if (!el.paused) el.pause();
    if (master) master.gain.value = musicMuted() ? 0 : 0.5;
  }
}
