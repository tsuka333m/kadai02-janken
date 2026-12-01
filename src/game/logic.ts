// ゲームのルール（画面に触らない純粋な計算だけを置く）
import { ALL_HANDS } from '../data/hands';
import type { Enemy, Hand, Rates, Result, Stock } from '../types';

/** 配列からランダムに1つ選ぶ */
export function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** 配列をシャッフルした新しい配列を返す（フィッシャー–イェーツ法） */
export function shuffled<T>(arr: readonly T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 得意な手が1つ：その手が rate、残り2つは均等に割る */
export function favorOne(fav: Hand, rate: number): Rates {
  const other = (1 - rate) / 2;
  return ALL_HANDS.map((h) => (h === fav ? rate : other)) as Rates;
}

/** 得意な手が2つ：その2つが rate ずつ、残り1つは余り（rate=0.5 なら 0） */
export function favorTwo(a: Hand, b: Hand, rate: number): Rates {
  const other = 1 - rate * 2;
  return ALL_HANDS.map((h) => (h === a || h === b ? rate : other)) as Rates;
}

/** その手が敵の得意な手（確率が最大の手）か */
export function isFavorite(enemy: Enemy, hand: Hand): boolean {
  return enemy.rates[hand] === Math.max(...enemy.rates);
}

/** 敵の手を確率に従って決める */
export function decideEnemyHand(enemy: Enemy, random: () => number = Math.random): Hand {
  const r = random();
  let acc = 0;
  for (const h of ALL_HANDS) {
    acc += enemy.rates[h];
    if (r < acc) return h;
  }
  // 小数の誤差対策：確率が0でない最後の手
  return ALL_HANDS.filter((h) => enemy.rates[h] > 0).pop() ?? 2;
}

/** 勝敗判定（プレイヤーから見た結果） */
export function judge(me: Hand, enemy: Hand): Result {
  const r = (me - enemy + 3) % 3;
  if (r === 0) return 'draw';
  if (r === 2) return 'win';
  return 'lose';
}

export function totalStock(stock: Stock): number {
  return stock[0] + stock[1] + stock[2];
}
