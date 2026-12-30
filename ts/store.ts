import { Signal, signal } from '@preact/signals-core';
import { Spritesheet } from 'pixi.js';
import { BANK_LABEL, Suit } from './constants';
import Hand from './entities/Hand';

export enum MoveType {
  BANK_MOVE = 'BANK_MOVE',
  DECK_DRAW = 'DECK_DRAW',
  CELL_MOVE = 'CELL_MOVE'
}

export type LocationRef =
  | { kind: 'board'; index: number }
  | { kind: 'foundation'; suit: Suit }
  | { kind: 'deckCell' }
  | { kind: 'bank' };

export type NonBankLocationRef = Exclude<LocationRef, { kind: 'bank' }>;
export type BankLocationRef = Extract<LocationRef, { kind: 'bank' }>;

export type CellMove = {
  type: MoveType.CELL_MOVE;
  cardIds: string[];
  from: NonBankLocationRef;
  to: NonBankLocationRef;
};

export type BankMove = {
  type: MoveType.BANK_MOVE;
  cardIds: string[];
  from: { kind: 'bank' };
  to: NonBankLocationRef;
};

export type DeckDraw = {
  type: MoveType.DECK_DRAW;
  cardIds: string[];
};

export type GameMove = BankMove | DeckDraw | CellMove;

export interface GameState {
  bank: string[];
  board: string[][];
  deck: string[];
  deckCell: string;
  foundation: {
    [Suit.Clubs]: string[];
    [Suit.Diamonds]: string[];
    [Suit.Hearts]: string[];
    [Suit.Spades]: string[];
  };
  moves: GameMove[];
  movesBeforeShuffle: number;
  movesCache: GameMove[];
}

/** Which cards move to the foundation by themselves. */
export enum AutoCollect {
  // none
  DISABLED = 'disabled',
  // aces, and twos once their ace is there
  ACES_TWOS = 'aces-twos',
  // any card no other card could still have to be placed on
  SMART = 'smart'
}

export interface Settings {
  allowBankShuffle: Signal<boolean>;
  allowUndoRedo: Signal<boolean>;
  autoCollect: Signal<AutoCollect>;
  backgroundColor: Signal<string>;
  cardBack: Signal<string>;
  playableDraw: Signal<boolean>;
}

/** Extra drop-target area around a card-sized slot. */
export interface HitPadding {
  top: number;
  bottom: number;
  // for left and right combined
  width: number;
}

interface IStore {
  gameState: GameState | null;
  hand: Hand | null;
  isMobile: boolean;
  layout: {
    BANK_POS: { x: number; y: number };
    BANK_W: number;
    BOARD_POS: { x: number; y: number };
    BORDER_RADIUS: number;
    CARD_H: number;
    CARD_OFFSET_HORIZONTAL: number;
    CARD_OFFSET_VERTICAL: number;
    CARD_W: number;
    COLUMN_GAP: number;
    DECK_POS: { x: number; y: number };
    FOUNDATION_BG_POS: { x: number; y: number };
    FOUNDATION_H: number;
    FOUNDATION_W: number;
    HIT_PAD_BOARD: HitPadding;
    HIT_PAD_SLOT: HitPadding;
    STACK_GAP: number;
    VIEW_H: number;
    VIEW_W: number;
  };
  makeDesktopLayout: () => void;
  makeMobileLayout: () => void;
  mousePosition: [number, number];
  moves: Signal<GameMove[]>;
  movesBeforeShuffle: number;
  movesCache: Signal<GameMove[]>;
  settings: Settings;
  spritesheet: Spritesheet | null;
}

// Cards

export const store: IStore = {
  gameState: null,
  hand: null,
  isMobile: false,
  layout: {
    BANK_POS: { x: 0, y: 0 },
    BANK_W: 0,
    BOARD_POS: { x: 0, y: 0 },
    BORDER_RADIUS: 10,
    CARD_H: 0,
    CARD_OFFSET_HORIZONTAL: 0,
    CARD_OFFSET_VERTICAL: 0,
    CARD_W: 0,
    COLUMN_GAP: 0,
    DECK_POS: { x: 0, y: 0 },
    // The position of the foundation background
    FOUNDATION_BG_POS: { x: 0, y: 0 },
    FOUNDATION_H: 0,
    FOUNDATION_W: 0,
    // Drop-target padding. Each value is half the gap so padded areas never overlap.
    HIT_PAD_BOARD: { top: 0, bottom: 0, width: 0 },
    HIT_PAD_SLOT: { top: 0, bottom: 0, width: 0 },
    STACK_GAP: 0,
    VIEW_H: 0,
    VIEW_W: 0
  },
  mousePosition: [0, 0],
  moves: signal([]),
  movesBeforeShuffle: 0,
  movesCache: signal([]),
  settings: {
    allowBankShuffle: signal(false),
    allowUndoRedo: signal(false),
    autoCollect: signal(AutoCollect.SMART),
    backgroundColor: signal('#505459'),
    cardBack: signal('back_red'),
    playableDraw: signal(true)
  },
  spritesheet: null,

  makeDesktopLayout() {
    store.layout.CARD_W = 90;
    store.layout.CARD_H = Math.round(store.layout.CARD_W * 1.33333333);
    store.layout.CARD_OFFSET_VERTICAL = store.layout.CARD_H / 4.75;
    store.layout.CARD_OFFSET_HORIZONTAL = store.layout.CARD_W / 4.25;
    store.layout.STACK_GAP = 18;
    store.layout.COLUMN_GAP = store.layout.STACK_GAP;

    store.layout.FOUNDATION_W =
      store.layout.CARD_W + store.layout.STACK_GAP * 2;

    store.layout.FOUNDATION_BG_POS = {
      x: 0,
      y: 0
    };

    store.layout.VIEW_W =
      store.layout.FOUNDATION_W +
      (store.layout.CARD_W + store.layout.STACK_GAP) * 7 +
      store.layout.STACK_GAP;

    store.layout.VIEW_H =
      (store.layout.STACK_GAP + store.layout.CARD_H) * 4 +
      store.layout.STACK_GAP * 5;

    store.layout.FOUNDATION_H = store.layout.VIEW_H;

    store.layout.DECK_POS = {
      x: store.layout.FOUNDATION_W + store.layout.STACK_GAP,
      y: 35
    };

    store.layout.BANK_POS = {
      x: store.layout.DECK_POS.x + store.layout.CARD_W + store.layout.STACK_GAP,
      y: store.layout.DECK_POS.y
    };

    store.layout.BANK_W =
      store.layout.VIEW_W - store.layout.BANK_POS.x - store.layout.STACK_GAP;

    store.layout.BOARD_POS = {
      x: store.layout.DECK_POS.x,
      y:
        store.layout.STACK_GAP +
        store.layout.STACK_GAP / 2 +
        store.layout.CARD_H +
        store.layout.STACK_GAP
    };

    // Gap between the deck/bank row and the board.
    const rowGap =
      store.layout.BOARD_POS.y - (store.layout.DECK_POS.y + store.layout.CARD_H);

    // Foundations (stacked vertically, rowGap apart) and the free cell.
    store.layout.HIT_PAD_SLOT = {
      top: rowGap / 2,
      bottom: rowGap / 2, // free cell sits right above the board
      width: store.layout.STACK_GAP
    };

    // Board columns: the whole lane down to the bottom of the view.
    store.layout.HIT_PAD_BOARD = {
      top: rowGap / 2,
      bottom:
        store.layout.VIEW_H - store.layout.BOARD_POS.y - store.layout.CARD_H,
      width: store.layout.COLUMN_GAP
    };
  },

  makeMobileLayout() {
    store.layout.CARD_W = 50;
    store.layout.CARD_H = Math.round(store.layout.CARD_W * 1.33333333);
    store.layout.CARD_OFFSET_VERTICAL = store.layout.CARD_H / 2;
    store.layout.STACK_GAP = 10;
    store.layout.BORDER_RADIUS = 5;

    store.layout.VIEW_W =
      (store.layout.CARD_W + store.layout.STACK_GAP) * 7 +
      store.layout.STACK_GAP * 7;

    // left and right padding of the board
    const boardPadding = store.layout.STACK_GAP * 2;

    // the rest of the width goes into the six gaps between the columns
    store.layout.COLUMN_GAP =
      (store.layout.VIEW_W - store.layout.CARD_W * 7 - boardPadding * 2) / 6;

    store.layout.FOUNDATION_BG_POS = {
      x: 0,
      y: store.layout.STACK_GAP
    };

    store.layout.FOUNDATION_W = store.layout.VIEW_W;
    store.layout.FOUNDATION_H =
      store.layout.CARD_H + store.layout.STACK_GAP * 2;

    // the deck lines up with the first column
    store.layout.DECK_POS = {
      x: boardPadding,
      y: store.layout.STACK_GAP + store.layout.FOUNDATION_BG_POS.y
    };

    // the bank spans from the first column to the last one
    store.layout.BANK_POS = {
      x: boardPadding,
      y:
        store.layout.FOUNDATION_H +
        store.layout.FOUNDATION_BG_POS.y +
        store.layout.STACK_GAP
    };

    store.layout.BANK_W = store.layout.VIEW_W - boardPadding * 2;

    // fit the whole deck (24 cards after the deal) in the bank
    store.layout.CARD_OFFSET_HORIZONTAL =
      (store.layout.BANK_W - store.layout.CARD_W) / (24 - 1);

    store.layout.BOARD_POS = {
      x: boardPadding,
      y:
        store.layout.FOUNDATION_BG_POS.y +
        store.layout.FOUNDATION_H +
        store.layout.STACK_GAP +
        store.layout.CARD_H +
        store.layout.STACK_GAP
    };

    store.layout.VIEW_H =
      store.layout.FOUNDATION_H +
      store.layout.STACK_GAP +
      store.layout.CARD_H +
      store.layout.STACK_GAP +
      store.layout.CARD_H * 9 +
      store.layout.STACK_GAP * 3;

    // Gap between the top row (free cell, foundations) and the bank.
    const topRowGap =
      store.layout.BANK_POS.y - (store.layout.DECK_POS.y + store.layout.CARD_H);
    // Gap between the bank and the board.
    const boardGap =
      store.layout.BOARD_POS.y - (store.layout.BANK_POS.y + store.layout.CARD_H);

    // Free cell and foundations, all in the top row, aligned with the columns.
    store.layout.HIT_PAD_SLOT = {
      top: store.layout.DECK_POS.y, // up to the top edge of the view
      bottom: topRowGap / 2,
      width: store.layout.COLUMN_GAP
    };

    // Board columns: the whole lane down to the bottom of the view.
    store.layout.HIT_PAD_BOARD = {
      top: boardGap / 2,
      bottom:
        store.layout.VIEW_H - store.layout.BOARD_POS.y - store.layout.CARD_H,
      width: store.layout.COLUMN_GAP
    };
  }
};

function formatCards(cards: string[]) {
  return cards.join(', ');
}

function formatMove(move: GameMove) {
  switch (move.type) {
    case MoveType.BANK_MOVE:
      return `BANK_MOVE: ${BANK_LABEL || 'container'} -> cell ${move.to.kind}`;
    case MoveType.DECK_DRAW:
      return `DECK_DRAW: ${formatCards(move.cardIds)}`;
    case MoveType.CELL_MOVE:
      return `CELL_MOVE: cell ${move.from.kind} -> cell ${
        move.to.kind
      } (${formatCards(move.cardIds)})`;
  }
}

function logMoves(label: string, moves: GameMove[]) {
  console.group(`${label} (${moves.length})`);

  if (!moves.length) {
    console.log('• (empty)');
  } else {
    moves.forEach((move, index) => {
      console.log(`• ${index + 1}. ${formatMove(move)}`);
    });
  }

  console.groupEnd();
}

// effect(() => {
//   logMoves('moves', store.moves.value);
// });

// effect(() => {
//   logMoves('movesCache', store.movesCache.value);
// });

// @ts-ignore
window.store = store;
