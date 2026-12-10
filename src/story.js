/* ================= 劇情節點 =================
   標題 → 祝福 → 臨行前夜 → 地圖 → 武道大比（拜師）→ 首領 → 結局。
*/
import { inst, pick } from './utils.js';
import { G, render, setB, setG, setS } from './state.js';
import { CARDS, schoolPool, stars } from './cards/index.js';
import { SCHOOLS, SKILLS } from './schools.js';
import { btn, h, para, say, show } from './ui/dom.js';
import { addDao, addWu } from './engine/aftermath.js';
import { startBattle } from './engine/battle.js';
import { eventScreen } from './events.js';
import { deckScreen, enterCity, mapScreen } from './map.js';
import { newGame } from './game.js';

export function titleScreen() {
  setG(null); setB(null);
  const pick1 = (name, g, quick) => () => { newGame(name, g); quick ? quickStart() : blessingScreen(); };
  const charCard = (name, role, line, g) => h('button', { cls: 'charcard', onclick: pick1(name, g, false) }, h('div', { cls: 'cn' }, name), h('div', { cls: 'cr' }, role), h('div', { cls: 'cl' }, line));
  setS(() => show(
    h('div', { cls: 'titlehero' }, h('div', { cls: 'th-title' }, h('h1', null, '天宗棄徒'), h('div', { cls: 'th-sub' }, '一場關於「為什麼」的旅途'))),
    h('div', { cls: 'prologue' },
      say('父親臨終前只說了一句：「去天宗……替我問一句，為什麼。」'),
      say('他曾是天宗聖子，卻被廢去修為，丟在凡人界。二十年來，他再沒提過天宗兩個字。')),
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
  ]);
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
  ]);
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
  ]);
}
function ending() {
  const betWin = G.bet ? Math.floor(G.bet * 1.5) : 0;
  if (betWin) G.gold += betWin;
  setS(() => show(h('h2', null, '第二章・開頭　完'),
    say('趙鐵柱躺在台上喘著粗氣：「你……不錯。去極武閣吧，那裡才是武道的頂點……」'),
    say('他頓了頓，壓低聲音：「不過……閣裡練到最深的那些人……已經不太像人了。」'),
    say('你握緊拳頭。父親的遺願，才剛開始。'),
    betWin ? say(`賭坊掌櫃苦著臉把銀子送上來：「一賠一點五……拿去。」（銀兩 +${betWin}）`) : null,
    h('div', { cls: 'box' }, `本局：${G.school ? SCHOOLS[G.school].name : '未入流派'}・Lv${G.level}・牌組 ${G.deck.length} 張・道心 ${G.dao}・武魄 ${G.wu}・銀兩 ${G.gold}`),
    para('Demo 到此結束。後續：極武閣（待製作）'), btn('再來一局', titleScreen)));
  render();
}
