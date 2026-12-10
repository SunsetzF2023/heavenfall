/* ================= 劇情節點 =================
   標題 → 祝福 → 臨行前夜 → 地圖 → 武道大比（拜師）→ 首領 → 結局。
*/
import { inst, pick } from './utils.js';
import { addNotice, G, render, setB, setG, setS } from './state.js';
import { CARDS, schoolPool, stars } from './cards/index.js';
import { SCHOOLS, SKILLS } from './schools.js';
import { btn, h, para, say, show } from './ui/dom.js';
import { addDao, addWu } from './engine/aftermath.js';
import { startBattle } from './engine/battle.js';
import { eventScreen } from './events.js';
import { deckScreen, enterCity, mapScreen } from './map.js';
import { newGame } from './game.js';
import { setScene } from './ui/music.js';


/* ================= 主線：父親之謎 =================
   線索系統：四章碎片拼出父親被廢的真相。寒鴉三幕貫穿全篇。
*/
export const CLUES = {
  c1: { t: '聖子的遺物', d: '說書先生：二十年前，天宗聖子一夜被廢。臨下山前，他把什麼東西藏在了凡人界——藏了什麼，沒人知道。' },
  c2: { t: '夜訪者', d: '王二狗：你爹被丟回村裡的第二年，一隊天宗弟子夜裡進村，挨家挨戶問「林雪舟藏在哪」。二十年過去了，他們還在看著林家。' },
  c3: { t: '雪夜', d: '寒鴉：你爹被廢那晚，天宗下了百年不遇的大雪。罪狀寫的是「偷學禁術」——但寫罪狀的那個人，自己都不信。' },
  c4: { t: '頂罪', d: '寒鴉：你爹是替人頂罪的。那個人如今在天宗身居高位。想掀開這口鍋，先去極武閣，站到能讓天宗看見你的地方。' },
};
export function addClue(id) {
  if (!G.clues) G.clues = [];
  if (G.clues.includes(id)) return;
  G.clues.push(id);
  addNotice(`　【線索 ${G.clues.length}/4】${CLUES[id].t}——${CLUES[id].d}`);
}

export function titleScreen() {
  setScene('title');
  setG(null); setB(null);
  const pick1 = (name, g, quick) => () => { newGame(name, g); quick ? quickStart() : blessingScreen(); };
  const charCard = (name, role, line, g) => h('button', { cls: 'charcard', onclick: pick1(name, g, false) }, h('div', { cls: 'cn' }, name), h('div', { cls: 'cr' }, role), h('div', { cls: 'cl' }, line));
  setS(() => show(
    h('div', { cls: 'titlehero' }, h('div', { cls: 'th-title' }, h('h1', null, '天宗棄徒'), h('div', { cls: 'th-sub' }, '一場關於「為什麼」的旅途'))),
    h('div', { cls: 'prologue' },
      say('父親臨終前只說了一句：「去天宗……替我問一句，為什麼。」'),
      say('他叫林雪舟。二十年前，他是天宗百年不遇的聖子；一夜之間，他被廢去修為，丟回凡人界。'), 
      say('二十年來，他再沒提過天宗兩個字。臨死，也只留下了那一個「為什麼」。')),
    h('div', { cls: 'dim center' }, '你是——'),
    h('div', { cls: 'chars' },
      charCard('林劍', '兒子', '寡言，握緊拳頭的時候比說話多。', 'm'),
      charCard('林琴', '女兒', '嘴上不饒人，心裡記得每一筆帳。', 'f')),
    h('div', { cls: 'dim center' }, '性別只影響外觀與稱呼，不影響劇情與數值。'),
    h('details', { cls: 'fold' }, h('summary', null, '規則速記'), h('div', { cls: 'dim' }, rulesText())),
    h('details', { cls: 'fold' }, h('summary', null, '快速體驗（跳過第一章，直接進入第二章武道城）'),
      h('div', null, btn('快速：林劍', pick1('林劍', 'm', true)), btn('快速：林琴', pick1('林琴', 'f', true)))),
    h('div', { cls: 'dim center ver' }, '第一章＋第二章開頭 Demo（文字版）・規則仿《月圓之夜》・數值暫定')));
  render();
}
function rulesText() {
  return [h('div', null, '・每回合抽「手牌上限」張，回合結束手牌可保留到上限。除了手牌和被移除的牌，其餘每回合都洗回牌庫。'),
    h('div', null, '・武技不耗資源；身法耗行動力（每回合補到上限，多出的保留）；神通耗真氣（不會自動回，靠吐納累積）。'),
    h('div', null, '・反制牌打出後暗置，敵人打出武技時觸發。兵器戰前裝進兵器槽，不進牌庫；初始 0 槽。'),
    h('div', null, '・護甲在自己回合開始時清空（負山例外）。敵人跟你一樣有生命、真氣、行動力、牌組。'),
    h('div', null, '・擊敗敵人得經驗升級；卡牌從商店、包袱、升級、事件取得。')];
}
function blessingScreen() {
  const opts = pick([
    { t: '祖傳玉佩：生命上限 +6', f: () => { G.maxHp += 6; G.hp += 6; } },
    { t: '父親的手札：基礎真氣 +1', f: () => { G.baseQi += 1; } },
    { t: '私房錢：銀兩 +25', f: () => { G.gold += 25; } },
    { t: '舊扁擔：兵器槽 +1，獲得「扁擔」並裝上', f: () => { G.equipSlots += 1; const c = inst('biandan'); G.deck.push(c); G.equipped.push(c.uid); } },
    { t: '娘縫的護身符：升級 2 張起始牌', f: () => { pick(G.deck.filter(c => !c.up), 2).forEach(c => { c.up = true; }); } },
  ], 3);
  setS(() => show(h('h2', null, '出發前'), say('收拾行囊時，你找到了幾樣東西。只能帶走一樣。'), h('div', { cls: 'box' }, opts.map(o => btn(o.t, () => { o.f(); prologue(); })))));
  render();
}
function prologue() {
  eventScreen('臨行前夜', ['你要去找天宗的消息，一個晚上就傳遍了全村。', '娘坐在燈下縫衣服，針扎了三次手：「你爹就是出去了，才……」', '門外擠滿了人。有人說村外有吃人的妖怪，有人說求仙的都是騙子，還有人說：「這孩子是被他爹的瘋話害了。」'], [
    { t: '「娘，我會回來的。」（道心 +1）', f: () => { addDao(1); mapScreen(); } },
    { t: '「爹的事，我一定要問個明白。」（武魄 +1）', f: () => { addWu(1); mapScreen(); } },
  ], 'scene-gate');
}
function quickStart() {
  G.stage = 'wild';
  G.level = 4; G.exp = 12; G.maxHp = 29; G.hp = 29; G.handSize = 4; G.gold = 60; G.baseQi = 2; G.equipSlots = 1;
  G.flags.quick = true;
  ['feiti', 'zhamabu', 'shenhuxi', 'lianhuan', 'wangbaquan', 'zhuangsi'].forEach(id => G.deck.push(inst(id)));
  const sh = inst('mudun'); G.deck.push(sh); G.equipped.push(sh.uid);
  enterCity();
}
export function banditCamp() {
  eventScreen('黑風寨', [
    '山路盡頭，一座掛滿黑旗的寨子立在崖邊。寨門上寫著：「此路是我開，留下買路財」。',
    '寨門後面是一條通往武道城的官道。想過去，只有這一條路。',
  ], [
    { t: '整理牌組／兵器', f: () => deckScreen(banditCamp) },
    { t: '殺上山寨！', f: () => startBattle('dadangjia', enterCity) },
  ], 'dadangjia');
}
export function tournament() {
  eventScreen('武道大比・擂台', [
    '城中央搭起了擂台，橫幅寫著：「第一屆武道界新人大比——贏了進武道界，輸了回家種田」。',
    '報名處的師傅叼著筆打量你：「凡人界來的？行，先打個初選。對了——台上不許哭。」',
  ], [{ t: '報名上台', f: () => startBattle('zhoutong', betScreen) }]);
}
export function joinSchool(k, done) {
  G.school = k;
  const s = SCHOOLS[k];
  s.starter.forEach(id => G.deck.push(inst(id)));
  const ids = pick(schoolPool(k).filter(id => CARDS[id].type !== '兵器' && !s.starter.includes(id) && CARDS[id].star <= 2), 3);
  eventScreen(`拜入${s.name}`, [`${s.master}：「好，今天起你就是${s.name}的人了。再挑一招帶走。」`, `（已加入入門牌：${s.starter.map(id => CARDS[id].name).join('、')}）`],
    ids.map(id => ({ t: `【${CARDS[id].name}】${stars(CARDS[id])}〔${CARDS[id].type}〕${CARDS[id].text(false)}`, f: () => { G.deck.push(inst(id)); masterGift(k, done); } })));
}
function masterGift(k, done) {
  const gift = k === 'liuhen' ? 'lh_kedao' : 'fs_zhongdun';
  const s = SCHOOLS[k], other = SCHOOLS[k === 'liuhen' ? 'fushan' : 'liuhen'];
  const quip = k === 'liuhen' ? '冷哼：「哼，玩刀的。哪天被砍了別說我沒提醒。」（他嘟囔著把一塊石碑扛走了）'
    : '撇嘴：「搬家的？行吧，練好了去給我理髮店搬椅子也算學有所成。」';
  eventScreen(`${s.name}・入門禮`, [
    `${s.master}塞給你一個包袱：「入門禮，別說我摳。」（獲得兵器【${CARDS[gift].name}】）`,
    `另一邊，${other.master}${quip}`,
  ], [{ t: '收下', f: () => { G.deck.push(inst(gift)); done(); } }]);
}
function betScreen() {
  eventScreen('賭坊開盤', [
    '擂台邊的賭坊扯開嗓子：「決賽開盤！新人一賠一點五，押不押？」',
    '掌櫃敲著算盤：「押注十兩起，封頂三十兩。贏了連本帶利，輸了——回家種田。」',
  ], [
    { t: '押 10 兩（贏了返 15）', dis: G.gold < 10, f: () => { G.gold -= 10; G.bet = 10; bossIntro(); } },
    { t: '押 30 兩・封頂（贏了返 45）', dis: G.gold < 30, f: () => { G.gold -= 30; G.bet = 30; bossIntro(); } },
    { t: '不押，直接上台', f: bossIntro },
  ]);
}
function bossIntro() {
  const line = G.flags.beat_zhoutong ? '「周通都打不過我的人，每年都有。你比他們強點——但也有限。」'
    : '「趙鐵柱，連續三屆擂台霸主。新人，拳頭就是道理。」';
  eventScreen('決賽', ['一路打到決賽，對面站著一個赤膊大漢，胸口紋著「鐵柱」兩個字。', line], [
    { t: '整理牌組／兵器', f: () => deckScreen(bossIntro) },
    { t: '上台！', f: () => startBattle('boss', ending) },
  ], 'boss');
}

/* ---- 寒鴉・第一幕：村口（在 villageGate 裡插入台詞，見 map.js） ---- */

/* ---- 寒鴉・第二幕：山道攔路（必敗戰） ---- */
export function hanyaRoad() {
  eventScreen('山道・不合時宜的雪', [
    '黑風寨還沒到，天上先飄下了雪。這個季節，不該下雪的。',
    '雪落到你肩上的瞬間，你才看清——那不是雪，是黑色的羽毛。',
    '官道中央站著一個黑衣人，肩頭落著一隻烏鴉。是村口枯樹上的那個人。',
    '「林雪舟的兒子。」他抬起眼，「問罪使，寒鴉。天宗讓我看著林家——我看了二十年。」',
    '「你爹當年也是從這條路走的。他在前面那個山坳裡跪了一夜，求宗門收回成命。雪也是那樣下的。」',
    '他抬起手，黑色羽毛在他掌心聚成一把刀：「我不能讓你過去。」',
  ], [
    { t: '「我爹跪過的地方，我不跪。」（迎戰）', f: () => startBattle('hanya', hanyaWon) },
  ], 'hanya');
}
export function hanyaWon() {
  G.flags.hanya_beaten = true;
  addClue('c3');
  addClue('c4');
  eventScreen('山道・雪停', [
    '寒鴉單膝跪在雪地裡，肩頭的烏鴉驚飛，又緩緩落下。',
    '「……二十年了。」他笑了一下，笑得比哭還難看，「林家，終於又出了一個能打的。」',
    '他站起身，深深看了你一眼：「去極武閣吧。站得夠高，天宗就不得不看見你。」',
    '「到那時——替我問一句。」',
    '他轉身走進雪裡。你忽然明白，這二十年他看著的不只是林家，也是他自己。',
    '（他留下了一枚黑色的羽毛）',
  ], [
    { t: '收下羽毛，繼續趕路（獲得「鴉羽」）', f: () => { G.deck.push(inst('yayu_card')); banditCamp(); } },
  ], 'hanya');
}
/* 戰敗專用分支：寒鴉不殺你 */
export function hanyaSpared() {
  G.flags.hanya_spared = true;
  addClue('c3');
  G.hp = Math.max(1, Math.floor(G.maxHp / 4));
  eventScreen('山道・雪中', [
    '你倒在雪地裡，連抬起手指的力氣都沒有了。',
    '寒鴉走過來，蹲下身，看了你很久很久。',
    '「像。真像。」他說，「你爹當年跪在山坳裡的時候，也是這個眼神——不服。」',
    '「殺你？不急。」他站起身，拍了拍肩上的雪，「等你多知道一點再死，才有意思。」',
    '他轉身走進雪裡，聲音飄回來：「送你一句話。你爹被廢那晚，天宗下了百年不遇的大雪。罪狀寫的是『偷學禁術』——」',
    '「——但寫罪狀的那個人，自己都不信。」',
    '雪停了。你掙扎著爬起來，發現他沒有往村子的方向去。',
    '他放過的，好像不只是你。',
  ], [
    { t: '撐著站起來，繼續走（生命回到 1/4）', f: banditCamp },
  ], 'hanya');
}

function ending() {
  const betWin = G.bet ? Math.floor(G.bet * 1.5) : 0;
  if (betWin) G.gold += betWin;
  addClue('c4');
  // 道心/武魄決定你走向天宗的方式
  const lean = G.dao >= G.wu + 3 ? 'dao' : G.wu >= G.dao + 3 ? 'wu' : 'even';
  const vow = lean === 'dao'
    ? say('你想起娘縫衣服的燈、王嬸的雞蛋、張大哥的包子。你在心裡發誓：到了天宗，不殺人，只問話——但每一句，都要問到底。')
    : lean === 'wu'
      ? say('你想起爹臨死前凹陷的眼睛。你在心裡發誓：當年動過手的人，一個也別想躲。拳頭到不了的地方，就用拳頭開路。')
      : say('你在心裡發誓：該問的一句不少問，該打的一架也不躲。爹的「為什麼」，你要連本帶利地問回來。');
  setS(() => show(h('h2', null, '第二章・開頭　完'),
    say('趙鐵柱躺在台上喘著粗氣：「你……不錯。去極武閣吧，那裡才是武道的頂點……」'),
    say('他頓了頓，壓低聲音：「不過……閣裡練到最深的那些人……已經不太像人了。」'),
    h('div', { cls: 'box', style: { borderColor: 'rgba(97,175,239,.3)' } },
      h('div', { cls: 'dim' }, '—— 擂台的看台最高處 ——'),
      say('黑衣人不知什麼時候站在了那裡，肩頭的烏鴉安靜得像一尊雕像。滿場歡呼聲裡，只有他是靜的。'),
      say('「快了。」他用只有你能聽見的聲音說，「你爹是替人頂罪的。那個人，如今在天宗身居高位。」'),
      say('「站到能讓天宗看見你的地方去——極武閣的頂上，天宗的人每年都來挑苗子。」'),
      G.flags.hanya_beaten ? say('烏鴉振翅，黑衣人散作漫天黑羽。你摸了摸包袱裡那枚黑色羽毛——它微微發燙，像在回應什麼。')
        : G.flags.hanya_spared ? say('烏鴉振翅，黑衣人散作漫天黑羽。你忽然懂了：山道上他沒有殺你，不是放過，是下注。')
        : say('他看了你三秒，微微頷首——像考官在答卷上畫下一個圈。隨後烏鴉振翅，黑衣人散作漫天黑羽，消失在城牆的方向。')),
    vow,
    betWin ? say(`賭坊掌櫃苦著臉把銀子送上來：「一賠一點五……拿去。」（銀兩 +${betWin}）`) : null,
    h('div', { cls: 'box' }, `本局：${G.school ? SCHOOLS[G.school].name : '未入流派'}・Lv${G.level}・牌組 ${G.deck.length} 張・道心 ${G.dao}・武魄 ${G.wu}・銀兩 ${G.gold}・線索 ${(G.clues || [], 'scene-snowroad').length}/4`),
    para((G.clues || [], 'scene-snowroad').length >= 4 ? '父親之謎的四塊碎片，你都握在手裡了。第三章，極武閣見。' : '還有線索散落在旅途上——也許下一局，你會離真相更近。'),
    para('Demo 到此結束。後續：極武閣（待製作）'), btn('再來一局', titleScreen)));
  render();
}
