/* ================= 地圖（旅途頁） =================
   仿月圓的書頁地圖：每次翻 3 頁選 1；「村口」「武道大比」為 sticky 頁，
   出現後留在桌上可隨時選。書頁的 go(done) 完成後呼叫 done() 翻下一頁。
*/
import { inst, pick, R, shuffle } from './utils.js';
import { CFG } from './config.js';
import { addNotice, G, hero, notice, render, setNotice, setS } from './state.js';
import { CARDS, cardPool, cname, stars } from './cards/index.js';
import { SKILLS } from './schools.js';
import { btn, cardBox, h, para, say, show } from './ui/dom.js';
import { charSprite, CHAR_ART } from './ui/character.js';
import { startBattle } from './engine/battle.js';
import { addDao, addWu } from './engine/aftermath.js';
import { eventScreen } from './events.js';
import { addClue, banditCamp, CLUES, hanyaRoad, tournament } from './story.js';
import { PAGES2 } from './pages2.js';
import { perkSummary } from './growth.js';
import { setScene } from './ui/music.js';

export const PAGES = {
  dog: { name: '野狗', kind: '戰鬥', desc: '一條瘦狗齜著牙擋路。', go: done => startBattle('dog', done) },
  wangsan: { name: '流氓王三', kind: '戰鬥', desc: '村口的地痞，專收「過路費」。', go: done => startBattle('wangsan', done) },
  dazui: { name: '李大嘴', kind: '戰鬥', desc: '村口情報站站長，什麼閒話都傳。', go: done => startBattle('dazui', done) },
  liubanxian: { name: '劉半仙', kind: '戰鬥', desc: '在村口擺攤算命的神棍。', go: done => startBattle('liubanxian', done) },
  huangmao: { name: '黃毛阿杰', kind: '戰鬥', desc: '頂著一頭黃毛、褲腳捲起來的精神小伙。', go: done => startBattle('huangmao', done) },
  xiaokun: { name: '小坤子', kind: '戰鬥', desc: '穿背帶褲、在曬穀場打籃球的少年。', go: done => startBattle('xiaokun', done) },
  boar: { name: '野豬', kind: '戰鬥', desc: '林子裡傳來哼哼聲。', go: done => startBattle('boar', done) },
  wolf: { name: '山狼', kind: '戰鬥', desc: '遠處有狼嚎。', go: done => startBattle('wolf', done) },
  snake: { name: '竹葉青', kind: '戰鬥', desc: '草叢裡有東西在動。', go: done => startBattle('snake', done) },
  monkey: { name: '野猴子', kind: '戰鬥', desc: '樹上有雙眼睛盯著你的錢袋。', go: done => startBattle('monkey', done) },
  wangshen: { name: '隔壁王嬸', kind: '人物', desc: '拎著一籃雞蛋追出來的王嬸。', go: done => eventScreen('隔壁王嬸', [`「${hero()}，真要走啊？好不容易村子里来个能說上話的……」`, '「外面的人心比狼還壞，你聽嬸一句，留下來吧。」'], [
    { t: '收下她的心意，答應一定會回來（道心 +1，獲得「燒餅」）', f: () => { addDao(1); G.deck.push(inst('shaobing')); G.flags.accepted_wangshen = true; done(); } },
    { t: '「嬸，我爹的事，總要有人去問。」（武魄 +1，生命上限 +3）', f: () => { addWu(1); G.maxHp += 3; G.hp += 3; done(); } },
  ], 'wangshen') },
  wangmama: { name: '王家老母', kind: '人物', desc: '村尾擇菜的老太太。', go: done => eventScreen('王家老母', [
    '「我家三個崽啊，一個比一個不省心。」老太太笑瞇瞇地擇著菜。',
    '「小哥你出村要是碰見我家二狗，幫我罵他兩句，就說娘做的醬菜給他留著。」'], [
    { t: '「一定帶到。」（道心 +1，獲得「醬菜」）', f: () => { addDao(1); G.flags.met_wangmama = true; G.deck.push(inst('jiangcai')); done(); } },
    { t: '「你兒子在村口收保護費。」（武魄 +1，她嘆氣塞你 3 銀兩「讓你見笑了」）', f: () => { addWu(1); G.flags.met_wangmama = true; G.gold += 3; done(); } },
  ], 'wangmama') },
  lisao: { name: '李家大嫂', kind: '人物', desc: '門口站著個望向村外的女人。', go: done => eventScreen('李家大嫂', [
    '「小哥是要出村吧？我家二小子前年也是這麼走的。」',
    '「回來的時候……就剩一隻鞋了。你要是路上見著什麼，幫我問問。」'], [
    { t: '「我一定幫你問。」（道心 +1）', f: () => { addDao(1); G.flags.asked_shoe = true; done(); } },
    { t: '「村外危險，嫂子節哀。」', f: done },
  ], 'lisao') },
  shoe: { name: '草叢裡的鞋', kind: '奇遇', desc: '草叢裡有個東西反光。', go: done => eventScreen('草叢裡的鞋', [
    '一隻舊布鞋，鞋底的針腳納得極密。村口說過，李家二小子回來時就剩一隻鞋。',
    '這隻鞋……像是被人好好脫下來放在這的。'], [
    { t: '帶上它（獲得兵器「舊布鞋」）', f: () => { G.deck.push(inst('jiuxie')); G.flags.got_shoe = true; done(); } },
    { t: '挖個坑埋了（武魄 +1）', f: () => { addWu(1); done(); } },
  ]) },
  bandit: { name: '山賊', kind: '戰鬥', desc: '扛著大刀的壯漢。', go: done => startBattle('bandit', done) },
  qingxu: { name: '清虛道長', kind: '戰鬥', desc: '路邊擺攤賣「仙法秘笈」的道士。', go: done => startBattle('qingxu', done) },
  goose: { name: '村口大鵝', kind: '精英', desc: '全村最強。', go: done => startBattle('goose', done) },
  wangda: { name: '村霸 王大', kind: '精英', desc: '王三他哥，村裡沒人敢惹。', go: done => startBattle('wangda', done) },
  tiger: { name: '吊睛白額虎', kind: '精英', desc: '山崗上立著一塊告示牌。', go: done => startBattle('tiger', done) },
  erdangjia: { name: '黑風寨二當家', kind: '精英', desc: '路邊插著一面黑風寨的旗子。', go: done => startBattle('erdangjia', done) },
  gate: { name: '村口', kind: '劇情', desc: '村民都在村口等你。選了就出村（必打村口大鵝），村裡剩下的書頁不再回來。', sticky: true, go: () => { G.pagesDone++; villageGate(); } },
  finale: { name: '黑風寨', kind: '首領', desc: '大當家 鐵山。通往武道城的官道被他們堵死了，打贏就進城，第一章結束。', sticky: true, go: () => { G.pagesDone++; (G.flags.hanya_spared || G.flags.hanya_beaten) ? banditCamp() : hanyaRoad(); } },
  arena: { name: '武道大比・擂台', kind: '首領', desc: '新人大比的擂台：初選周通、決賽擂台霸主趙鐵柱。打完這個 Demo 結束。', sticky: true, go: () => { G.pagesDone++; tournament(); } },
  zhang: { name: '賣包子的張大哥', kind: '人物', desc: '熱氣騰騰的包子攤。', go: done => {
    const free = G.flags.beat_wangsan;
    eventScreen('賣包子的張大哥', [free ? `「${hero()}！聽說你把王三那潑皮收拾了？這籠包子算我的！」` : `「${hero()}要去求仙？仙人哪有包子實在，來一籠？」`], [
      { t: free ? '收下包子（回復 4 生命）' : '買一籠肉包（5 銀兩，回復 4 生命）', dis: !free && G.gold < 5, f: () => { if (!free) G.gold -= 5; G.hp = Math.min(G.maxHp, G.hp + 4); done(); } },
      { t: '幫他看半天攤（道心 +1，獲得「熱包子」）', f: () => { addDao(1); G.deck.push(inst('baozi')); G.flags.helped_zhang = true; done(); } },
      { t: '離開', f: done },
    ], 'zhangdage');
  } },
  cunzhang: { name: '村長爺爺', kind: '人物', desc: '在樹下搖扇子的老人。', go: done => eventScreen('村長爺爺', [
    '「仙人？村裡上次見到仙人，還是我爺爺的爺爺那輩……」', '「往東走有個地方叫武道界，那邊的人不修仙，改練拳頭了。聽說練得最好的，都進了什麼……極武閣。」'], [
    { t: '聽他講古（道心 +1，獲得「村長的叮囑」）', f: () => { addDao(1); G.deck.push(inst('cz_card')); G.flags.heard_cunzhang = true; done(); } },
    { t: '問他借點盤纏（武魄 +1，銀兩 +12）', f: () => { addWu(1); G.gold += 12; done(); } },
    { t: '離開', f: done },
  ], 'cunzhang') },
  peddler: { name: '遊方貨郎', kind: '商店', desc: '什麼都賣，什麼都不保真。', go: done => shopScreen(done) },
  teahouse: { name: '老茶館', kind: '設施', desc: '說書先生能幫你「忘掉」一招（刪卡），也能講古。', go: done => eventScreen('老茶館', ['說書先生一拍醒木，茶館安靜了下來。'], [
    { t: `請先生幫忙「忘招」（刪卡，${G.delCount ? `${G.delCount * 10} 銀兩` : '第一次免費'}）`, f: () => pickCardScreen('老茶館・刪卡', `刪除一張牌（${G.delCount ? `${G.delCount * 10} 銀兩` : '第一次免費'}）`, () => G.deck, G.delCount * 10, ci => { G.gold -= G.delCount * 10; G.delCount++; if (G.equipped.includes(ci.uid)) G.equipped = G.equipped.filter(x => x !== ci.uid); G.deck = G.deck.filter(c => c !== ci); setNotice(`刪除了【${cname(ci)}】`); }, done) },
    { t: '聽一段書（免費）', f: () => eventScreen('天宗舊聞', [
      '「話說二十年前，天宗聖子一夜被廢，扔下界來——那可是百年不遇的奇才啊。」',
      '先生壓低聲音：「聽說那聖子臨下山前，把什麼東西藏在了凡人界。藏了什麼？沒人知道。」',
      G.flags.asked_shoe ? '你想起李家大嫂的話，心裡咯噔了一下。' : '你在心裡記下了——這個世界的水，比看上去深。',
    ], [{ t: '記下了（道心 +1，獲得線索）', f: () => { addDao(1); addClue('c1'); done(); } }], 'storyteller') },
    { t: '離開', f: done },
  ]) },
  smith: { name: '鐵匠鋪', kind: '設施', desc: '老鐵匠能幫你把一招練得更純熟（升級卡）。', go: done => pickCardScreen('鐵匠鋪・升級', `升級一張牌（${G.smithCount ? `${G.smithCount * 5} 銀兩` : '第一次免費'}）`, () => G.deck.filter(c => !c.up), G.smithCount * 5, ci => { G.gold -= G.smithCount * 5; G.smithCount++; ci.up = true; setNotice(`升級了【${cname(ci)}】`); }, done) },
  spring: { name: '山泉', kind: '設施', desc: '清涼的泉水。', go: done => eventScreen('山泉', ['泉水清冽，喝一口神清氣爽。'], [{ t: '喝幾口（回復 3 生命）', f: () => { G.hp = Math.min(G.maxHp, G.hp + 3); done(); } }, { t: '離開', f: done }], 'scene-spring') },
  medicine: { name: '金瘡藥', kind: '寶物', desc: '路邊撿到的藥。', go: done => eventScreen('金瘡藥', ['一瓶沒開封的金瘡藥。'], [{ t: '用掉（回復 5 生命）', f: () => { G.hp = Math.min(G.maxHp, G.hp + 5); done(); } }, { t: '離開', f: done }], 'scene-herb') },
  bundle: { name: '包袱', kind: '寶物', desc: '不知誰落下的包袱。', go: done => {
    const ids = pick(cardPool(), 3);
    eventScreen('包袱', ['裡面有幾本手抄的拳譜。'], ids.map(id => ({ t: `【${CARDS[id].name}】${stars(CARDS[id])}〔${CARDS[id].type}〕${CARDS[id].text(false)}`, f: () => { G.deck.push(inst(id)); done(); } })).concat([{ t: '都不要，拿走裡面的 6 銀兩', f: () => { G.gold += 6; done(); } }]), 'scene-bundle');
  } },
  fork: { name: '岔路', kind: '岔路', desc: '把其他兩條路洗回去，重新抽 3 條。', fork: true },
  fortune: { name: '奇遇', kind: '奇遇', desc: '樹下有個打瞌睡的白鬍子老頭。', go: done => eventScreen('奇遇', ['「年輕人，我看你印堂……挺亮的。送你一樣東西吧。」'], [
    { t: '生命上限 +6', f: () => { G.maxHp += 6; G.hp += 6; done(); } },
    { t: '基礎真氣 +1', f: () => { G.baseQi += 1; done(); } },
    { t: '兵器槽 +1', f: () => { G.equipSlots += 1; done(); } },
  ]) },
};
Object.assign(PAGES, PAGES2);

export function withSticky(deck, key, minFlips) {
  deck.splice(R(Math.max(1, deck.length - minFlips + 1)), 0, key);
  return deck;
}
export function completePage(idx) {
  G.pagesDone++;
  G.pageShown[idx] = G.pageDeck.length ? G.pageDeck.pop() : null;
  mapScreen();
}
export function takeFork(idx) {
  G.pagesDone++;
  const keep = G.pageShown.map((k, i) => (i !== idx && k && PAGES[k].sticky ? k : null));
  const others = G.pageShown.filter((k, i) => i !== idx && k && !PAGES[k].sticky);
  G.pageDeck = shuffle(G.pageDeck.concat(others));
  G.pageShown = keep.map(k => k || (G.pageDeck.length ? G.pageDeck.pop() : null));
  setNotice('你換了一條路。');
  mapScreen();
}
export function villageGate() {
  const lines = ['你在村裡落了幾天腳，幫張大哥看過攤、替王嬸追過雞，村民們渐渐习惯了这个穿着古怪、说话更古怪的外乡人。', '今天你要走，半个村子的人跟到了村口。村長爺爺拄著拐杖：「真要走？村外有狼、有山賊，前年李家二小子出去，回來就剩一隻鞋了。」'];
  if (G.flags.helped_zhang) lines.push('張大哥塞給你兩袋包子：「看攤的手藝不錯，外頭的包子沒我的好吃。」');
  else lines.push('張大哥塞給你一袋包子：「外頭的包子，沒我的好吃。」');
  if (G.flags.accepted_wangshen) lines.push('王嬸擠出人群，把一籃雞蛋硬塞進你包袱：「路上吃。」');
  if (G.flags.heard_cunzhang) lines.push('村長爺爺拉住你，往包袱裡塞了一封發黃的舊信：「到了武道界，若遇上故人……替老朽問候一聲。」');
  if (G.flags.met_wangmama) lines.push('王家老母遠遠朝你揮手：「記得我家二狗——醬菜！」');
  if (G.dao >= 3) lines.push('人群裡有人小聲說：「這孩子心善，老天保佑。」');
  if (G.wu >= 3) lines.push('幾個以前笑過你的後生低下頭，不敢看你的眼睛。');
  lines.push('村口的枯樹上，蹲著一個黑衣人，肩頭落著一隻烏鴉。他不攔你，只是看著你，像看一個還沒寫完的訃聞。');
  lines.push('黑衣人開口了，聲音像砂紙磨過骨頭：「奇怪。」他肩上的烏鴉歪頭打量你，「這個村子的因果，我數了二十年——多你一個。」');
  lines.push('「你不屬於這裡的任何一筆賬。」烏鴉啞啞地叫了一聲。「走吧。往前的每一步——我會看著。」你猛地回頭，樹上已經空了。');
  lines.push('話還沒說完，一聲鵝叫劃破長空——村口大鵝張開翅膀，擋住了唯一的出路。');
  eventScreen('村口', lines, [
    { t: '想出村，先過大鵝這關！', f: () => {
      if (G.flags.helped_zhang) G.deck.push(inst('baozi'));
      if (G.flags.accepted_wangshen) G.deck.push(inst('jidan'));
      if (G.flags.heard_cunzhang) G.deck.push(inst('cz_letter'));
      startBattle('goose', leaveVillage);
    } },
  ], 'goose');
}
export function leaveVillage() {
  G.stage = 'wild';
  G.pageDeck = withSticky(shuffle(['dog', 'dog', 'boar', 'boar', 'wolf', 'wolf', 'snake', 'snake', 'monkey', 'monkey', 'bandit', 'bandit', 'qingxu', 'tiger', 'erdangjia',
    'peddler', 'peddler', 'teahouse', 'smith', 'smith', 'spring', 'spring', 'medicine', 'bundle', 'bundle', 'fork', 'fortune', 'shoe',
    'chest', 'chest', 'mystery', 'mystery', 'mystery', 'blackmerchant', 'mimicbox']), 'finale', 6);
  G.pageShown = [0, 1, 2].map(() => G.pageDeck.pop());
  setNotice('大鵝讓開了路。你回頭看了一眼村子，踏上了村外的土路。');
  mapScreen();
}
export const CITY_DECK = ['pengci', 'waimai', 'xiaoxin', 'dingdang', 'libai', 'zhubao', 'kenan', 'mingmen', 'lufei', 'zhuzhuxia', 'wangdoo', 'jojo',
  'wufan', 'aoteman', 'baidan', 'chengguan', 'shaoye',
  'caravan', 'blackmerchant', 'chest', 'chest', 'mimicbox', 'mystery', 'mystery', 'mystery', 'teahouse', 'smith', 'clinic', 'pawn', 'casino', 'gongzi', 'rumor', 'streetperf',
  'masterliu', 'masterfu', 'fork', 'spring2'];
export function enterCity() {
  G.chapter = 2; G.stage = 'city';
  G.hp = Math.min(G.maxHp, G.hp + Math.ceil(G.maxHp / 2));
  G.pageDeck = withSticky(shuffle(CITY_DECK.slice()), 'arena', 8);
  G.pageShown = [0, 1, 2].map(() => G.pageDeck.pop());
  setNotice('');
  eventScreen('第二章　武道城', [
    '穿過黑風寨，官道盡頭是一座你從沒見過的大城。城門比村口的大鵝高二十倍，城牆上寫著四個大字：「武道之城」。',
    '街上有賣糖葫蘆的、有耍猴的、有把手臂甩出三丈遠的賣藝人，還有一群孩子在蹴鞠——球門邊的大孩子，踢法讓你想起村裡的石蛋。',
    '打聽了幾天你大致明白了：傳說中的「天宗」遠在天外，眼前這座城，才是活生生的「江湖」。回血的藥攤、賭坊、當鋪、各路公子少爺，都在等你。',
    '城裡有兩位師父開館收徒——但這回不強迫，也不是人人都收。想不想入流派，看你自己。',
  ], [{ t: '走進城門', f: mapScreen }]);
}
export function mapScreen() {
  setScene('map');
  const village = G.stage === 'village', city = G.stage === 'city';
  const mapSkills = (G.school ? SKILLS[G.school] : []).filter(s => s.where === 'map' && G.level >= s.lv);
  setS(() => {
    const pages = G.pageShown.map((k, i) => k ? h('button', { cls: 'page', 'data-kind': PAGES[k].kind, onclick: () => (PAGES[k].fork ? takeFork(i) : PAGES[k].go(() => completePage(i))) },
        CHAR_ART[k] ? charSprite(k, 'sm') : null, h('div', { cls: 'kind' }, PAGES[k].kind), h('div', { cls: 'n' }, PAGES[k].name), h('div', { cls: 'dim' }, PAGES[k].desc)) : null);
    show(h('h2', null, city ? '第二章　武道城・浮華' : `第一章　凡人界・求仙　—　${village ? '林家村' : '村外'}`),
      h('div', { cls: 'dim' }, `已走 ${G.pagesDone} 頁　${village ? '林家村' : city ? '武道城' : '村外'}還剩 ${G.pageDeck.length + G.pageShown.filter(k => k).length} 頁　${village ? '「村口」' : city ? '「擂台」' : '「黑風寨」'}一出現就能選，也可以先把其他書頁走完`),
      G.perks && perkSummary() ? h('div', { cls: 'dim' }, `天賦：${perkSummary()}`) : null,
      h('div', { cls: 'dim' }, `父親之謎：線索 ${(G.clues || []).length}/4${(G.clues || []).length ? '（查看牌組頁可重讀）' : ''}`),
      notice ? h('div', { cls: 'box' }, notice) : null,
      h('div', { cls: 'box' }, h('div', { cls: 'dim' }, '選一頁前進：'), h('div', { cls: 'pages' }, pages)),
      h('div', { cls: 'box' }, btn('查看牌組／裝備兵器', () => deckScreen(mapScreen)),
        mapSkills.map(s => btn(`技能・${s.name}（${s.text}）${G.skillCd[s.id] ? `［冷卻 ${G.skillCd[s.id]} 場］` : ''}`, () => { G.skillCd[s.id] = s.cd; s.use(); setNotice(`發動【${s.name}】`); mapScreen(); }, !!G.skillCd[s.id]))));
    setNotice('');
  });
  render();
}
export function deckScreen(back) {
  setS(() => {
    const eqs = G.deck.filter(c => CARDS[c.id].type === '兵器');
    const rest = G.deck.filter(c => CARDS[c.id].type !== '兵器');
    show(h('h2', null, `牌組（${rest.length} 張）`),
      h('div', { cls: 'box' }, rest.map(ci => cardBox(ci, null, false))),
      h('h3', null, `兵器（槽位 ${G.equipped.length}/${G.equipSlots}，點擊裝上／卸下；兵器不會進牌庫）`),
      h('div', { cls: 'box' }, eqs.length ? eqs.map(ci => { const on = G.equipped.includes(ci.uid);
        return cardBox(ci, () => { if (on) G.equipped = G.equipped.filter(x => x !== ci.uid); else if (G.equipped.length < G.equipSlots) G.equipped.push(ci.uid); render(); }, !on && G.equipped.length >= G.equipSlots, on ? '［已裝］' : ''); }) : '（沒有兵器）'),
      (G.clues || []).length ? h('details', { cls: 'fold' }, h('summary', null, `父親之謎・線索（${G.clues.length}/4）`),
        h('div', { cls: 'dim' }, G.clues.map(id => `【${CLUES[id].t}】${CLUES[id].d}`).join('\n\n'))) : null,
      btn('返回', back));
  });
  render();
}
export function pickCardScreen(title, desc, listFn, price, apply, done) {
  setS(() => show(h('h2', null, title), para(desc),
    h('div', { cls: 'box' }, listFn().map(ci => cardBox(ci, () => { apply(ci); done(); }, G.gold < price))),
    btn('離開', done)));
  render();
}
export function shopScreen(done) {
  const stock = pick(cardPool(), 3).map(id => ({ id, sold: false }));
  setS(() => show(h('h2', null, '遊方貨郎'), h('div', { cls: 'center' }, charSprite('peddler', 'lg')), say('「走過路過不要錯過！正宗少林……呃，正宗拳譜！」' + (G.discount < 1 ? '（你三寸不烂之舌一開口，貨郎的價格自己就軟了）' : '')),
    h('div', { cls: 'box' }, stock.map(s => { const p = Math.max(1, Math.floor(CFG.price[CARDS[s.id].star] * (G.discount || 1)));
      return cardBox(inst(s.id), () => { G.gold -= p; s.sold = true; G.deck.push(inst(s.id)); render(); }, s.sold || G.gold < p, s.sold ? '［已售］' : `${p}兩・`); })),
    btn('離開', done)));
  render();
}
