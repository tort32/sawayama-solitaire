import { Application, Ticker, UPDATE_PRIORITY } from 'pixi.js';
import { store } from '../store';
import AnimationController from './AnimationController';

// How long to keep rendering after the last activity. Covers the short gaps
// between an input and the animation it starts, or between chained animations.
const IDLE_DELAY_MS = 250;

// Everything that changes the picture starts with one of these.
const WAKE_EVENTS = [
  'pointerdown',
  'pointerup',
  'pointercancel',
  'click',
  'keydown',
  'change',
  'hashchange',
  'resize',
  'pageshow'
];

/**
 * Saves battery by rendering only while something can change on screen. When
 * nothing has happened for a moment, the tickers stop and the canvas keeps
 * showing the last frame. Code that changes the scene without any user input
 * or running animation has to call `wake()`.
 */
export default class RenderController {
  animator: AnimationController;
  awakeUntil = 0;

  constructor(app: Application, animator: AnimationController) {
    this.animator = animator;

    // UTILITY runs last, so the final frame is always drawn before stopping.
    Ticker.shared.add(this.update, this, UPDATE_PRIORITY.UTILITY);

    const wake = () => this.wake();

    WAKE_EVENTS.forEach((name) => window.addEventListener(name, wake, true));
    document.addEventListener('visibilitychange', wake);

    // the browser blanks the canvas when it drops the WebGL context
    app.canvas.addEventListener('webglcontextrestored', wake);

    // moving the pointer only matters while it carries cards
    window.addEventListener(
      'pointermove',
      () => {
        if (store.hand?.count) {
          this.wake();
        }
      },
      true
    );

    this.wake();
  }

  update() {
    const now = performance.now();

    if (this.animator.isBusy) {
      this.awakeUntil = now + IDLE_DELAY_MS;
      return;
    }

    if (now > this.awakeUntil) {
      Ticker.shared.stop();
      Ticker.system.stop();
    }
  }

  wake() {
    this.awakeUntil = performance.now() + IDLE_DELAY_MS;
    Ticker.shared.start();
    // Pixi's own ticker, for pointer events and texture cleanup
    Ticker.system.start();
  }
}
