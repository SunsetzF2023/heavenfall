/* ================= 戰後事件（第二章敵人 + 黑風寨大當家） =================
   與 events.js 的 EVENTS 同格式；aftermath.afterBattle 會兩邊都查。
   注意：頂層不可呼叫其他模組。
*/
import { G } from './state.js';
import { inst, pick } from './utils.js';
import { CARDS, cardPool } from './cards/index.js';
import { eventScreen as ev } from './events.js';
import { addDao, addWu, afterBattle as next } from './engine/aftermath.js';
import { addPerk, randomGear, randomPerk } from './growth.js';

const give = (...ids) => ids.forEach(id => G.deck.push(inst(id)));
const upOne = () => { const c = pick(G.deck.filter(x => !x.up), 1)[0]; if (c) c.up = true; };

export const EVENTS2 = {
  dadangjia: () => ev('鐵山落敗', ['鐵山癱在寨門口：「……官道是我們大當家開的，可大當家也得交保護費給上頭的人……」', '寨子裡的嘍囉們你看我我看你，齊刷刷放下了大刀。'], [
    { t: '收下山寨寶庫的東西（武魄 +1，銀兩 +20，獲得一件隨機兵器）', f: () => { addWu(1); G.gold += 20; give(randomGear(2)); next(); } },
    { t: '讓嘍囉們解散回家種田（道心 +1，他們湊了 15 銀兩當謝禮，獲得「熱包子」）', f: () => { addDao(1); G.gold += 15; give('baozi'); next(); } },
  ]),
  pengci: () => ev('大爺爬起來了', ['碰瓷大爺拍拍屁股：「你這孩子居然不怕碰瓷……我這腰是真的疼。」'], [
    { t: '扶他起來，順便道歉（道心 +1，他偷偷教你一招「碰瓷」）', f: () => { addDao(1); give('pengci'); next(); } },
    { t: '搜他口袋（武魄 +1，銀兩 +12）', f: () => { addWu(1); G.gold += 12; next(); } },
  ]),
  xiaoxin: () => ev('光屁股的小孩', ['小孩坐在地上，眼眶含淚：「我要告訴媽媽！」', '一位大媽拎著菜籃子走來，看了看你，又看了看小孩，嘆了口氣：「又是他。」'], [
    { t: '買串糖葫蘆哄他（花 3 銀兩，道心 +1，學會「屁屁舞」）', f: () => { G.gold = Math.max(0, G.gold - 3); addDao(1); give('e_pigu'); next(); } },
    { t: '大媽心有愧疚，塞你 8 銀兩「醫藥費」（武魄 +1）', f: () => { addWu(1); G.gold += 8; next(); } },
  ]),
  dingdang: () => ev('百寶袋', ['多啦B夢嚇得把整個口袋翻了個底朝天：「別、別打！送你一個！只能選一個！」'], [
    { t: '要「空氣炮」（一次性 9 傷害）', f: () => { give('e_kongqipao'); next(); } },
    { t: '要「任意門」（一次性：丟對方手牌＋穿刺）', f: () => { give('e_renyimen'); next(); } },
    { t: '要「時光布」（一次性回復 7 生命）', f: () => { give('e_shiguangbu'); next(); } },
  ]),
  libai: () => ev('李白菜的詩稿', ['李白菜捂著胸口：「詩……詩已寫好，請少俠賜教。」', '他遞上一張紙：「床前明月光，地上鞋兩雙。舉頭望天空，低頭吃白糖。」'], [
    { t: '替他改兩個字（道心 +1，升級一張牌）', f: () => { addDao(1); upOne(); next(); } },
    { t: '拿詩稿去當鋪（武魄 +1，銀兩 +18）', f: () => { addWu(1); G.gold += 18; next(); } },
  ]),
  zhubao: () => ev('大媽的瓜子', ['大媽們把你圍在中間，其中一位抓了把瓜子塞你手裡：「小夥子瘦成這樣，有對象沒？」', '另一位已經拿出手機：「我外甥女，今年二十八……」'], [
    { t: '接受款待，嗑瓜子喝茶（道心 +1，回復 10 生命）', f: () => { addDao(1); G.hp = Math.min(G.maxHp, G.hp + 10); next(); } },
    { t: '婉拒相親，順走她的保溫杯（武魄 +1，獲得「保溫杯」）', f: () => { addWu(1); give('e_baowenbei'); next(); } },
  ]),
  kenan: () => ev('推理失敗', ['柯楠扶著眼鏡，臉色發白：「不可能……我的推理不會錯……真相只有一個……」', '「……哦，原來你是昨天偷吃我小籠包的那位。」'], [
    { t: '請教他推理的門道（道心 +1，獲得一項隨機天賦）', f: () => { addDao(1); const id = randomPerk(); if (id) { addPerk(id); } else G.gold += 15; next(); } },
    { t: '沒收他的麻醉手錶（武魄 +1，獲得「麻醉針」）', f: () => { addWu(1); give('e_mazuizhen'); next(); } },
  ]),
  mingmen: () => ev('魚板與拉麵', ['鳴門卷趴在地上：「為什麼……我的影分身都被你識破了……」', '他肚子叫了一聲，眼巴巴地看著街角的拉麵攤。'], [
    { t: '請他吃碗拉麵（5 銀兩，道心 +1，他教你「影分身之術」）', dis: G.gold < 5, f: () => { G.gold -= 5; addDao(1); give('e_yingfenshen'); next(); } },
    { t: '搶走他的苦無（武魄 +1，獲得「苦無」×2）', f: () => { addWu(1); give('e_kunai', 'e_kunai'); next(); } },
  ]),
  lufei: () => ev('大塊肉', ['路肥躺成了一個大字：「肉……我要吃肉……」', '他的手臂縮回來的時候，一路撞翻了三個攤位。'], [
    { t: '請他吃肉（8 銀兩，道心 +1，他分你兩塊「大塊肉」）', dis: G.gold < 8, f: () => { G.gold -= 8; addDao(1); give('e_roukuai', 'e_roukuai'); next(); } },
    { t: '摘走他的草帽拿去賣（武魄 +1，銀兩 +14）', f: () => { addWu(1); G.gold += 14; next(); } },
  ]),
  zhuzhuxia: () => ev('正義的棉花糖', ['朱朱俠被波波和菲菲扶著，嘴裡還在念叨：「正義……是不會缺席的……」', '他們走時留下了一袋棉花糖。'], [
    { t: '收下棉花糖（道心 +1，獲得「棉花糖」×2）', f: () => { addDao(1); give('e_mianhuatang', 'e_mianhuatang'); next(); } },
    { t: '教育他「正義也要先交保護費」（武魄 +1，銀兩 +10）', f: () => { addWu(1); G.gold += 10; next(); } },
  ]),
  wangdoo: () => ev('王多魚的真相', ['王多魚抱頭蹲地：「我也是被騙進來的！上線說只要再拉三個人頭……」', '他的名片上寫著：「首席財富自由規劃師（試用期）」。'], [
    { t: '勸他回頭是岸（道心 +1，他吐出騙來的 20 銀兩）', f: () => { addDao(1); G.gold += 20; next(); } },
    { t: '假裝入夥套他的情報（武魄 +1，獲得一張隨機 ★★ 卡牌）', f: () => { addWu(1); give(pick(cardPool().filter(k => CARDS[k].star === 2 && CARDS[k].type !== '兵器'), 1)[0]); next(); } },
  ]),
  jojo: () => ev('替身消散', ['啾啾單膝跪地，身後的虛影一點點散去：「你的……意志……值得尊敬……」', '他的姿勢擺得很奇妙，擺到一半腰閃了。'], [
    { t: '學他的「奇妙站姿」（道心 +1，獲得「奇妙站姿」）', f: () => { addDao(1); give('e_pose'); next(); } },
    { t: '要他的「替身出擊」心法（武魄 +1，獲得「替身出擊」）', f: () => { addWu(1); give('e_tishen'); next(); } },
  ]),
  chengguan: () => ev('城管的苦衷', ['城管大叔坐在路邊，摘下帽子擦汗：「我也是要吃飯的……上頭說今天要罰夠二十個。」'], [
    { t: '請他吃頓飯（10 銀兩，道心 +1，他送你「防暴盾」）', dis: G.gold < 10, f: () => { G.gold -= 10; addDao(1); give('e_fangbaodun'); next(); } },
    { t: '拿走他的「執法記錄儀」（武魄 +1，獲得「執法記錄儀」）', f: () => { addWu(1); give('e_jilu'); next(); } },
  ]),
  shaoye: () => ev('少爺哭了', ['趙四少抱著你的腿：「我爹會找你算賬的！……不不不，我給錢！別告訴我爹！」', '兩個保鏢默默地轉過身，假裝看風景。'], [
    { t: '收下賠罪金（武魄 +1，銀兩 +40）', f: () => { addWu(1); G.gold += 40; next(); } },
    { t: '讓他補發保鏢們欠的工錢（道心 +1，保鏢送你一件兵器）', f: () => { addDao(1); give(randomGear(2)); next(); } },
  ]),
};
