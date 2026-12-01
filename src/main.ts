// エントリーポイント：見た目を読み込み、操作（イベント）をゲームにつなぐ
import './style.css';
import { byId } from './ui/dom';
import { handButtons } from './ui/render';
import { currentScreen, newGame, play, startBattle } from './game/game';
import type { Hand } from './types';

const KEY_TO_HAND: Record<string, Hand> = { '1': 0, '2': 1, '3': 2 };

// 手のボタン
handButtons.forEach((btn) => {
  btn.addEventListener('click', () => play(Number(btn.dataset.hand) as Hand));
});

byId('start_btn').addEventListener('click', startBattle);
byId('retry_btn').addEventListener('click', newGame);

// キーボード 1/2/3 で手を出す。Enter で開始・もう一度
document.addEventListener('keydown', (e) => {
  if (e.key in KEY_TO_HAND) {
    play(KEY_TO_HAND[e.key]);
  } else if (e.key === 'Enter') {
    const screen = currentScreen();
    if (screen === 'battle') return; // バトル中はボタンの通常動作に任せる
    e.preventDefault(); // フォーカス中のボタンとの二重実行を防ぐ
    if (screen === 'start') startBattle();
    else newGame();
  }
});

newGame();
