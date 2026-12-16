/* 番茄風隨機姓名：姓氏 × 表字 */
import { pick } from './utils.js';

const SURNAMES = ['林', '秦', '李', '沈', '顧', '蘇', '葉', '楚', '蕭', '江', '陸', '溫', '燕', '白', '夜'];
const GIVEN_M = ['問天', '行歌', '雲闕', '長風', '知寒', '驚鴻', '聽瀾', '照影', '無塵', '臨淵', '既白', '扶搖', '望舒', '千帆', '孤舟'];
const GIVEN_F = ['雪衣', '疏影', '聽雨', '棲梧', '弄月', '挽星', '清商', '照水', '眠霜', '辭鏡', '拾憶', '驚鵲', '南絮', '映棠', '見山'];

export function randomNames(gender, n = 3) {
  const pool = gender === 'f' ? GIVEN_F : GIVEN_M;
  return pick(SURNAMES, n).map((s, i) => s + pick(pool, 3)[i % 3]);
}
export function randomName(gender) {
  return pick(SURNAMES, 1)[0] + pick(gender === 'f' ? GIVEN_F : GIVEN_M, 1)[0];
}
