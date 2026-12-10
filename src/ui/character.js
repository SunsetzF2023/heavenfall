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
