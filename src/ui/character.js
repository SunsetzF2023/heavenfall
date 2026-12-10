/* ================= 動態角色 =================
   仿月圓之夜的「活」角色：平時呼吸起伏（csIdle），鼠標移上去會
   晃動並彈出台詞氣泡，點擊會向前一撲。沒有立繪的角色回退 null，
   調用方維持原樣。
*/
import charHanya from '../assets/char-hanya.webp';
import charGoose from '../assets/char-goose.webp';
import charWangda from '../assets/char-wangda.webp';
import charWangsan from '../assets/char-wangsan.webp';
import charDadangjia from '../assets/char-dadangjia.webp';
import charZhaotiezhu from '../assets/char-zhaotiezhu.webp';
import charCunzhang from '../assets/char-cunzhang.webp';
import charPeddler from '../assets/char-peddler.webp';
import charStoryteller from '../assets/char-storyteller.webp';
import charTiger from '../assets/char-tiger.webp';
import charWolf from '../assets/char-wolf.webp';
import charBandit from '../assets/char-bandit.webp';
import { h } from './dom.js';

import char_dog from '../assets/char-dog.webp';
import char_dazui from '../assets/char-dazui.webp';
import char_liubanxian from '../assets/char-liubanxian.webp';
import char_huangmao from '../assets/char-huangmao.webp';
import char_xiaokun from '../assets/char-xiaokun.webp';
import char_boar from '../assets/char-boar.webp';
import char_snake from '../assets/char-snake.webp';
import char_monkey from '../assets/char-monkey.webp';
import char_qingxu from '../assets/char-qingxu.webp';
import char_zhoutong from '../assets/char-zhoutong.webp';
import char_erdangjia from '../assets/char-erdangjia.webp';
import char_pengci from '../assets/char-pengci.webp';
import char_waimai from '../assets/char-waimai.webp';
import char_xiaoxin from '../assets/char-xiaoxin.webp';
import char_dingdang from '../assets/char-dingdang.webp';
import char_libai from '../assets/char-libai.webp';
import char_zhubao from '../assets/char-zhubao.webp';
import char_kenan from '../assets/char-kenan.webp';
import char_mingmen from '../assets/char-mingmen.webp';
import char_lufei from '../assets/char-lufei.webp';
import char_zhuzhuxia from '../assets/char-zhuzhuxia.webp';
import char_wangdoo from '../assets/char-wangdoo.webp';
import char_jojo from '../assets/char-jojo.webp';
import char_wufan from '../assets/char-wufan.webp';
import char_aoteman from '../assets/char-aoteman.webp';
import char_baidan from '../assets/char-baidan.webp';
import char_chengguan from '../assets/char-chengguan.webp';
import char_shaoye from '../assets/char-shaoye.webp';
import char_mimic from '../assets/char-mimic.webp';

import char_wangshen from '../assets/char-wangshen.webp';
import char_wangmama from '../assets/char-wangmama.webp';
import char_lisao from '../assets/char-lisao.webp';
import char_zhangdage from '../assets/char-zhangdage.webp';
import char_beggar from '../assets/char-beggar.webp';
import char_shusheng from '../assets/char-shusheng.webp';
import char_blackmerchant from '../assets/char-blackmerchant.webp';
import char_cat from '../assets/char-cat.webp';
import img_scene_spring from '../assets/scene-spring.webp';
import img_scene_well from '../assets/scene-well.webp';
import img_scene_furnace from '../assets/scene-furnace.webp';
import img_scene_chest from '../assets/scene-chest.webp';
import img_scene_wine from '../assets/scene-wine.webp';
import img_scene_bundle from '../assets/scene-bundle.webp';
import img_scene_gate from '../assets/scene-gate.webp';
import img_scene_snowroad from '../assets/scene-snowroad.webp';
import img_scene_gamble from '../assets/scene-gamble.webp';
import img_scene_herb from '../assets/scene-herb.webp';

export const CHAR_ART = {
  hanya: charHanya,
  goose: charGoose,
  wangda: charWangda,
  wangsan: charWangsan,
  dadangjia: charDadangjia,
  boss: charZhaotiezhu,
  cunzhang: charCunzhang,
  peddler: charPeddler,
  storyteller: charStoryteller,
  tiger: charTiger,
  wolf: charWolf,
  bandit: charBandit,
  wangshen: char_wangshen, wangmama: char_wangmama, lisao: char_lisao,
  zhangdage: char_zhangdage, beggar: char_beggar, shusheng: char_shusheng,
  blackmerchant: char_blackmerchant, cat: char_cat,

  dog: char_dog,
  dazui: char_dazui,
  liubanxian: char_liubanxian,
  huangmao: char_huangmao,
  xiaokun: char_xiaokun,
  boar: char_boar,
  snake: char_snake,
  monkey: char_monkey,
  qingxu: char_qingxu,
  zhoutong: char_zhoutong,
  erdangjia: char_erdangjia,
  pengci: char_pengci,
  waimai: char_waimai,
  xiaoxin: char_xiaoxin,
  dingdang: char_dingdang,
  libai: char_libai,
  zhubao: char_zhubao,
  kenan: char_kenan,
  mingmen: char_mingmen,
  lufei: char_lufei,
  zhuzhuxia: char_zhuzhuxia,
  wangdoo: char_wangdoo,
  jojo: char_jojo,
  wufan: char_wufan,
  aoteman: char_aoteman,
  baidan: char_baidan,
  chengguan: char_chengguan,
  shaoye: char_shaoye,
  mimic: char_mimic,

};

/* 台詞氣泡：一句話立住角色 */
export const CHAR_BARKS = {
  hanya: '天宗，都看著。',
  goose: '嘎——！！',
  wangda: '在林家村，先問過我王大。',
  wangsan: '過路費，懂不懂規矩？',
  dadangjia: '一個都不能少，都得交錢。',
  boss: '拳頭，就是道理。',
  cunzhang: '年輕人，慢些走。',
  peddler: '走過路過，不要錯過！',
  storyteller: '且聽我，慢慢道來——',
  tiger: '（低沉的吼聲，震得地面發顫）',
  wolf: '（狼嚎由遠及近）',
  bandit: '此山是我栽！',
  wangshen: '孩子，外面的人心比狼還壞。', wangmama: '醬菜……給你留著。', lisao: '他出村那天，也是這樣的天氣。',
  zhangdage: '仙人哪有包子實在！', beggar: '行行好……', shusheng: '請問武道城……往哪走？',
  blackmerchant: '噓——小聲點。', cat: '喵——（盯著你的包袱）',

  dog: '汪！汪汪！',
  dazui: '大家快來看啊——！',
  liubanxian: '我掐指一算……你有血光之災。',
  huangmao: '在這片，我阿杰說了算。',
  xiaokun: '看我的！這球踢去武道城！',
  boar: '（低頭，刨土，衝鋒）',
  snake: '嘶嘶——',
  monkey: '（盯著你的錢袋）',
  qingxu: '貧道觀你骨骼清奇……',
  zhoutong: '這一屆，總該輪到我了吧。',
  erdangjia: '大當家說了，一個都不能少。',
  pengci: '哎喲！你撞到我了！',
  waimai: '誤時者，以命相抵。',
  xiaoxin: '嘻嘻，有錢人！',
  dingdang: '什麼都賣，什麼都有！',
  libai: '不如……賦詩一首。',
  zhubao: '廣場是我們的！',
  kenan: '六扇門辦案。',
  mingmen: '……又有人，要進閣嗎？',
  lufei: '看客們，瞧好了！',
  zhuzhuxia: '義結金蘭，同進同退！',
  wangdoo: '朋友，聽過成功學嗎？',
  jojo: '我的武魂，無形無相。',
  wufan: '哈哈哈哈！再來一拳！',
  aoteman: '我曾經……也是天上的。',
  baidan: '（蛋殼上的符文微微發亮）',
  chengguan: '兵器不許擺攤！統統沒收！',
  shaoye: '知道我爹是誰嗎？',
  mimic: '……早就想吃人了！',

};

/* 生成一個動態角色。size: 'lg'（事件頁）/ 'md'（戰鬥）/ 'sm'（書頁小圖） */
export function charSprite(key, size = 'md', bark) {
  const src = CHAR_ART[key];
  if (!src) return null;
  const line = bark || CHAR_BARKS[key];
  const el = h('div', { cls: `charsprite cs-${size}` },
    h('div', { cls: 'cs-glow' }),
    h('div', { cls: 'cs-shadow' }),
    h('img', { cls: 'cs-img', src, alt: key, draggable: false }),
    line && size !== 'sm' ? h('div', { cls: 'cs-bubble' }, line) : null);
  /* 點擊前撲一下 */
  el.addEventListener('click', () => {
    el.classList.remove('cs-poke');
    void el.offsetWidth;
    el.classList.add('cs-poke');
  });
  return el;
}

/* ---- 場景插畫：給沒有人物的事件頁配畫面 ---- */
export const SCENE_ART = {
  'scene-spring': img_scene_spring,
  'scene-well': img_scene_well,
  'scene-furnace': img_scene_furnace,
  'scene-chest': img_scene_chest,
  'scene-wine': img_scene_wine,
  'scene-bundle': img_scene_bundle,
  'scene-gate': img_scene_gate,
  'scene-snowroad': img_scene_snowroad,
  'scene-gamble': img_scene_gamble,
  'scene-herb': img_scene_herb,
};

export function sceneSprite(key) {
  const src = SCENE_ART[key];
  if (!src) return null;
  return h('div', { cls: 'scenesprite' }, h('img', { src, alt: key, draggable: false }));
}
