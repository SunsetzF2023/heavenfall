/* ================= 敵人：第二章（武道城）與第一章新首領 =================
   特殊欄位：
     onBattle(e, p)    開戰時呼叫（設定護衛、橡膠等開局狀態）
     onTurn(e, p, n)   每個敵人回合開始時呼叫，n 為第幾個敵人回合（變身、倒計時、孵化）
     crewAtk           每個護衛替持有者攻擊增傷
     after             戰後事件 key（見 events2.js）
   人物皆為惡搞諧音，與原作無關。
*/
import { log, loseHp } from './engine/combat.js';

const hpHalf = e => e.hp * 2 <= e.maxHp;

export const ENEMIES2 = {
  dadangjia: { name: '黑風寨大當家 鐵山', lv: 3, hp: 44, ap: 1, qi: 2, draw: 2, boss: true, deck: ['e_dadao', 'e_dadao', 'e_haoling', 'e_haoling', 'e_tiebi', 'e_xuli', 'e_yunqi', 'e_jiuwan', 'e_zhongquan'], exp: 5, gold: [20, 25],
    crewAtk: 2, onBattle: e => { e.st.crew = 1; e.st.crewAtk = 2; }, intro: '「二弟被你收拾了？有種！老子的大刀，今天就讓你開開眼！」（他身後站著一個舉旗的嘍囉）', after: 'dadangjia' },
  pengci: { name: '碰瓷大爺', lv: 3, hp: 22, ap: 1, qi: 0, draw: 2, deck: ['e_pengci', 'e_pengci', 'e_aiyou', 'e_laoquan', 'e_laoquan', 'e_peiqian'], exp: 2, gold: [6, 10], intro: '「哎喲！你撞到我了！扶我起來！先賠五十兩！」（他倒下的姿勢極其標準）', after: 'pengci' },
  waimai: { name: '閃送哥 阿速', lv: 3, hp: 18, ap: 3, qi: 0, draw: 3, deck: ['e_shansong', 'e_shansong', 'e_shansong', 'e_chaoshi', 'e_dingdan', 'e_chaping'], exp: 2, gold: [5, 9], intro: '「您的牌局已超時！騎手正在以每小時四十公里的速度向您衝來！」' },
  xiaoxin: { name: '蠟筆小心', lv: 3, hp: 20, ap: 1, qi: 1, draw: 2, deck: ['e_pigu', 'e_pigu', 'e_qingjiao', 'e_dongganchaoren', 'e_yuebing'], exp: 2, gold: [4, 8], intro: '「大象～大象～你的鼻子怎麼這麼長～」（他轉身，露出一個光溜溜的屁股）', after: 'xiaoxin' },
  dingdang: { name: '多啦B夢', lv: 3, hp: 24, ap: 1, qi: 2, draw: 2, deck: ['e_baibaodai', 'e_baibaodai', 'e_tongluoshao', 'e_maoquan', 'e_maoquan'], exp: 3, gold: [6, 10], intro: '「大雄……不對，這位少俠！請你等一下，我的百寶袋裡有好東西！」（他從肚子上的口袋裡掏出了一隻拖鞋）', after: 'dingdang' },
  libai: { name: '詩仙公子 李白菜', lv: 4, hp: 24, ap: 1, qi: 2, draw: 2, deck: ['e_chuangqian', 'e_juoutou', 'e_jingyesi', 'e_hejiu', 'e_shiyi', 'e_shiyi'], exp: 3, gold: [8, 12], intro: '「在下李白菜，詩仙之後。今日邂逅少俠，不如賦詩一首……」（他念的是你的墓誌銘）', after: 'libai' },
  zhubao: { name: '廣場舞大媽團', lv: 4, hp: 26, ap: 1, qi: 1, draw: 2, deck: ['e_guangchangwu', 'e_guangchangwu', 'e_xiaopingguo', 'e_dama', 'e_dama', 'e_qiangzuo', 'e_baowenbei'], exp: 3, gold: [8, 12],
    onBattle: e => { e.st.crew = 2; }, intro: '「小蘋果」的前奏炸響了整個廣場。大媽們整齊劃一地轉過頭，盯住了你。', after: 'zhubao' },
  kenan: { name: '名偵探 柯楠', lv: 4, hp: 22, ap: 1, qi: 2, draw: 2, deck: ['e_mazuizhen', 'e_zhenxiang', 'e_tuili', 'e_tuili', 'e_zuqiu', 'e_zuqiu'], exp: 3, gold: [8, 12], intro: '「真相只有一個！」（你還沒開口，他已經替你把口供寫好了。手錶上的指針對準了你的脖子）', after: 'kenan' },
  mingmen: { name: '火鷹忍者 鳴門卷', lv: 4, hp: 24, ap: 1, qi: 2, draw: 2, deck: ['e_yingfenshen', 'e_yingfenshen', 'e_luoxuan', 'e_kunai', 'e_kunai', 'e_yinshen', 'e_laimian'], exp: 3, gold: [8, 12], intro: '「我要成為火鷹！相信我吧！」（他的頭髮像一團旋渦，腰間掛著一串魚板）', after: 'mingmen' },
  lufei: { name: '橡皮人 路肥', lv: 4, hp: 28, ap: 1, qi: 0, draw: 2, deck: ['e_xiangpihuojian', 'e_xiangpihuojian', 'e_gatling', 'e_tanli', 'e_roukuai'], exp: 3, gold: [8, 12],
    onBattle: e => { e.st.rubber = 2; }, intro: '「我要成為海賊玉！」（他把手臂拉長到三丈外，你眼睜睜看著拳頭從遠方襲來。穿的是拖鞋）', after: 'lufei' },
  zhuzhuxia: { name: '朱朱俠', lv: 4, hp: 28, ap: 1, qi: 1, draw: 2, deck: ['e_mianhuatang', 'e_mianhuatang', 'e_chaojifeipu', 'e_youqing', 'e_kouhao', 'e_zhuduiyou'], exp: 3, gold: [8, 12],
    onBattle: e => { e.st.crew = 2; e.st.crewAtk = 1; }, intro: '「正義的豬豬……不對，朱朱俠！我帶著我的夥伴波波和菲菲來啦！棉花糖在此！」', after: 'zhuzhuxia' },
  wangdoo: { name: '傳銷頭子 王多魚', lv: 4, hp: 26, ap: 1, qi: 1, draw: 2, deck: ['e_lara', 'e_lara', 'e_xinao', 'e_caifu', 'e_dabing', 'e_chenggongxue'], exp: 3, gold: [8, 14],
    onBattle: e => { e.st.crewAtk = 1; }, intro: '「朋友，你有想過躺著賺錢嗎？只要拉三個人頭，下個月就財富自由！」', after: 'wangdoo' },
  jojo: { name: '替身使者 啾啾', lv: 5, hp: 30, ap: 1, qi: 1, draw: 2, deck: ['e_oula', 'e_wuda', 'e_wuda', 'e_pose', 'e_pose', 'e_tishen'], exp: 4, gold: [10, 14],
    onBattle: e => { e.st.crew = 1; }, onTurn: e => { if ((e.st.crew || 0) < 2) { e.st.crew = (e.st.crew || 0) + 1; log(`${e.name} 的替身重新凝聚了（護衛 ${e.st.crew}）`); } },
    intro: '「你，剛剛是不是想用『多段攻擊』？」（他身後浮現一個肌肉人形的虛影，拳頭正在發光）', after: 'jojo' },
  hanya: { name: '問罪使 寒鴉', lv: 8, hp: 55, ap: 2, qi: 3, draw: 3, boss: true, deck: ['e_yayu', 'e_yayu', 'e_suolian', 'e_suolian', 'e_wenzuiyin', 'e_wenzuiyin', 'e_hanbi'], exp: 0, gold: [0, 0],
    intro: '黑衣人肩頭的烏鴉歪著頭看你，像在打量一件祭品。「林家的事，二十年前就該了結。」' },
  // ---- 精英 ----
  wufan: { name: '悟飯糰', lv: 5, hp: 32, ap: 1, qi: 1, draw: 2, elite: true, deck: ['e_juqi', 'e_juqi', 'e_guipai', 'e_wuquan', 'e_wuquan', 'e_maodou'], exp: 4, gold: [12, 18],
    onTurn: e => { if (!e.st.sj && hpHalf(e)) { e.st.sj = 1; e.draw += 1; e.st.dmgScale = (e.st.dmgScale || 0) + 2; e.st.charge = (e.st.charge || 0) + 3; log(`${e.name} 的頭髮豎了起來——「超級賽芽人覺醒！」（抽牌 +1，傷害 +2）`); } },
    intro: '「我吃的飯糰，每一顆都是母親的愛！」（他的頭髮正在悄悄變色）' },
  aoteman: { name: '墮仙人 莫問天', lv: 5, hp: 30, ap: 2, qi: 2, draw: 2, elite: true, deck: ['e_guangxian', 'e_aoquan', 'e_aoquan', 'e_aotiti', 'e_guangzhao'], exp: 4, gold: [12, 18], after: 'aoteman',
    onBattle: e => { e.st.dmgScale = (e.st.dmgScale || 0) + 3; },
    onTurn: (e, p, n) => {
      if (n === 3) log('他護在心口的最後一點仙光，開始碎裂了。');
      if (n >= 4 && !e.st.tired) { e.st.tired = 1; e.apMax = 1; e.draw = 1; e.st.dmgScale = 0; log(`${e.name} 的殘存修為燒完了！（行動力、抽牌、傷害全部下降）`); }
      if (n >= 4) loseHp(e, 4);
    },
    intro: '「別怕。我不是天宗派來的。」他笑得疲憊，「我只是……跟你爹一樣，從上面掉下來的人。殘存的修為只夠燒三回合——三回合後，我就是個廢人了。」（前三回合極強，之後迅速衰弱）' },
  baidan: { name: '進擊的巨蛋', lv: 5, hp: 36, ap: 1, qi: 0, draw: 2, elite: true, deck: ['e_dandazhuang', 'e_dandazhuang', 'e_zhuo', 'e_danke', 'e_judan'], exp: 4, gold: [12, 18],
    onTurn: e => {
      if (e.st.hatched) return;
      if (hpHalf(e)) { e.st.hatched = 1; e.armor = 0; e.apMax += 1; e.draw += 1; e.st.dmgScale = (e.st.dmgScale || 0) + 3; log('巨蛋殼裂開了——裡面是一隻更大的雞！（行動力 +1，抽牌 +1，傷害 +3）'); }
      else { e.armor = 12; log(`${e.name} 的蛋殼硬化（護甲 12）`); }
    },
    intro: '一顆比城門還高的蛋擋在街上。蛋殼上寫著：「禁止敲擊」。' },
  chengguan: { name: '城管大叔', lv: 4, hp: 30, ap: 1, qi: 1, draw: 2, elite: true, deck: ['e_mushou', 'e_mushou', 'e_zhuifa', 'e_jilu', 'e_fadan', 'e_fangbaodun'], exp: 4, gold: [12, 18], intro: '「那邊那個！兵器不許擺攤！統統沒收！」（他是全城跑得最快的人）', after: 'chengguan' },
  shaoye: { name: '紈絝少爺 趙四少', lv: 5, hp: 34, ap: 1, qi: 2, draw: 2, elite: true, deck: ['e_tongshen', 'e_wodie', 'e_shuaibiao', 'e_baobiao', 'e_baobiao', 'e_chaopiao'], exp: 5, gold: [20, 30],
    onBattle: e => { e.st.crew = 2; }, intro: '「知道我爹是誰嗎？縣太爺！來人啊，給我把這個窮鬼的包袱搜了！」（兩個保鏢摩拳擦掌）', after: 'shaoye' },
  mimic: { name: '寶箱怪', lv: 3, hp: 26, ap: 1, qi: 0, draw: 2, elite: true, deck: ['e_yaoxiang', 'e_yaoxiang', 'e_tunjin', 'e_guanggai', 'e_shetou'], exp: 3, gold: [18, 25], intro: '箱子突然張開，露出滿口獠牙和一根長長的舌頭：「……早就想吃人了！」' },
};
