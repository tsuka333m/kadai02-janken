// 画面の表示だけを担当する（ゲームの進行はここに書かない）
import { CONFIG } from '../config';
import { ALL_HANDS, HANDS } from '../data/hands';
import { isFavorite, totalStock } from '../game/logic';
import type { Enemy, GameState, Hand, Result, Stock } from '../types';
import { byId, el } from './dom';
import { replay } from './effects';

const dom = {
  order: byId('order'),
  battleNo: byId('battle_no'),
  enemyName: byId('enemy_name'),
  enemyRates: byId('enemy_rates'),
  enemyLabel: byId('enemy_label'),
  myHand: byId('my_hand'),
  enemyHand: byId('pc_hands'),
  comment: byId('pc_comment'),
  judgment: byId('judgment'),
  stockTotal: byId('stock_total'),
  hands: byId('hands'),
  handButtons: Array.from(document.querySelectorAll<HTMLButtonElement>('#hands [data-hand]')),
  startScreen: byId('start_screen'),
  introList: byId('intro_list'),
  ruleText: byId('rule_text'),
  endScreen: byId('end_screen'),
  endTitle: byId('end_title'),
  endMessage: byId('end_message'),
  endSummary: byId('end_summary'),
};

/** 手のボタン一覧（イベント登録用） */
export const handButtons = dom.handButtons;

/** 確率表示（例：✊60% ✌️20% ✋20%）。得意な手は強調 */
function ratesNodes(enemy: Enemy): HTMLElement[] {
  return ALL_HANDS.map((h) =>
    el('span', isFavorite(enemy, h) ? 'rate fav' : 'rate', `${HANDS[h].emoji}${Math.round(enemy.rates[h] * 100)}%`),
  );
}

// ----- 開始画面・終了画面 -----

export function showStartScreen(order: readonly Enemy[]): void {
  dom.introList.replaceChildren(
    ...order.map((e, i) =>
      el('li', '',
        el('span', 'face', e.emoji),
        el('div', '', el('b', '', `${i + 1}体目：${e.role} ${e.name}`), el('br'), ...ratesNodes(e)),
      ),
    ),
  );
  dom.ruleText.replaceChildren(
    `・手札は ${order.length} バトル共通で各 ${CONFIG.handCount} 回。回復はしない`, el('br'),
    '・勝てば次の敵へ。あいこは手札を使って再勝負', el('br'),
    '・1度でも負けるか、手札が尽きたら GAME OVER',
  );
  dom.endScreen.classList.remove('show');
  dom.startScreen.classList.add('show');
}

export function hideStartScreen(): void {
  dom.startScreen.classList.remove('show');
}

export function showEndScreen(clear: boolean, message: string, state: GameState): void {
  dom.endTitle.textContent = clear ? '🏆 全勝クリア！' : 'GAME OVER';
  dom.endTitle.classList.toggle('clear', clear);
  dom.endTitle.classList.toggle('over', !clear);
  dom.endMessage.textContent = message;
  const [gu, cho, par] = state.stock;
  dom.endSummary.replaceChildren(
    `撃破数：${state.index} / ${state.order.length}`, el('br'),
    `残り手札：✊${gu}　✌️${cho}　✋${par}`,
  );
  dom.endScreen.classList.add('show');
}

// ----- バトル画面 -----

/** 出現順（現在の敵を強調、撃破済みは薄く）とバトル数 */
export function renderOrder(state: GameState): void {
  const nodes: HTMLElement[] = [];
  state.order.forEach((e, i) => {
    if (i > 0) nodes.push(el('span', 'arrow', '▶'));
    let cls = 'chip';
    if (i < state.index) cls += ' defeated';
    else if (i === state.index && state.screen !== 'start') cls += ' current';
    nodes.push(el('div', cls, el('span', 'face', e.emoji), e.role));
  });
  dom.order.replaceChildren(...nodes);
  const no = Math.min(state.index + 1, state.order.length);
  dom.battleNo.textContent = `バトル ${no}/${state.order.length}`;
}

/** 敵の名前と確率 */
export function renderEnemy(enemy: Enemy): void {
  dom.enemyName.textContent = `${enemy.emoji} ${enemy.role} ${enemy.name}`;
  dom.enemyRates.replaceChildren(...ratesNodes(enemy));
  dom.enemyLabel.textContent = enemy.name;
}

/** 手札の残り回数と、残り0のボタンの無効化 */
export function renderStock(stock: Stock): void {
  for (const h of ALL_HANDS) {
    const btn = dom.handButtons[h];
    btn.querySelector('.count')!.textContent = String(stock[h]);
    btn.classList.toggle('empty', stock[h] <= 0);
    btn.disabled = stock[h] <= 0;
  }
  dom.stockTotal.textContent = String(totalStock(stock));
}

export function lockHands(lock: boolean): void {
  dom.hands.classList.toggle('disabled', lock);
}

/** 対戦エリアを初期状態に戻す */
export function resetArena(): void {
  dom.myHand.textContent = '❔';
  dom.enemyHand.textContent = '❔';
  setJudgment('手を選んでね');
  setComment('');
}

export function showEnemyAppear(enemy: Enemy, no: number): void {
  dom.myHand.textContent = '❔';
  dom.enemyHand.textContent = enemy.emoji;
  replay(dom.enemyHand, 'pop');
  setJudgment(`${no}体目があらわれた！`);
  setComment(`「${enemy.lines.appear}」`);
}

export function showMyHand(hand: Hand): void {
  dom.myHand.textContent = HANDS[hand].emoji;
}

export function shakeMyHand(): void {
  replay(dom.myHand, 'shake');
}

export function showEnemyHand(hand: Hand): void {
  dom.enemyHand.textContent = HANDS[hand].emoji;
  replay(dom.enemyHand, 'pop');
}

/** 敵の手をシャッフル表示する。戻り値の関数を呼ぶと止まる */
export function startEnemyShuffle(): () => void {
  const timer = setInterval(() => {
    dom.enemyHand.textContent = HANDS[ALL_HANDS[Math.floor(Math.random() * 3)]].emoji;
  }, CONFIG.shuffleInterval);
  return () => clearInterval(timer);
}

/** 掛け声や結果の見出し。result を渡すと色が付く */
export function setJudgment(text: string, result?: Result): void {
  dom.judgment.textContent = text;
  dom.judgment.classList.remove('win', 'lose', 'draw');
  if (result) dom.judgment.classList.add(result);
}

export function popJudgment(): void {
  replay(dom.judgment, 'pop');
}

export function setComment(text: string): void {
  dom.comment.textContent = text;
}
