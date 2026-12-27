import {
  Container,
  FederatedPointerEvent,
  Graphics,
  Rectangle
} from 'pixi.js';
import { CELL_STACK_LABEL } from '../constants';
import { HitPadding, store } from '../store';
import Card from './Card';
import Stack from './Stack';

export interface CellClickData {
  cell: Cell;
  mouseEvent: FederatedPointerEvent;
}

export default class Cell extends Container {
  // card: Card | null = null;
  graphics: Graphics = new Graphics();
  stack: Stack | null = null;

  constructor(
    x: number,
    y: number,
    label: string,
    useBackground = true,
    width?: number,
    height?: number
  ) {
    super();

    width = width || store.layout.CARD_W;
    height = height || store.layout.CARD_H;

    this.label = label;

    if (useBackground) {
      this.graphics
        .roundRect(0, 0, width, height, store.layout.BORDER_RADIUS)
        .fill('#00000022')
        .stroke({ width: 2, color: '#00000044' });
      this.graphics.x = 0;
      this.graphics.y = 0;
      this.graphics.width = width;
      this.graphics.height = height;
      this.eventMode = 'static';
      this.x = x;
      this.y = y;
      this.width = width;
      this.height = height;
      this.addChild(this.graphics);
    }

    this.stack = new Stack(CELL_STACK_LABEL + '_' + this.label);
    this.stack.eventMode = 'static';
    this.addChild(this.stack);
  }

  get cards() {
    return this.stack.children;
  }

  get count() {
    return this.stack.count;
  }

  get isSequential() {
    return this.stack.isSequential;
  }

  get nextCardPosY() {
    return this.y + this.stack.nextCardPosY;
  }

  get topCard() {
    return this.stack.topCard;
  }

  addCard(card: Card) {
    this.stack.addCards(card);
  }

  addCards(...cards: Card[]) {
    this.stack.addCards(...cards);
  }

  alignCards() {
    this.stack.alignCards();
  }

  /**
   * Makes the cell a bigger drop target: an invisible area of one card plus
   * the given padding, behind everything else in the cell.
   */
  setHitPadding(pad: HitPadding) {
    const { CARD_W, CARD_H } = store.layout;
    // Left in its default 'passive' mode on purpose: a hit inside it then
    // resolves to this cell, not to the zone itself.
    const zone = new Container({ label: `${this.label}_HIT_ZONE` });
    zone.hitArea = new Rectangle(
      -pad.width / 2,
      -pad.top,
      CARD_W + pad.width,
      CARD_H + pad.top + pad.bottom
    );
    this.addChildAt(zone, 0);
  }

  getCard(label: string) {
    return this.stack.children.find((c) => c.label === label);
  }

  isSequentialFrom(card: Card) {
    return this.stack.isSequentialFrom(card);
  }

  popCard() {
    return this.stack.popCard();
  }

  reparentCard(...cards: Card[]) {
    return this.stack.reparentChild(...cards);
  }

  sliceFromCard(card: Card) {
    return this.stack.sliceFromCard(card);
  }
}
