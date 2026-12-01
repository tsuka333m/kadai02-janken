// ゲームの進行（状態を持ち、ルールで判断し、表示を呼び出す）
import { CONFIG } from '../config';
import { ENEMIES } from '../data/enemies';
import { CALLS, RESULT_LABELS } from '../data/hands';
import type { Enemy, GameState, Hand, Screen } from '../types';
import { confetti } from '../ui/effects';
import * as ui from '../ui/render';
import { playHandSound } from '../ui/sound';
import { decideEnemyHand, judge, pick, shuffled, totalStock } from './logic';

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const state: GameState = {
  order: [],
  index: 0,
  stock: [0, 0, 0],
  isAiko: false,
  playing: false,
  screen: 'start',
};

function currentEnemy(): Enemy {
  return state.order[state.index];
}

export function currentScreen(): Screen {
  return state.screen;
}

/** ゲーム開始：出現順を決めて開始画面に表示する */
export function newGame(): void {
  state.order = shuffled(ENEMIES);
  state.index = 0;
  state.stock = [CONFIG.handCount, CONFIG.handCount, CONFIG.handCount];
  state.isAiko = false;
  state.playing = false;
  state.screen = 'start';

  ui.renderOrder(state);
  ui.renderEnemy(currentEnemy());
  ui.renderStock(state.stock);
  ui.resetArena();
  ui.lockHands(true);
  ui.showStartScreen(state.order);
}

/** 開始画面を閉じて1体目とのバトルへ */
export function startBattle(): void {
  if (state.screen !== 'start') return;
  ui.hideStartScreen();
  state.screen = 'battle';
  enterEnemy();
}

/** 敵の登場 */
function enterEnemy(): void {
  state.isAiko = false;
  state.playing = false;
  ui.renderOrder(state);
  ui.renderEnemy(currentEnemy());
  ui.showEnemyAppear(currentEnemy(), state.index + 1);
  ui.lockHands(false);
}

/** メインの処理：じゃんけんする */
export async function play(me: Hand): Promise<void> {
  if (state.screen !== 'battle' || state.playing) return;
  if (state.stock[me] <= 0) return; // 残り0の手は出せない
  state.playing = true;
  ui.lockHands(true);
  playHandSound(me);

  state.stock[me]--;
  ui.renderStock(state.stock);
  ui.showMyHand(me);
  ui.setComment('');

  // 「じゃん」「けん」「ぽん！」の掛け声＋敵の手をシャッフル
  const stopShuffle = ui.startEnemyShuffle();
  for (const call of state.isAiko ? CALLS.aiko : CALLS.normal) {
    await sleep(CONFIG.callInterval);
    ui.setJudgment(call);
    ui.popJudgment();
  }
  stopShuffle();

  await resolve(me, decideEnemyHand(currentEnemy()));
}

/** 結果を表示して、次の進行を決める */
async function resolve(me: Hand, enemyHand: Hand): Promise<void> {
  const enemy = currentEnemy();
  const result = judge(me, enemyHand);

  ui.showEnemyHand(enemyHand);
  ui.setJudgment(RESULT_LABELS[result], result);
  ui.setComment(`${enemy.emoji}「${pick(enemy.lines[result])}」`);

  switch (result) {
    case 'win':
      confetti(25);
      state.index++;
      ui.renderOrder(state);
      await sleep(CONFIG.nextDelay);
      if (state.index >= state.order.length) {
        // 最後の敵に勝てば、手札が0でもクリア
        endGame(true, `${state.order.length}体すべての敵を倒した！`);
      } else if (totalStock(state.stock) === 0) {
        endGame(false, '手札が尽きてしまった…');
      } else {
        enterEnemy();
      }
      return;

    case 'lose':
      ui.shakeMyHand();
      await sleep(CONFIG.nextDelay);
      endGame(false, `${enemy.role} ${enemy.name} に負けてしまった…`);
      return;

    case 'draw':
      state.isAiko = true;
      if (totalStock(state.stock) === 0) {
        await sleep(CONFIG.nextDelay);
        endGame(false, 'あいこのまま手札が尽きてしまった…');
        return;
      }
      state.playing = false;
      ui.lockHands(false);
      return;
  }
}

/** 終了画面へ */
function endGame(clear: boolean, message: string): void {
  state.screen = 'end';
  ui.lockHands(true);
  ui.showEndScreen(clear, message, state);
  if (clear) confetti(60);
}
