/** 手。0:グー 1:チョキ 2:パー */
export type Hand = 0 | 1 | 2;

/** プレイヤーから見た勝敗 */
export type Result = 'win' | 'lose' | 'draw';

/** 今どの画面か */
export type Screen = 'start' | 'battle' | 'end';

/** 手札の残り回数 [グー, チョキ, パー] */
export type Stock = [number, number, number];

/** 敵が各手を出す確率 [グー, チョキ, パー]（合計 1） */
export type Rates = [number, number, number];

export interface HandInfo {
  name: string;
  emoji: string;
}

export interface Enemy {
  /** 肩書き（例：グー使い） */
  role: string;
  /** 名前（例：ガンテツ） */
  name: string;
  emoji: string;
  /** 各手を出す確率。一番高い手が「得意な手」として強調表示される */
  rates: Rates;
  /** セリフ。win/lose/draw はプレイヤーから見た結果 */
  lines: {
    appear: string;
    win: string[];
    lose: string[];
    draw: string[];
  };
}

export interface GameState {
  /** 出現順 */
  order: Enemy[];
  /** 今戦っている敵の番号 */
  index: number;
  stock: Stock;
  /** あいこが続いているか */
  isAiko: boolean;
  /** 演出中か（演出中は操作できない） */
  playing: boolean;
  screen: Screen;
}
