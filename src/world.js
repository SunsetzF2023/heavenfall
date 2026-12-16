/* ================= 世界引擎 =================
   世界不是寫死的劇本，而是一組會衍化的狀態。
   W：世界狀態向量——勢力、城池、NPC 陣營、宏觀事件進度。
   時間線以「幕」推進；每過一幕，世界按規則自動衍化，
   玩家的選擇與戰鬥結果作為輸入參與運算。
   事件不再是固定觸發，而是「條件滿足時浮現」。
*/
import { G } from './state.js';

/* ---- 世界狀態初始化 ---- */
export function newWorld() {
  return {
    act: 1,                    // 第幾幕（世界時間線）
    day: 1,                    // 穿越以來的天數
    /* 勢力狀態（0-100，會衍化） */
    factions: {
      tiangzong: { power: 90, attention: 0 },   // 天宗：對凡人界的控制力 / 對你的注意
      heifeng: { power: 55, broken: false },    // 黑風寨：地方匪幫勢力 / 是否覆滅
      court: { power: 60 },                     // 朝廷鎮靈使
      jianghu: { heat: 30 },                    // 江湖風聲熱度（你的名聲傳播度）
    },
    /* NPC 實體：有身份、有記憶、有立場走向 */
    npcs: {},
    /* 世界事件佇列：條件滿足時觸發的宏觀事件 */
    worldEvents: [],
    /* 玩家在世界里留下的「軌跡」 */
    deeds: [],                 // { act, kind, summary } 會被說書人/市井傳唱
  };
}

export const W = () => G.world;

/* ---- NPC 實體 ---- */
export function npc(id) {
  const w = W();
  if (!w.npcs[id]) w.npcs[id] = { disp: 0, met: false, memory: [] };  // disp: -100 敵對 ~ +100 親近
  return w.npcs[id];
}

/* 玩家對 NPC 做的事會被記住，並改變其立場 */
export function npcRemember(id, what, dispDelta) {
  const n = npc(id);
  n.met = true;
  n.memory.push(what);
  n.disp = Math.max(-100, Math.min(100, n.disp + dispDelta));
}

/* ---- 事蹟系統：玩家行為進入世界輿論 ---- */
export function addDeed(kind, summary, weight = 1) {
  const w = W();
  w.deeds.push({ act: w.act, day: w.day, kind, summary, weight });
  // 名聲按事蹟重量傳播
  w.factions.jianghu.heat = Math.min(100, w.factions.jianghu.heat + weight * 4);
}

/* ---- 世界衍化：每幕推進時的邏輯運算 ---- */
export function advanceWorld() {
  const w = W();
  w.act += 1;
  /* 黑風寨：若不干涉會自然擴張；被玩家打擊過則受挫 */
  const hf = w.factions.heifeng;
  if (!hf.broken) hf.power = Math.min(100, hf.power + 8);
  /* 天宗注意力會隨玩家名聲上升：你越出名，越可能被看見 */
  const tz = w.factions.tiangzong;
  tz.attention = Math.min(100, tz.attention + Math.floor(w.factions.jianghu.heat / 12));
  /* 江湖熱度自然衰減——人們會遺忘 */
  w.factions.jianghu.heat = Math.max(0, w.factions.jianghu.heat - 10);
}

/* ---- 世界查詢：事件和文本用這些衍生出動態內容 ---- */
export function heifengThreat() {
  const hf = W().factions.heifeng;
  if (hf.broken) return 'gone';
  return hf.power >= 75 ? 'strong' : hf.power >= 40 ? 'normal' : 'weak';
}

/* 市井如何稱呼你——由你的世界軌跡計算，不是寫死的 */
export function playerTitle() {
  const w = W();
  const heat = w.factions.jianghu.heat;
  if (heat < 15) return '外乡人';
  const kinds = w.deeds.map(d => d.kind);
  if (kinds.includes('mercy') && heat >= 40) return '那位义士';
  if (kinds.includes('ruthless') && heat >= 40) return '那个煞星';
  if (kinds.includes('merchant') && heat >= 40) return '那个掌柜的';
  return heat >= 60 ? '名动一时的侠客' : '闯出名堂的后生';
}
