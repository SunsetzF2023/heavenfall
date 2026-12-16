/* ================= 事件 =================
   戰後劇情事件（敵人的 after 事件）。通用事件畫面 + 選項。
*/
import { G, hero, render, setNotice, setS } from './state.js';
import { inst, pick } from './utils.js';
import { CARDS, cardPool, cname } from './cards/index.js';
import { btn, h, say, show } from './ui/dom.js';
import { charSprite, sceneSprite } from './ui/character.js';
import { sfx } from './ui/sfx.js';
import { addDao, addWu, afterBattle } from './engine/aftermath.js';
import { addClue } from './story.js';
import { setScene } from './ui/music.js';

export function eventScreen(title, lines, options, charKey) {
  setScene('event');
  sfx('page', 0.35);
  setS(() => {
    const body = lines.map(say).concat([h('div', { cls: 'box opts' }, options.map(o => btn(o.t, o.f, o.dis)))]);
    const art = charKey && charKey.startsWith('scene-') ? sceneSprite(charKey)
      : charKey ? charSprite(charKey, 'lg') : null;
    show(h('h2', null, title),
      art ? h('div', { cls: 'evgrid' }, art, h('div', { cls: 'evtext' }, body)) : body);
  });
  render();
}
export const EVENTS = {
  dazui: () => eventScreen('李大嘴', ['李大嘴捂著腫起來的嘴：「我……我也是為你好！村外真的危險！」', '圍觀的村民小聲嘀咕：「這孩子，跟他爹一個倔脾氣。」'], [
    { t: '「謝謝關心，但我還是要走。」（道心 +1）', f: () => { addDao(1); afterBattle(); } },
    { t: '「再嚼舌根，下次打的就不是嘴了。」（武魄 +1，銀兩 +4）', f: () => { addWu(1); G.gold += 4; afterBattle(); } },
  ], 'dazui'),
  liubanxian: () => eventScreen('劉半仙', ['「別打了！我說實話，我連自己明天吃什麼都算不出來……」'], [
    { t: '逼他把騙村民的卦金吐出來還回去（道心 +1）', f: () => { addDao(1); afterBattle(); } },
    { t: '讓他給你「開光」（武魄 +1，隨機升級 1 張牌）', f: () => { addWu(1); const c = pick(G.deck.filter(x => !x.up), 1)[0]; if (c) { c.up = true; setNotice(`開光……好像真有點用：【${cname(c)}】升級了`); } afterBattle(); } },
  ], 'liubanxian'),
  huangmao: () => eventScreen('黃毛阿杰', ['阿杰甩了甩頭髮：「大哥！收我當小弟吧！以後這片你說了算！」'], [
    { t: '勸他回家好好讀書（道心 +1，他塞給你 5 銀兩）', f: () => { addDao(1); G.gold += 5; afterBattle(); } },
    { t: '讓他教你那套搖（武魄 +1，學會「社會搖」）', f: () => { addWu(1); G.deck.push(inst('shehuiyao')); afterBattle(); } },
  ], 'huangmao'),
  xiaokun: () => eventScreen('蹴鞠少年', ['石蛋抱著球坐在地上，喘著氣：「你……你下腳也挺狠的。」', '「其實我知道，堂會哪有那麼好踢。可村裡人提起我，只會說『就是那家不務正業的』。」', '他拍拍球上的土：「你出村要是到了武道城，幫我看看……堂會到底是什麼樣的。」'], [
    { t: '「等我回來講給你聽。」（道心 +1，他教你「盤帶」）', f: () => { addDao(1); G.deck.push(inst('yunqiu')); afterBattle(); } },
    { t: '「球我先借用幾天。」（武魄 +1，獲得兵器「籃球」）', f: () => { addWu(1); G.deck.push(inst('lanqiu')); afterBattle(); } },
  ], 'xiaokun'),
  wangsan: () => eventScreen('王三求饒', [`王三跪在地上：「${hero()}饒命！我上有八十歲老母……下有……下有一隻貓！」`], [
    { t: '饒他一命（道心 +1，他感動得塞給你 3 銀兩）', f: () => { addDao(1); G.gold += 3; afterBattle(); } },
    { t: '搜刮一番（武魄 +1，銀兩 +8，學會「潑皮手段」）', f: () => { addWu(1); G.gold += 8; G.deck.push(inst('popi')); afterBattle(); } },
    ...(G.flags.met_wangmama ? [{ t: '把娘的話帶給他：「醬菜給你留著。」（道心 +1，他交出 5 銀兩）', f: () => { addDao(1); G.gold += 5; afterBattle(); } }] : []),
  ], 'wangsan'),
  wangda: () => eventScreen('村霸落敗', ['王大趴在地上，嘴裡還不服：「打我？你知不知道我堂哥在外頭跑江湖，專門騙你們這種想出村的。他要是碰上你，你就完了。」', '你問堂哥是誰。王大啐了一口：「道上叫他清虛道長——狗屁道長，他叫王二狗！」'], [
    { t: '「叫他別惹我。」（武魄 +1）', f: () => { addWu(1); afterBattle(); } },
    { t: '「一家人整整齊齊，都別幹這行了。」（道心 +1）', f: () => { addDao(1); afterBattle(); } },
  ], 'wangda'),
  zhoutong: () => eventScreen('初選賽後', ['周通坐在地上喘氣，苦笑：「又輸了。第四屆了。」', '他抹了把臉：「上台去吧，別讓趙鐵柱等久了。他那人……拳頭硬，話糙，心不壞。」'], [
    { t: '「明年再來。」（道心 +1，他塞你 5 銀兩「幫我買壺酒」）', f: () => { addDao(1); G.gold += 5; afterBattle(); } },
    { t: '「承讓。」（武魄 +1）', f: () => { addWu(1); afterBattle(); } },
  ], 'zhoutong'),
  qingxu: () => eventScreen('假道士', ['「別打了別打了！貧道……不，小的叫王二狗，是王三他堂哥。」', '他懷裡掉出一本《如來神掌》，翻開一看，是《母豬的產後護理》。',
    '你正要走，他忽然壓低聲音：「等等……你是從那個村子出來的，對吧？」',
    '你停下腳步。他嚥了口唾沫：「我跑江湖這些年，什麼人都見過。十九年前，我在鄰縣親眼看見一隊天宗弟子夜裡進村，挨家挨戶問：林雪舟藏在哪。都過去這麼多年了——那個村子，天宗到現在還盯著。你從那兒出來，自己小心。」',
    '「怪就怪在這——人都被廢了、扔下界了，還找什麼？除非……他們覺得林雪舟藏了什麼東西。這事我誰都沒說過，你聽聽就算了。」'], [
    { t: '把騙來的錢還給村民（道心 +1，獲得線索）', f: () => { addDao(1); addClue('c2'); afterBattle(); } },
    { t: '逼他交出真貨（武魄 +1，獲得線索、隨機 ★★ 卡牌）', f: () => { addWu(1); addClue('c2'); const pool = cardPool().filter(k => CARDS[k].star === 2); const id = pick(pool, 1)[0]; G.deck.push(inst(id)); setNotice(`書的最後一頁竟然是真的：獲得【${CARDS[id].name}】`); afterBattle(); } },
    ...(G.deck.some(c => c.id === 'jiangcai') ? [{ t: '丟給他一罐醬菜（道心 +1，他把騙來的錢全吐了：銀兩 +15）', f: () => { addDao(1); addClue('c2'); G.gold += 15; G.deck = G.deck.filter(c => c.id !== 'jiangcai'); afterBattle(); } }] : []),
  ], 'qingxu'),
};
