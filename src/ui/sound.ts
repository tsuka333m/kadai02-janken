// 効果音（Web Audio API で鳴らすので、音声ファイルは不要）
import type { Hand } from '../types';

let ctx: AudioContext | null = null;

/** AudioContext は最初の操作（クリックやキー入力）のときに作る。ブラウザの自動再生制限のため */
function audio(): AudioContext {
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** 手ごとの音の高さ（Hz）。グー:低め チョキ:中 パー:高め */
const HAND_PITCH: Record<Hand, number> = { 0: 523, 1: 659, 2: 784 };

/** 「ポン」と短く鳴らす。音程を少し下げながら素早く消す */
function blip(freq: number, duration = 0.12, volume = 0.25): void {
  const ac = audio();
  const now = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq * 1.5, now);
  osc.frequency.exponentialRampToValueAtTime(freq, now + duration * 0.5);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain).connect(ac.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** 手のボタンを押したときの音 */
export function playHandSound(hand: Hand): void {
  try {
    blip(HAND_PITCH[hand]);
  } catch {
    // 音が出せない環境でもゲームは続ける
  }
}
