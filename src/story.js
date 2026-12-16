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
import { ATTRS, BACKGROUNDS } from './backgrounds.js';
import { randomName } from './names.js';


/* ================= 主線：父親之謎 =================
   線索系統：四章碎片拼出父親被廢的真相。寒鴉三幕貫穿全篇。
*/
export const CLUES = {
  c1: { t: '聖子的遺物', d: '說書先生：二十年前，天宗聖子一夜被廢。臨下山前，他把什麼東西藏在了凡人界——藏了什麼，沒人知道。' },
  c2: { t: '夜訪者', d: '王二狗：林雪舟被丟回村裡的第二年，一隊天宗弟子夜裡進村，挨家挨戶問「林雪舟藏在哪」。二十年過去了，他們還盯著那座村子。' },
  c3: { t: '雪夜', d: '寒鴉：林雪舟被廢那晚，天宗下了百年不遇的大雪。罪狀寫的是「偷學禁術」——但寫罪狀的那個人，自己都不信。' },
  c4: { t: '頂罪', d: '寒鴉：林雪舟是替人頂罪的。那個人如今在天宗身居高位。想掀開這口鍋，先去極武閣，站到能讓天宗看見你的地方。' },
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
  setS(() => show(
    h('div', { cls: 'titlehero' }, h('div', { cls: 'th-title' }, h('h1', null, '人在江湖'), h('div', { cls: 'th-sub' }, '一个加班人的异世求生记录'))),
    h('div', { cls: 'prologue' },
      say('凌晨两点十七分。'),
      say('显示屏的光是这间办公室里唯一亮着的东西。你把最后一行代码推上去，揉了揉眼睛——'),
      say('屏幕忽然闪了一下。白光吞掉了一切。'),
      say('再有意识的时候，无数不属于你的记忆涌进脑海——这具身体的来歷，一点一点清晰起来：')),
    h('div', { cls: 'dim center' }, '白光散去，你醒在一具陌生的身体裡——它的來歷是：'),
    h('div', { cls: 'chars' },
      Object.entries(BACKGROUNDS).map(([k, bg]) =>
        h('button', { cls: 'charcard', onclick: () => genderScreen(k) },
          h('div', { cls: 'cn' }, bg.icon + ' ' + bg.name),
          h('div', { cls: 'cr' }, bg.desc),
          h('div', { cls: 'cl' }, bg.intro),
          h('div', { cls: 'cl' }, `【${bg.passive.name}】${bg.passive.desc}`)))),
    h('details', { cls: 'fold' }, h('summary', null, '規則速記'), h('div', { cls: 'dim' }, rulesText())),
    h('div', { cls: 'dim center ver' }, '江湖人生模拟・卡牌呈现・数值测试中')));
  render();
}

/* 第二步：性别与姓名（番茄风随机生成，可重掷） */
function genderScreen(bgId) {
  const bg = BACKGROUNDS[bgId];
  let gender = 'm';
  let name = randomName('m');
  const render2 = () => {
    const nm = h('div', { cls: 'th-title', style: { margin: '8px 0' } }, h('h2', { style: { border: 'none' } }, name));
    setS(() => show(
      h('h2', null, '屏幕一闪'),
      h('div', { cls: 'prologue' },
        say(bg.intro),
        say('白光吞掉了一切。等你能看清东西的时候，鼻尖先闻到的是——土腥味、草叶味，还有远处的炊烟。'),
        say('你躺在一条田埂上。身上还是那件连帽衫，只是面料上沾满了这个世界的露水。'),
        say('脑子里最后一点属于现代的东西，正在把眼前的一切「渲染」成你能理解的样子——血条、卡牌、面板。也许只有这样，你才不至于当场疯掉。'),
        say('远处有个村庄。你不知道这是哪里，不知道这具身体是谁——'),
        say('……等等。你低头看了看自己。')),
      h('div', { cls: 'dim center' }, '这具身体是——'),
      h('div', { cls: 'chars' },
        h('button', { cls: 'charcard' + (gender === 'm' ? ' sel' : ''), onclick: () => { gender = 'm'; name = randomName('m'); render2(); } }, h('div', { cls: 'cn' }, '男人'), h('div', { cls: 'cr' }, '浓眉大眼，手掌有茧。')),
        h('button', { cls: 'charcard' + (gender === 'f' ? ' sel' : ''), onclick: () => { gender = 'f'; name = randomName('f'); render2(); } }, h('div', { cls: 'cn' }, '女人'), h('div', { cls: 'cr' }, '眉眼清亮，指尖有薄茧。'))),
      h('div', { cls: 'dim center' }, '怀里摸出一块刻着名字的腰牌：'),
      nm,
      h('div', { cls: 'ctrl' },
        btn('换一个名字', () => { name = randomName(gender); render2(); }),
        btn('就是我了', () => wakeScreen(bgId, name, gender)))));
    render();
  };
  render2();
}

/* 第三步：醒来，结算背景属性，进村 */
function wakeScreen(bgId, name, gender) {
  newGame(name, gender, bgId);
  const bg = BACKGROUNDS[bgId];
  const attrs = bg.attrs;
  const attrLine = Object.keys(ATTRS).map(k => `${ATTRS[k]} ${attrs[k]}`).join('・');
  eventScreen('田埂之上', [
    '你扶着膝盖站起来，试着动了动这具陌生的身体。',
    `（前世身份：${bg.name}——${attrLine}）`,
    `（被动：【${bg.passive.name}】${bg.passive.desc}）`,
    '田埂尽头就是村庄。无论如何，得先找个人问问这是什么地方——顺便问问，有没有见过一台会发光的「法器」。',
  ], [
    { t: '进村', f: () => mapScreen() },
  ], 'scene-gate');
}
function rulesText() {
  return [h('div', null, '・每回合抽「手牌上限」張，回合結束手牌可保留到上限。除了手牌和被移除的牌，其餘每回合都洗回牌庫。'),
    h('div', null, '・武技不耗資源；身法耗行動力（每回合補到上限，多出的保留）；神通耗真氣（不會自動回，靠吐納累積）。'),
    h('div', null, '・反制牌打出後暗置，敵人打出武技時觸發。兵器戰前裝進兵器槽，不進牌庫；初始 0 槽。'),
    h('div', null, '・護甲在自己回合開始時清空（負山例外）。敵人跟你一樣有生命、真氣、行動力、牌組。'),
    h('div', null, '・擊敗敵人得經驗升級；卡牌從商店、包袱、升級、事件取得。')];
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
    '「外乡人。」他抬起眼，「問罪使，寒鴉。天宗讓我守著這片地方——守了二十年。」',
    '「二十年的賬本裡，每一筆我都數得出來處。只有你——」他盯著你，像盯著一頁寫錯的帳，「你的因果，不在這個世界的賬上。」',
    '「這種事，上一次發生，還是林雪舟被扔下山那年。他在前面那個山坳裡跪了一夜，求宗門收回成命。雪也是那樣下的。」',
    '他抬起手，黑色羽毛在他掌心聚成一把刀：「異數不能留。除非——你證明你配留下。」',
  ], [
    { t: '「我的賬，我自己寫。」（迎戰）', f: () => startBattle('hanya', hanyaWon) },
  ], 'hanya');
}
export function hanyaWon() {
  G.flags.hanya_beaten = true;
  addClue('c3');
  addClue('c4');
  eventScreen('山道・雪停', [
    '寒鴉單膝跪在雪地裡，肩頭的烏鴉驚飛，又緩緩落下。',
    '「……有意思。」他笑了一下，笑得比哭還難看，「一個沒有因果的人，拳頭倒是實打實的。」',
    '他站起身，深深看了你一眼：「去極武閣吧。站得夠高，天宗就不得不看見你——包括你這筆對不上的帳。」',
    '「到那時，也許你能替我問一句：當年林雪舟的罪狀，到底是誰寫的。」',
    '他轉身走進雪裡。你忽然明白，這二十年他守著的不只是這片地方，也是他自己沒敢問出口的那句話。',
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
    '「不服。」他說，「這個眼神我見過——當年林雪舟跪在山坳裡的時候，也是這個眼神。」',
    '「殺你？不急。」他站起身，拍了拍肩上的雪，「一筆對不上的帳，急著銷掉就可惜了。等你長成一筆大帳再說。」',
    '他轉身走進雪裡，聲音飄回來：「送你一句話。林雪舟被廢那晚，天宗下了百年不遇的大雪。罪狀寫的是『偷學禁術』——」',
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
    ? say('你想起王嬸的雞蛋、張大哥的包子、村口送行的人群。你在心裡發誓：在這個世界活下去，不靠踩著誰——但誰也別想踩著你。')
    : lean === 'wu'
      ? say('你在心裡發誓：既然回不去，就在這裡打出一片天。拳頭到不了的地方，就用拳頭開路。')
      : say('你在心裡發誓：該問的一句不少問，該打的一架也不躲。這個世界把你扔進來，總得給你一個說法。');
  setS(() => show(h('h2', null, '第二章・開頭　完'),
    say('趙鐵柱躺在台上喘著粗氣：「你……不錯。去極武閣吧，那裡才是武道的頂點……」'),
    say('他頓了頓，壓低聲音：「不過……閣裡練到最深的那些人……已經不太像人了。」'),
    h('div', { cls: 'box', style: { borderColor: 'rgba(97,175,239,.3)' } },
      h('div', { cls: 'dim' }, '—— 擂台的看台最高處 ——'),
      say('黑衣人不知什麼時候站在了那裡，肩頭的烏鴉安靜得像一尊雕像。滿場歡呼聲裡，只有他是靜的。'),
      say('「快了。」他用只有你能聽見的聲音說，「林雪舟是替人頂罪的。那個人，如今在天宗身居高位——而你這筆帳，遲早跟他算到一處去。」'),
      say('「站到能讓天宗看見你的地方去——極武閣的頂上，天宗的人每年都來挑苗子。」'),
      G.flags.hanya_beaten ? say('烏鴉振翅，黑衣人散作漫天黑羽。你摸了摸包袱裡那枚黑色羽毛——它微微發燙，像在回應什麼。')
        : G.flags.hanya_spared ? say('烏鴉振翅，黑衣人散作漫天黑羽。你忽然懂了：山道上他沒有殺你，不是放過，是下注。')
        : say('他看了你三秒，微微頷首——像考官在答卷上畫下一個圈。隨後烏鴉振翅，黑衣人散作漫天黑羽，消失在城牆的方向。')),
    vow,
    betWin ? say(`賭坊掌櫃苦著臉把銀子送上來：「一賠一點五……拿去。」（銀兩 +${betWin}）`) : null,
    h('div', { cls: 'box' }, `本局：${G.school ? SCHOOLS[G.school].name : '未入流派'}・Lv${G.level}・牌組 ${G.deck.length} 張・道心 ${G.dao}・武魄 ${G.wu}・銀兩 ${G.gold}・線索 ${(G.clues || []).length}/4`),
    para((G.clues || []).length >= 4 ? '天宗舊案的碎片，你都握在手裡了。第三章，極武閣見。' : '還有線索散落在旅途上——這個世界的水下，藏著你還沒摸到的東西。'),
    para('Demo 到此結束。後續：極武閣（待製作）'), btn('再來一局', titleScreen)));
  render();
}
