/* ================= 卡牌：第二章敵人專屬（惡搞角色） =================
   都寫成「雙方通用」：擊敗敵人後盲盒開出來，玩家也能用。
   新機制：
     crew      護衛/替身：每個擋下對方一次非穿刺攻擊；crewAtk 讓每個護衛替持有者的攻擊增傷
     rubber    橡膠：非穿刺的每一下傷害 -X
     charge    蓄氣：龜派氣功類的蓄力計數
     stunned   昏睡：下個自己回合什麼牌都打不出
     seized    沒收：戰鬥中暫時失效的兵器（B.seized）
*/
import { R, inst } from '../utils.js';
import { B, G } from '../state.js';
import { applyDamage, armor, draw, equippedList, gainQi, heal, junk, log, loseHp } from '../engine/combat.js';
import { cname } from './index.js';

const na = (c, n) => { c.me.st.nextAtk = (c.me.st.nextAtk || 0) + n; };
const crew = (u, n, cap) => { u.st.crew = Math.min(cap, (u.st.crew || 0) + n); log(`${u.name} 身邊的護衛增加到 ${u.st.crew} 個`); };
const steal = (c, n) => {
  if (c.foe.isPlayer) { const s = Math.min(n, G.gold); G.gold -= s; B.stolen += s; log(`${c.me.name} 摸走你 ${s} 銀兩！`); }
  else if (c.me.isPlayer) { G.gold += n; log(`你摸到 ${n} 銀兩`); }
};
const giveHand = (u, ci) => { u.hand.push(ci); if (u.isPlayer) u.battleDeck.push(ci); };
const GADGETS = ['e_zhuqingting', 'e_kongqipao', 'e_renyimen', 'e_shiguangbu'];

export const ENEMY2_CARDS = {
  // 碰瓷大爺
  e_pengci: { name: '碰瓷', type: '反制', text: () => '暗置。對手打出武技時，其失去 4 生命（不吃護甲，攻擊照常）', trap: { trigger: 'attack', fire: t => { loseHp(t.foe, 4); return {}; } } },
  e_aiyou: { name: '哎喲我的腰', type: '身法', ap: 1, text: () => '獲得 8 護甲，回復 3 生命', play: c => { armor(c.me, 8); heal(c.me, 3); } },
  e_laoquan: { name: '老拳', type: '武技', text: () => '造成 4 傷害', play: c => c.atk(4) },
  e_peiqian: { name: '賠錢！', type: '武技', text: () => '造成 2 傷害，從對手口袋訛走 5 銀兩', play: c => { c.atk(2); steal(c, 5); } },
  // 外賣閃送哥
  e_shansong: { name: '閃送', type: '武技', text: () => '造成 3 傷害', play: c => c.atk(3) },
  e_chaoshi: { name: '超時賠付', type: '武技', text: () => '造成 2 傷害，對手下回合少抽 1 張', play: c => { c.atk(2); c.foe.st.drawDown = (c.foe.st.drawDown || 0) + 1; } },
  e_dingdan: { name: '訂單倒計時', type: '身法', ap: 1, text: () => '對手 3 回合後受 8 穿刺傷害（已有倒計時則改為造成 3 傷害）', play: c => { if (c.foe.st.delayed) c.atk(3); else { c.foe.st.delayed = { t: 3, d: 8 }; log('訂單已送出，倒計時開始'); } } },
  e_chaping: { name: '一星差評', type: '反制', text: () => '暗置。對手下一張武技無效', trap: { trigger: 'attack', fire: () => ({ negate: true }) } },
  // 蠟筆小心
  e_pigu: { name: '屁屁舞', type: '武技', text: () => '造成 3 傷害，往對手牌庫塞 1 張【閒言碎語】', play: c => { c.atk(3); junk(c.foe, 'j_xianyan', 1); } },
  e_qingjiao: { name: '青椒不要！', type: '反制', text: () => '暗置。對手下一張武技無效，並往其牌庫塞 1 張【晦氣】', trap: { trigger: 'attack', fire: t => { junk(t.foe, 'j_huiqi', 1); return { negate: true }; } } },
  e_dongganchaoren: { name: '動感超人', type: '神通', qi: 1, text: () => '造成 2 傷害 ×3，下一次攻擊 +2', play: c => { c.atk(2, { hits: 3 }); na(c, 2); } },
  e_yuebing: { name: '巧克力餅乾', type: '吐納', text: () => '回復 3 生命，真氣 +2', play: c => { heal(c.me, 3); gainQi(c.me, 2); } },
  // 多啦B夢
  e_baibaodai: { name: '百寶袋', type: '神通', qi: 1, text: () => '隨機掏出一件道具，直接放進手牌', play: c => { const id = GADGETS[R(GADGETS.length)]; const ci = inst(id); giveHand(c.me, ci); log(`${c.me.name} 從百寶袋掏出了【${cname(ci)}】`, ci); } },
  e_zhuqingting: { name: '竹蜻蜓', type: '身法', text: () => '獲得 6 護甲，抽 1 張。（道具，用完即棄）', exile: true, play: c => { armor(c.me, 6); draw(c.me, 1); } },
  e_kongqipao: { name: '空氣炮', type: '武技', text: () => '造成 9 傷害。（道具，用完即棄）', exile: true, play: c => c.atk(9) },
  e_renyimen: { name: '任意門', type: '身法', text: () => '丟棄對手 1 張手牌，造成 3 穿刺傷害。（道具，用完即棄）', exile: true, play: c => { const h = c.foe.hand; if (h.length) { const x = h.splice(R(h.length), 1)[0]; c.foe.removed.push(x); log(`任意門吞掉了對方的【${cname(x)}】`, x); } c.atk(3, { pierce: true }); } },
  e_shiguangbu: { name: '時光布', type: '吐納', text: () => '回復 7 生命。（道具，用完即棄）', exile: true, play: c => heal(c.me, 7) },
  e_tongluoshao: { name: '銅鑼燒', type: '吐納', text: () => '回復 4 生命，真氣 +1', play: c => { heal(c.me, 4); gainQi(c.me, 1); } },
  e_maoquan: { name: '機器貓拳', type: '武技', text: () => '造成 4 傷害', play: c => c.atk(4) },
  // 李白菜
  e_chuangqian: { name: '床前明月光', type: '神通', qi: 1, text: () => '造成 2 穿刺傷害，對手下回合少抽 1 張', play: c => { c.atk(2, { pierce: true }); c.foe.st.drawDown = (c.foe.st.drawDown || 0) + 1; } },
  e_juoutou: { name: '舉頭望明月', type: '神通', qi: 2, text: () => '吟唱：對手 2 回合後受 9 穿刺傷害（已有吟唱則改為造成 4 傷害）', play: c => { if (c.foe.st.delayed) c.atk(4); else { c.foe.st.delayed = { t: 2, d: 9 }; log('一句詩，要人命'); } } },
  e_jingyesi: { name: '靜夜思', type: '身法', ap: 1, text: () => '獲得 3 護甲，對手下回合行動力 -1（太催眠了）', play: c => { armor(c.me, 3); c.foe.st.apDown = (c.foe.st.apDown || 0) + 1; } },
  e_hejiu: { name: '舉杯邀月', type: '吐納', text: () => '真氣 +3，回復 2 生命', play: c => { gainQi(c.me, 3); heal(c.me, 2); } },
  e_shiyi: { name: '詩意大發', type: '武技', text: () => '造成 5 傷害', play: c => c.atk(5) },
  // 廣場舞大媽團
  e_guangchangwu: { name: '廣場舞', type: '身法', ap: 1, text: () => '護衛 +1（上限 3），獲得 3 護甲', play: c => { crew(c.me, 1, 3); armor(c.me, 3); } },
  e_xiaopingguo: { name: '小蘋果（循環播放）', type: '神通', qi: 1, text: () => '往對手牌庫塞 2 張【閒言碎語】，對手下回合行動力 -1', play: c => { junk(c.foe, 'j_xianyan', 2); c.foe.st.apDown = (c.foe.st.apDown || 0) + 1; } },
  e_dama: { name: '大媽神掌', type: '武技', text: () => '造成 5 傷害', play: c => c.atk(5) },
  e_qiangzuo: { name: '搶座位', type: '武技', text: () => '造成 3 傷害，丟棄對手 1 張手牌', play: c => { c.atk(3); const h = c.foe.hand; if (h.length) { const x = h.splice(R(h.length), 1)[0]; c.foe.removed.push(x); log(`座位被搶了，【${cname(x)}】被擠掉了`, x); } } },
  e_baowenbei: { name: '保溫杯', type: '吐納', text: () => '回復 4 生命，獲得 4 護甲', play: c => { heal(c.me, 4); armor(c.me, 4); } },
  // 柯楠
  e_mazuizhen: { name: '麻醉針', type: '神通', qi: 2, exile: true, text: () => '造成 1 穿刺傷害，對手下個回合昏睡（什麼牌都打不出）。移除', play: c => { c.atk(1, { pierce: true }); c.foe.st.stunned = 1; log(`${c.foe.name} 眼前一黑……`); } },
  e_zhenxiang: { name: '真相只有一個', type: '身法', ap: 1, text: () => '揭穿對手所有暗置的反制牌，每張造成 3 穿刺傷害；沒有暗置則抽 1 張', play: c => { const n = c.foe.traps.length; if (!n) return draw(c.me, 1); c.foe.traps.length = 0; log(`${c.me.name} 揭穿了 ${n} 張暗置牌`); for (let i = 0; i < n; i++) applyDamage(c.me, c.foe, 3, true); } },
  e_tuili: { name: '推理', type: '吐納', text: () => '真氣 +2，抽 1 張', play: c => { gainQi(c.me, 2); draw(c.me, 1); } },
  e_zuqiu: { name: '增強腳力鞋踢足球', type: '武技', text: () => '造成 4 穿刺傷害', play: c => c.atk(4, { pierce: true }) },
  // 鳴門卷
  e_yingfenshen: { name: '影分身之術', type: '神通', qi: 1, text: () => '複製手牌中隨機一張其他牌（用完即棄）', play: c => { const h = c.me.hand; if (!h.length) return log('沒有東西可以分身'); const x = h[R(h.length)], n = inst(x.id, x.up); giveHand(c.me, n); log(`${c.me.name} 分身出一張【${cname(x)}】`, x); } },
  e_luoxuan: { name: '螺旋丸子', type: '神通', qi: 2, text: () => '造成 9 傷害', play: c => c.atk(9) },
  e_kunai: { name: '苦無', type: '武技', text: () => '造成 2 傷害 ×3', play: c => c.atk(2, { hits: 3 }) },
  e_yinshen: { name: '替身術（木頭）', type: '反制', text: () => '暗置。對手下一張武技無效', trap: { trigger: 'attack', fire: () => ({ negate: true }) } },
  e_laimian: { name: '一碗拉麵', type: '吐納', text: () => '回復 5 生命，真氣 +2', play: c => { heal(c.me, 5); gainQi(c.me, 2); } },

  // 問罪使 寒鴉
  e_yayu: { name: '鴉羽連斬', type: '武技', text: () => '造成 4 傷害 ×2', play: c => c.atk(4, { hits: 2 }) },
  e_suolian: { name: '鎖魂鏈', type: '武技', text: () => '造成 8 傷害', play: c => c.atk(8) },
  e_wenzuiyin: { name: '問罪印', type: '神通', qi: 1, text: () => '造成 6 傷害，對手下回合行動力 -1', play: c => { c.atk(6); c.foe.st.apDown = (c.foe.st.apDown || 0) + 1; } },
  e_hanbi: { name: '寒鴉蔽身', type: '身法', ap: 1, text: () => '獲得 9 護甲，真氣 +1', play: c => { armor(c.me, 9); gainQi(c.me, 1); } },
  // 悟飯糰
  e_juqi: { name: '聚氣', type: '吐納', text: () => '蓄氣 +3，真氣 +1', play: c => { c.me.st.charge = (c.me.st.charge || 0) + 3; gainQi(c.me, 1); log(`${c.me.name} 周身氣流翻湧（蓄氣 ${c.me.st.charge}）`); } },
  e_guipai: { name: '龜派氣功', type: '神通', qi: 2, text: () => '消耗全部蓄氣：造成 5 + 蓄氣×2 傷害', play: c => { const q = c.me.st.charge || 0; c.me.st.charge = 0; log(`龜～派～氣～功～（蓄氣 ${q}）`); c.atk(5 + q * 2); } },
  e_wuquan: { name: '悟拳', type: '武技', text: () => '造成 5 傷害', play: c => c.atk(5) },
  e_maodou: { name: '仙豆（其實是毛豆）', type: '吐納', exile: true, text: () => '回復 8 生命。移除', play: c => heal(c.me, 8) },
  // 路肥
  e_xiangpihuojian: { name: '橡皮火箭', type: '武技', text: () => '造成 8 傷害', play: c => c.atk(8) },
  e_gatling: { name: '橡皮機關槍', type: '武技', text: () => '造成 2 傷害 ×5', play: c => c.atk(2, { hits: 5 }) },
  e_tanli: { name: '彈力反擊', type: '反制', text: () => '暗置。對手下一張武技：傷害減半，你獲得等於其傷害的護甲', trap: { trigger: 'attack', fire: () => ({ halve: true, armorFromDmg: true }) } },
  e_roukuai: { name: '大塊肉', type: '吐納', text: () => '回復 6 生命，真氣 +1', play: c => { heal(c.me, 6); gainQi(c.me, 1); } },
  // 奧特慢
  e_guangxian: { name: '殘仙訣・天光', type: '神通', qi: 2, text: () => '造成 12 傷害', play: c => c.atk(12) },
  e_aoquan: { name: '墮仙拳', type: '武技', text: () => '造成 5 傷害', play: c => c.atk(5) },
  e_aotiti: { name: '踏雲踢', type: '武技', text: () => '造成 6 傷害，對手下回合少抽 1 張', play: c => { c.atk(6); c.foe.st.drawDown = (c.foe.st.drawDown || 0) + 1; } },
  e_guangzhao: { name: '護體仙光', type: '身法', ap: 1, text: () => '獲得 6 護甲，真氣 +2', play: c => { armor(c.me, 6); gainQi(c.me, 2); } },
  // 朱朱俠
  e_mianhuatang: { name: '棉花糖', type: '吐納', text: () => '回復 4 生命，獲得 4 護甲', play: c => { heal(c.me, 4); armor(c.me, 4); } },
  e_chaojifeipu: { name: '超級飛撲', type: '武技', text: () => '造成 7 傷害', play: c => c.atk(7) },
  e_youqing: { name: '友情的力量', type: '神通', qi: 1, text: () => '護衛 +1（上限 3），回復 3 生命', play: c => { crew(c.me, 1, 3); heal(c.me, 3); } },
  e_kouhao: { name: '「我是豬豬俠！」', type: '身法', ap: 1, text: () => '下一次攻擊 +5', play: c => na(c, 5) },
  e_zhuduiyou: { name: '豬隊友', type: '武技', text: () => '造成 2 傷害 ×2', play: c => c.atk(2, { hits: 2 }) },
  // 釜頭幫
  e_futou: { name: '釜頭（大鐵鍋）', type: '武技', text: () => '造成 5 傷害', play: c => c.atk(5) },
  e_tiaowu: { name: '整齊的舞步', type: '身法', ap: 1, text: () => '護衛 +1（上限 4），獲得 3 護甲', play: c => { crew(c.me, 1, 4); armor(c.me, 3); } },
  e_xiaodi: { name: '小弟衝鋒', type: '武技', text: () => '造成 2 傷害 ×3', play: c => c.atk(2, { hits: 3 }) },
  e_guogai: { name: '鍋蓋防禦', type: '身法', ap: 1, text: () => '獲得 8 護甲', play: c => armor(c.me, 8) },
  // 啾啾
  e_oula: { name: '歐啦歐啦', type: '武技', text: () => '造成 1 傷害 ×8', play: c => c.atk(1, { hits: 8 }) },
  e_wuda: { name: '無馱無馱', type: '武技', text: () => '造成 5 傷害', play: c => c.atk(5) },
  e_pose: { name: '奇妙站姿', type: '身法', ap: 1, text: () => '獲得 4 護甲，下一次攻擊 +4', play: c => { armor(c.me, 4); na(c, 4); } },
  e_tishen: { name: '替身出擊', type: '神通', qi: 1, text: () => '護衛 +1（上限 3）', play: c => crew(c.me, 1, 3) },
  // 進擊的巨蛋
  e_dandazhuang: { name: '蛋撞', type: '武技', text: () => '造成 6 傷害', play: c => c.atk(6) },
  e_danke: { name: '蛋殼硬化', type: '身法', ap: 1, text: () => '獲得 6 護甲', play: c => armor(c.me, 6) },
  e_judan: { name: '巨蛋踩踏', type: '武技', text: () => '造成 9 傷害', play: c => c.atk(9) },
  // 王多魚
  e_lara: { name: '拉人頭', type: '神通', qi: 1, text: () => '護衛（下線）+1（上限 3）', play: c => crew(c.me, 1, 3) },
  e_xinao: { name: '洗腦', type: '身法', ap: 1, text: () => '往對手牌庫塞 2 張【閒言碎語】，獲得 3 護甲', play: c => { junk(c.foe, 'j_xianyan', 2); armor(c.me, 3); } },
  e_caifu: { name: '財富自由', type: '武技', text: () => '造成 2 傷害，從對手口袋摸走 6 銀兩，回復 3 生命', play: c => { c.atk(2); steal(c, 6); heal(c.me, 3); } },
  e_dabing: { name: '畫大餅', type: '身法', ap: 1, text: () => '獲得 5 護甲，抽 1 張', play: c => { armor(c.me, 5); draw(c.me, 1); } },
  e_chenggongxue: { name: '成功學', type: '武技', text: () => '造成 4 傷害', play: c => c.atk(4) },
  // 城管大叔
  e_mushou: { name: '沒收攤位', type: '身法', ap: 1, text: () => '沒收對手 1 件兵器（本場戰鬥失效）；對手沒有兵器則造成 4 傷害', play: c => {
    const eq = c.foe.isPlayer ? equippedList() : [];
    if (!eq.length) return c.atk(4);
    const x = eq[R(eq.length)].ci; (B.seized = B.seized || []).push(x.uid); log(`【${cname(x)}】被當場沒收！`, x);
  } },
  e_zhuifa: { name: '追趕執法', type: '武技', text: () => '造成 4 傷害，對手下回合行動力 -1', play: c => { c.atk(4); c.foe.st.apDown = (c.foe.st.apDown || 0) + 1; } },
  e_jilu: { name: '執法記錄儀', type: '反制', text: () => '暗置。對手下一張武技無效', trap: { trigger: 'attack', fire: () => ({ negate: true }) } },
  e_fadan: { name: '貼罰單', type: '武技', text: () => '造成 3 傷害，從對手口袋收走 5 銀兩「罰款」', play: c => { c.atk(3); steal(c, 5); } },
  e_fangbaodun: { name: '防暴盾', type: '身法', ap: 1, text: () => '獲得 9 護甲', play: c => armor(c.me, 9) },
  // 趙四少
  e_tongshen: { name: '錢能通神', type: '身法', ap: 1, text: () => '護衛（保鏢）+1（上限 3），獲得 4 護甲', play: c => { crew(c.me, 1, 3); armor(c.me, 4); } },
  e_wodie: { name: '我爹是縣太爺', type: '神通', qi: 2, text: () => '獲得 12 護甲，對手下一張牌無效', play: c => { armor(c.me, 12); c.foe.st.silenced = (c.foe.st.silenced || 0) + 1; } },
  e_shuaibiao: { name: '甩出名錶', type: '武技', text: () => '造成 6 傷害', play: c => c.atk(6) },
  e_baobiao: { name: '保鏢，上！', type: '武技', text: () => '造成 3 傷害 ×3', play: c => c.atk(3, { hits: 3 }) },
  e_chaopiao: { name: '撒鈔票', type: '吐納', text: () => '真氣 +3', play: c => gainQi(c.me, 3) },
  // 寶箱怪
  e_yaoxiang: { name: '咬！', type: '武技', text: () => '造成 6 傷害', play: c => c.atk(6) },
  e_tunjin: { name: '吞金', type: '武技', text: () => '造成 3 傷害，吞掉對手 8 銀兩', play: c => { c.atk(3); steal(c, 8); } },
  e_guanggai: { name: '蓋上蓋子', type: '身法', ap: 1, text: () => '獲得 8 護甲', play: c => armor(c.me, 8) },
  e_shetou: { name: '長舌頭', type: '武技', text: () => '造成 4 傷害，對手下回合少抽 1 張', play: c => { c.atk(4); c.foe.st.drawDown = (c.foe.st.drawDown || 0) + 1; } },
  // 黑風寨大當家
  e_haoling: { name: '號令山寨', type: '身法', ap: 1, text: () => '護衛（嘍囉）+1（上限 2），下一次攻擊 +3', play: c => { crew(c.me, 1, 2); na(c, 3); } },
  e_jiuwan: { name: '豪飲一碗', type: '吐納', text: () => '回復 6 生命，真氣 +2', play: c => { heal(c.me, 6); gainQi(c.me, 2); } },
};
