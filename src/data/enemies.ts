import { CONFIG } from '../config';
import { favorOne, favorTwo } from '../game/logic';
import type { Enemy } from '../types';

/**
 * 敵データ。敵を増やすときは、ここに追加するだけで出現順・バトル数に反映されます
 * 手の番号は 0:グー 1:チョキ 2:パー
 */
export const ENEMIES: readonly Enemy[] = [
  {
    role: 'グー使い',
    name: 'ガンテツ',
    emoji: '🗿',
    rates: favorOne(0, CONFIG.favoriteRate),
    lines: {
      appear: 'オレの拳は岩より硬いぞ！',
      win: ['オレの拳が…砕けた…！', 'まさか紙に包まれるとは…'],
      lose: ['ゴツン！とな。', '拳こそ最強だ！'],
      draw: ['むっ、力比べか！', 'もう一発いくぞ！'],
    },
  },
  {
    role: 'チョキ使い',
    name: 'キリコ',
    emoji: '🦀',
    rates: favorOne(1, CONFIG.favoriteRate),
    lines: {
      appear: 'チョキチョキ…切り刻んであげる',
      win: ['ハサミが…欠けちゃった…', 'ちょっと切れ味が足りなかったわ'],
      lose: ['チョッキン♪', 'あなたの作戦、切り裂いたわ'],
      draw: ['あら、気が合うわね', 'まだまだ切るわよ！'],
    },
  },
  {
    role: 'パー使い',
    name: 'ヒラリ',
    emoji: '🐙',
    rates: favorOne(2, CONFIG.favoriteRate),
    lines: {
      appear: 'ふわり、ひらり。包んであげよう',
      win: ['ボクの手が…切られた…！', 'ひらりとかわせなかった…'],
      lose: ['ふわっと包んで、おしまい', 'ひらり〜ん♪'],
      draw: ['ひらひら、互角だね', 'もう一度、ひらり！'],
    },
  },
  {
    role: 'グーパー使い',
    name: 'パクパク',
    emoji: '🐊',
    rates: favorTwo(0, 2, CONFIG.pairRate),
    lines: {
      appear: 'パクッと閉じて、パーッと開く！',
      win: ['パクパク…もう食べられない…', '閉じるか開くか、読まれてた…！'],
      lose: ['パクッ！いただきます', '閉じても開いても、ボクの勝ち'],
      draw: ['パクパク、同じだね', 'もう一口！'],
    },
  },
  {
    role: 'パーチョキ使い',
    name: 'アゲハ',
    emoji: '🦋',
    rates: favorTwo(2, 1, CONFIG.pairRate),
    lines: {
      appear: 'ひらいて、はさんで、ひらひらり',
      win: ['羽が…たたまれちゃった…', 'ひらひら…落ちていく…'],
      lose: ['ひらりと舞って、おしまい', '羽ばたきの勝ちね'],
      draw: ['同じ風に乗ったわね', 'もう一度、舞いましょう'],
    },
  },
];
