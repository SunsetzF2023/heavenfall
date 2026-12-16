/* ================= 旅途頁（擴充）：寶箱・寶箱怪・商人・黑心商人・賭坊・神秘事件・城裡人物・流派師父 =================
   全部以 go(done) 形式註冊到 PAGES（map.js 末尾合併）。
   注意：此檔頂層不可呼叫其他模組（模組間有循環引用，只能在函式執行時才用）。
*/
import { inst, pick, R } from './utils.js';
import { CFG } from './config.js';
import { G, hero, render, setNotice, setS } from './state.js';
import { CARDS, RARE_POOL, cardPool, cname, stars } from './cards/index.js';
import { SCHOOLS } from './schools.js';
import { btn, cardBox, h, say, show } from './ui/dom.js';
import { startBattle } from './engine/battle.js';
import { addDao, addWu } from './engine/aftermath.js';
import { eventScreen } from './events.js';
import { mapScreen, pickCardScreen } from './map.js';
import { joinSchool } from './story.js';
import { PERKS, addPerk, chooseCardScreen, gearPool, randomGear, randomPerk } from './growth.js';

const ok = done => [{ t: '收下', f: done }];
const hurt = n => { G.hp = Math.max(1, G.hp - n); };
const healHp = n => { G.hp = Math.min(G.maxHp, G.hp + Math.round(n * (G.healMult || 1))); };
const give = id => { G.deck.push(inst(id)); return CARDS[id]; };
const cardLine = id => `【${CARDS[id].name}】${stars(CARDS[id])}〔${CARDS[id].type}〕${CARDS[id].text(false)}`;
const fight = (key, name, kind, desc) => ({ name, kind, desc, go: done => startBattle(key, done) });

/* 戰利品／寶箱獎勵（隨機） */
export function treasure(done, title = '寶箱') {
  const r = R(100), ch2 = G.chapter >= 2;
  if (r < 30) { const g = 20 + R(21); G.gold += g; return eventScreen(title, [`箱底堆著一小堆銀子。（銀兩 +${g}）`], ok(done), 'scene-chest'); }
  if (r < 55) return chooseCardScreen(title, ['箱子裡躺著幾本拳譜，只能挑一本。'], pick(cardPool().filter(id => CARDS[id].type !== '兵器'), 3), done);
  if (r < 75) { const id = randomGear(ch2 ? 2 : 1); give(id); return eventScreen(title, [`一件兵器靜靜躺在綢布上：${cardLine(id)}`], ok(done), 'scene-chest'); }
  if (r < 88) { const id = randomPerk(); if (id) { addPerk(id); return eventScreen(title, [`箱子裡是一本心法。（天賦【${PERKS[id].name}】${PERKS[id].text}）`], ok(done), 'scene-chest'); } }
  if (ch2) return chooseCardScreen(title, ['箱底壓著一個錦盒，裡面是珍藏的絕學。'], pick(RARE_POOL, 3), done);
  return chooseCardScreen(title, ['箱底壓著一個錦盒，裡面是珍藏的絕學。'], pick(cardPool().filter(id => CARDS[id].star === 2 && CARDS[id].type !== '兵器'), 3), done);
}
function openChest(done, safe) {
  const r = R(100);
  if (!safe && r < 18) return eventScreen('寶箱怪！', ['箱蓋猛地彈開，裡面伸出一條長滿倒刺的舌頭！'], [{ t: '拔刀！', f: () => startBattle('mimic', () => treasure(done, '寶箱怪的肚子')) }], 'mimic');
  if (!safe && r < 36) { hurt(6); return eventScreen('暗箭！', ['撬開的瞬間，箱子裡射出一排暗箭。（生命 -6，但箱子還是你的）'], [{ t: '忍痛翻翻', f: () => treasure(done) }], 'scene-chest'); }
  treasure(done);
}

/* 神秘事件 */
const MYSTERY = [
  done => eventScreen('路邊老乞丐', ['一個破碗伸到你面前。「行行好……」'], [
    { t: '給他 5 銀兩', dis: G.gold < 5, f: () => { G.gold -= 5; if (R(100) < 70) { const id = pick(cardPool().filter(i => CARDS[i].type !== '兵器'), 1)[0]; give(id); setNotice(`他悄悄塞給你一本破書：【${CARDS[id].name}】`); } else setNotice('他罵了句「才五兩」，一溜煙跑了。'); done(); } },
    { t: '無視他走開（武魄 +1）', f: () => { addWu(1); done(); } },
  ], 'beggar'),
  done => eventScreen('古井', ['一口長滿青苔的古井，井沿刻著「誠心許願」。'], [
    { t: '投 3 銀兩許願', dis: G.gold < 3, f: () => { G.gold -= 3; const r = R(100); if (r < 35) { const id = randomPerk(); if (id) { addPerk(id); setNotice(`井水泛起金光：天賦【${PERKS[id].name}】`); } } else if (r < 70) { G.gold += 12; setNotice('井裡蹦出一串銅錢：銀兩 +12'); } else setNotice('一隻青蛙叫了一聲，沒有然後。'); done(); } },
    { t: '偷井裡的銅錢（銀兩 +6，生命 -3）', f: () => { G.gold += 6; hurt(3); done(); } },
    { t: '離開', f: done },
  ], 'scene-well'),
  done => eventScreen('神祕丹爐', ['路邊廢棄的道觀裡，丹爐還燙著，爐底剩著一顆藥丸。'], [
    { t: '吞下去！', f: () => { const r = R(100); if (r < 40) { G.maxHp += 5; healHp(5); setNotice('丹田暖洋洋：生命上限 +5'); } else if (r < 75) { hurt(5); setNotice('是巴豆。（生命 -5）'); } else { const c = pick(G.deck.filter(x => !x.up), 1)[0]; if (c) { c.up = true; setNotice(`頓悟：【${cname(c)}】升級了`); } } done(); } },
    { t: '不碰，來路不明', f: done },
  ], 'scene-furnace'),
  done => eventScreen('迷路的書生', ['「這位少俠，請問武道城往哪走？我已經繞了三天了。」'], [
    { t: '帶他一程', f: () => chooseCardScreen('書生的謝禮', ['書生從書箱裡抽出幾頁手抄本：「聊表謝意。」'], pick(cardPool().filter(id => CARDS[id].type !== '兵器'), 3), done) },
    { t: '收他 10 銀兩當路費（武魄 +1）', f: () => { G.gold += 10; addWu(1); done(); } },
  ], 'shusheng'),
  done => eventScreen('賣身葬父', ['路邊跪著一個人，面前的白布寫著「賣身葬父」。你看了半天，覺得他爹看起來比他壯。'], [
    { t: '給他 15 銀兩', dis: G.gold < 15, f: () => { G.gold -= 15; if (R(100) < 50) { const id = give(randomGear(G.chapter >= 2 ? 2 : 1)); setNotice(`原來他是丐幫弟子，感激地贈你【${id.name}】`); } else setNotice('他笑著起身，拍了拍膝蓋上的灰，轉眼不見了。'); done(); } },
    { t: '當場揭穿他（武魄 +1，他慌亂中掉出 8 銀兩）', f: () => { addWu(1); G.gold += 8; done(); } },
    { t: '離開', f: done },
  ]),
  done => eventScreen('打翻的酒壇', ['一壇陳年老酒摔在路邊，酒香撲鼻，還剩半壇。'], [
    { t: '喝一口（回復 8 生命）', f: () => { healHp(8); done(); } },
    { t: '把酒壺灌滿（獲得「乾杯」）', f: () => { give('ganbei'); done(); } },
  ], 'scene-wine'),
  done => { const right = R(3), ans = ['窮', '死', '沒武功'];
    eventScreen('會說話的石頭', ['路中央有塊石頭突然開口：「答對了有賞，答錯了……你會知道的。人這輩子，最怕什麼？」'],
      ans.map((a, i) => ({ t: a, f: () => { if (i === right) { const id = randomPerk(); if (id) { addPerk(id); setNotice(`石頭點點頭：「悟性不錯。」（天賦【${PERKS[id].name}】）`); } else { G.gold += 20; setNotice('石頭吐出 20 銀兩。'); } } else { hurt(3); setNotice('石頭朝你腦門彈了一顆石子。（生命 -3）'); } done(); } }))); },
  done => eventScreen('流浪貓', ['一隻瘦貓蹲在牆頭，一直盯著你的包袱。'], [
    { t: '餵它 3 銀兩的小魚乾', dis: G.gold < 3, f: () => { G.gold -= 3; G.gold += 15; setNotice('貓叼來一枚玉珮（你當掉了）：銀兩 +15'); done(); } },
    { t: '摸摸它（道心 +1）', f: () => { addDao(1); done(); } },
  ], 'cat'),
];

/* 賭坊：猜大小 */
function casino(done, msg) {
  const play = (big, n) => () => {
    const dice = [1, 2, 3].map(() => 1 + R(6)), sum = dice.reduce((a, b) => a + b, 0), triple = dice[0] === dice[1] && dice[1] === dice[2];
    G.gold -= n; const win = !triple && (big ? sum >= 11 : sum <= 10); if (win) G.gold += n * 2;
    casino(done, `骰子：${dice.join('、')}（${sum} 點${triple ? '，豹子莊家通殺' : sum >= 11 ? '，大' : '，小'}）——${win ? `你贏了 ${n} 銀兩！` : `你輸了 ${n} 銀兩。`}`);
  };
  eventScreen('賭坊', [msg || '「大——小——買定離手！三顆骰子，豹子通殺！」', `（你身上有 ${G.gold} 銀兩）`], [
    { t: '押「大」10 兩', dis: G.gold < 10, f: play(true, 10) }, { t: '押「小」10 兩', dis: G.gold < 10, f: play(false, 10) },
    { t: '押「大」30 兩', dis: G.gold < 30, f: play(true, 30) }, { t: '押「小」30 兩', dis: G.gold < 30, f: play(false, 30) },
    { t: '見好就收', f: done },
  ], 'scene-gamble');
}

/* 商隊：多品項商店 */
function caravan(done) {
  const stock = pick(cardPool(), 3).map(id => ({ id, p: CFG.price[CARDS[id].star] }));
  stock.push({ id: pick(gearPool(G.chapter >= 2 ? 2 : 1), 1)[0], p: 0 });
  stock[3].p = CFG.price[CARDS[stock[3].id].star] + 4;
  stock.push({ id: 'jinchuang', p: 10 });
  const perk = randomPerk();
  setS(() => show(h('h2', null, '大商隊'), say('「各位客官！從西域到江南，什麼都有！」'),
    h('div', { cls: 'box' }, stock.map(s => cardBox(inst(s.id), () => { G.gold -= s.p; s.sold = true; G.deck.push(inst(s.id)); render(); }, s.sold || G.gold < s.p, s.sold ? '［已售］' : `${s.p}兩・`))),
    perk ? h('div', { cls: 'box' }, btn(`天賦【${PERKS[perk].name}】${PERKS[perk].text}（45 兩）`, () => { G.gold -= 45; addPerk(perk); stock.perkSold = true; render(); }, stock.perkSold || G.gold < 45)) : null,
    btn('離開', done)));
  render();
}

/* 黑心商人 */
function blackMerchant(done) {
  const rare = pick(RARE_POOL.concat(['e_xiangshang']), 1)[0], price = 30;
  const rest = (title, lines) => eventScreen(title, lines, [{ t: '繼續（黑心商人還在笑）', f: () => blackMerchant(done) }, { t: '離開', f: done }]);
  eventScreen('黑心商人', ['「噓——小聲點。我這兒的貨，別處買不到。」', '他壓低斗笠，雙手攏在袖子裡。每樣東西都標著價，也都藏著一點「小小的代價」。'], [
    { t: `買下 ${cardLine(rare)}（${price} 兩，附贈 1 張【欠條】）`, dis: G.gold < price, f: () => { G.gold -= price; give(rare); give('j_zhaimao'); setNotice(`買下了【${CARDS[rare].name}】，順便簽了張欠條。`); done(); } },
    { t: '獻血：生命 -6，換 35 銀兩（至少剩 1 點生命）', dis: G.hp <= 7, f: () => { hurt(6); G.gold += 35; rest('成交', ['他數出銀子，順手把你的血收進一個小瓶子裡。'], 'blackmerchant'); } },
    { t: '來路不明的兵器（25 兩，一半是真貨）', dis: G.gold < 25, f: () => { G.gold -= 25; if (R(2)) { const id = give(randomGear(G.chapter >= 2 ? 3 : 1)); rest('開箱', [`紙包裡是一件真貨：【${id.name}】`]); } else { give('zhanlipin'); rest('開箱', ['紙包裡是一塊破布。「做生意嘛，有賺有賠。」']); } } },
    { t: '賣一張牌給他（只給你半價）', f: () => pickCardScreen('黑心商人・收購', '賣掉一張牌（星數×5 銀兩，兵器也行）', () => G.deck, 0, ci => { G.gold += Math.max(2, (CARDS[ci.id].star || 1) * 5); if (G.equipped.includes(ci.uid)) G.equipped = G.equipped.filter(x => x !== ci.uid); G.deck = G.deck.filter(c => c !== ci); setNotice(`賣掉了【${cname(ci)}】`); }, done) },
    { t: '轉身離開', f: done },
  ]);
}

/* 流派師父：非強制，條件達成才肯收徒 */
function master(k) {
  return done => {
    const s = SCHOOLS[k];
    if (G.school) return eventScreen(`${s.master}`, [`${s.master}瞥了你一眼：「你已經有師門了。不過……喝茶嗎？」`], [{ t: '陪他喝杯茶（回復 5 生命）', f: () => { healHp(5); done(); } }, { t: '告辭', f: done }]);
    const pass = s.unlock.check();
    const lines = [`${s.master}：${s.masterSay}`, `〔${s.name}〕${s.motto}`, `流派被動：${s.passive}`, `收徒條件：${s.unlock.text}（${pass ? '你已達成' : '你還沒達成'}）`];
    const opts = [];
    if (pass) opts.push({ t: `拜入${s.name}`, f: () => joinSchool(k, done) });
    else opts.push({ t: `走後門：塞 80 銀兩給${s.master}`, dis: G.gold < 80, f: () => { G.gold -= 80; joinSchool(k, done); } });
    opts.push({ t: '再想想（不翻頁，可稍後回來）', f: mapScreen }, { t: '不入流派，離開（這一頁會翻掉）', f: done });
    eventScreen(`${s.name}・${s.master}`, lines, opts);
  };
}

export const PAGES2 = {
  chest: { name: '寶箱', kind: '寶物', desc: '路邊一只木箱，沒上鎖，上面有抓痕。', go: done => eventScreen('寶箱', ['一只沒上鎖的木箱靜靜擺在路中央，蓋子上有幾道新鮮的抓痕。', '你的直覺說：太順利了。'], [
    { t: '直接撬開（有風險）', f: () => openChest(done, false) },
    { t: '花 10 銀兩請開鎖匠（安全）', dis: G.gold < 10, f: () => { G.gold -= 10; openChest(done, true); } },
    { t: '繞開走', f: done },
  ]) },
  mimicbox: { name: '可疑的箱子', kind: '精英', desc: '一個箱子在動。', go: done => eventScreen('可疑的箱子', ['路邊的箱子正在……呼吸。', '你悄悄走近，箱蓋縫裡冒出一縷口水。'], [{ t: '打開看看', f: () => startBattle('mimic', () => treasure(done, '寶箱怪的肚子')) }, { t: '悄悄繞開', f: done }]) },
  mystery: { name: '？', kind: '奇遇', desc: '說不清是什麼，但就是想去看看。', go: done => pick(MYSTERY, 1)[0](done) },
  blackmerchant: { name: '黑心商人', kind: '商店', desc: '斗笠壓得很低，笑聲很低。', go: done => blackMerchant(done) },
  caravan: { name: '大商隊', kind: '商店', desc: '駱駝隊和馬車排成一長串。', go: done => caravan(done) },
  casino: { name: '賭坊', kind: '賭局', desc: '門口骰子聲嘩啦嘩啦。', go: done => casino(done) },
  clinic: { name: '醫館', kind: '設施', desc: '藥香味和老大夫的嘆氣聲。', go: done => eventScreen('醫館', ['老大夫捋著鬍子：「年輕人，氣血兩虧，印堂發……算了，我看誰印堂都發黑。」'], [
    { t: '號脈抓藥（20 銀兩，回復全部生命）', dis: G.gold < 20 || G.hp >= G.maxHp, f: () => { G.gold -= 20; G.hp = G.maxHp; done(); } },
    { t: '驅邪化債（10 銀兩，移除牌組裡所有雜念牌）', dis: G.gold < 10 || !G.deck.some(c => CARDS[c.id].type === '雜念' || c.id.startsWith('j_')), f: () => { G.gold -= 10; G.deck = G.deck.filter(c => !(CARDS[c.id].type === '雜念' || c.id.startsWith('j_'))); setNotice('晦氣一掃而空。'); done(); } },
    { t: '調養進補（35 銀兩，生命上限 +4）', dis: G.gold < 35, f: () => { G.gold -= 35; G.maxHp += 4; G.hp += 4; done(); } },
    { t: '離開', f: done },
  ]) },
  pawn: { name: '當鋪', kind: '設施', desc: '櫃檯高得要踮腳。', go: done => pickCardScreen('當鋪', '當掉一張牌換銀兩（★1:3 / ★2:8 / ★3:14）', () => G.deck, 0, ci => { G.gold += [3, 3, 8, 14][CARDS[ci.id].star || 1]; if (G.equipped.includes(ci.uid)) G.equipped = G.equipped.filter(x => x !== ci.uid); G.deck = G.deck.filter(c => c !== ci); setNotice(`當掉了【${cname(ci)}】`); }, done) },
  gongzi: { name: '風流公子', kind: '人物', desc: '搖著摺扇，攔在路中間。', go: done => eventScreen('風流公子', [`「這位${hero()}，本公子與人打了個賭——能不能請你站著別動，讓我家護院打三拳？」`, '他身後的護院正在活動手腕，發出的聲音像在掰核桃。'], [
    { t: '站著讓他打（生命 -5，銀兩 +25）', dis: G.hp <= 5, f: () => { hurt(5); G.gold += 25; done(); } },
    { t: '「公子，不如你先站好？」（和他打一場）', f: () => startBattle('libai', done) },
    { t: '禮貌拒絕', f: done },
  ]) },
  rumor: { name: '說書人', kind: '人物', desc: '一群人圍著聽書。', go: done => eventScreen('說書人', ['醒木一拍：「話說這武道城，有兩位師父最是有名——一個開理髮店的，一個開搬家公司的。」', '「理髮的說：『快，才是真本事。』搬家的說：『扛得住，才是真功夫。』但想入門，得先看你有沒有那個底子——」'], [
    { t: '細聽門道（道心 +1）', f: () => { addDao(1); setNotice(`留痕：${SCHOOLS.liuhen.unlock.text}　負山：${SCHOOLS.fushan.unlock.text}`); done(); } },
    { t: '丟 2 銀兩打賞，再聽一段（升級 1 張牌）', dis: G.gold < 2, f: () => { G.gold -= 2; const c = pick(G.deck.filter(x => !x.up), 1)[0]; if (c) { c.up = true; setNotice(`聽著聽著悟了：【${cname(c)}】升級了`); } done(); } },
  ]) },
  streetperf: { name: '街頭賣藝', kind: '奇遇', desc: '鑼聲咚咚，圍了一圈人。', go: done => eventScreen('街頭賣藝', ['一個赤膊漢子正在胸口碎大石。大石很大，錘子也很大，人群很興奮。'], [
    { t: '丟 2 銀兩打賞', dis: G.gold < 2, f: () => { G.gold -= 2; if (R(2)) { const id = give(pick(cardPool().filter(i => CARDS[i].type !== '兵器' && CARDS[i].star === 1), 1)[0]); setNotice(`他教了你一手：【${id.name}】`); } else setNotice('他說了聲謝，繼續碎石頭。'); done(); } },
    { t: '上去換他的位置（生命 -3，武魄 +1）', dis: G.hp <= 3, f: () => { hurt(3); addWu(1); done(); } },
    { t: '看完就走', f: done },
  ]) },
  masterliu: { name: '蘇小刀理髮店', kind: '流派', desc: '門口掛著「一剪沒」的招牌。', go: master('liuhen') },
  masterfu: { name: '石敢當搬家公司', kind: '流派', desc: '門口停著一台扛了一半的鋼琴。', go: master('fushan') },
  spring2: { name: '溫泉', kind: '設施', desc: '城外的露天溫泉。', go: done => eventScreen('溫泉', ['熱氣蒸騰，隔壁傳來有人唱歌的聲音。'], [{ t: '泡一泡（回復 8 生命）', f: () => { healHp(8); done(); } }, { t: '離開', f: done }]) },
  // 第二章戰鬥頁
  pengci: fight('pengci', '碰瓷大爺', '戰鬥', '躺在路中央，眼睛偷偷睜著一條縫。'),
  waimai: fight('waimai', '鏢師 阿速', '戰鬥', '一面鏢旗飛得比人還快。'),
  xiaoxin: fight('xiaoxin', '頑童 狗剩', '戰鬥', '街角有個半大孩子衝你扮鬼臉。'),
  dingdang: fight('dingdang', '百寶商人 祁百寶', '戰鬥', '一個腰掛舊褡褳的商人衝你招手。'),
  libai: fight('libai', '詩仙公子 李白菜', '戰鬥', '搖著摺扇，嘴裡念念有詞。'),
  zhubao: fight('zhubao', '廣場舞大媽團', '戰鬥', '遠處傳來「小蘋果」的前奏。'),
  kenan: fight('kenan', '神捕 燕追', '戰鬥', '一個挎刀的男人正在盯著你看，像在看卷宗。'),
  mingmen: fight('mingmen', '傀影 無面', '戰鬥', '巷口的陰影裡，立著一個戴空白面具的人影。'),
  lufei: fight('lufei', '賣藝人 軟骨張', '戰鬥', '銅鑼聲裡，一條手臂飛出去三丈遠。'),
  zhuzhuxia: fight('zhuzhuxia', '義結三小俠', '戰鬥', '三個半大孩子排成一排，舉著木劍和棉花糖。'),
  wangdoo: fight('wangdoo', '傳銷頭子 王多魚', '戰鬥', '「朋友，想不想躺著賺錢？」'),
  jojo: fight('jojo', '武魂師 蕭無形', '戰鬥', '他身後的空氣扭曲著，隱約是個人形。'),
  wufan: fight('wufan', '瘋拳 葛狂', '精英', '一個眼睛赤紅的壯漢，逢人便喊「再來」。'),
  aoteman: fight('aoteman', '奧特慢（限時三回合）', '精英', '胸口的燈在閃。'),
  baidan: fight('baidan', '城門巨蛋', '精英', '一顆比城門還高的蛋，殼上寫著「禁止敲擊」。'),
  chengguan: fight('chengguan', '城管大叔', '精英', '「兵器不許擺攤！」'),
  shaoye: fight('shaoye', '紈絝少爺 趙四少', '精英', '身後跟著兩個保鏢的錦衣少年。'),
};
