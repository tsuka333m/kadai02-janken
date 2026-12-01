import { pick } from '../game/logic';
import { el } from './dom';

const CONFETTI_ITEMS = ['🎉', '🎊', '⭐', '✨', '🏆'];

/** 紙吹雪 */
export function confetti(amount: number): void {
  for (let i = 0; i < amount; i++) {
    const c = el('div', 'confetti', pick(CONFETTI_ITEMS));
    c.style.left = `${Math.random() * 100}vw`;
    c.style.animationDuration = `${1.5 + Math.random() * 1.5}s`;
    c.style.animationDelay = `${Math.random() * 0.5}s`;
    document.body.append(c);
    setTimeout(() => c.remove(), 3500);
  }
}

/** アニメーションのクラスを付け直して再生する */
export function replay(target: HTMLElement, cls: string): void {
  target.classList.remove(cls);
  void target.offsetWidth; // 再描画させてアニメーションをリセット
  target.classList.add(cls);
}
