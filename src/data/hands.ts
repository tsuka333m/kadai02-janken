import type { Hand, HandInfo, Result } from '../types';

/** 添字が Hand（0:グー 1:チョキ 2:パー）に対応 */
export const HANDS: Record<Hand, HandInfo> = [
  { name: 'グー', emoji: '✊' },
  { name: 'チョキ', emoji: '✌️' },
  { name: 'パー', emoji: '✋' },
];

export const ALL_HANDS: readonly Hand[] = [0, 1, 2];

/** 結果の見出し */
export const RESULT_LABELS: Record<Result, string> = {
  win: '撃破！🎉',
  lose: 'やられた…😢',
  draw: 'あいこ！もう一回！',
};

export const CALLS = {
  normal: ['じゃん', 'けん', 'ぽん！'],
  aiko: ['あい', 'こで', 'しょ！'],
} as const;
