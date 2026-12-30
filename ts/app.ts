import { Application, Assets, Spritesheet, Texture } from 'pixi.js';
import deckData from '../images/deckData.json';
import { COLOR_BG } from './constants';
import RenderController from './controllers/RenderController';
import Game from './Game';
import { store } from './store';

export interface IAssets {
  deck: Texture;
}

export let game: Game | null = null;
export let app: Application | null = null;

init();

async function init() {
  const isMobile = !window.matchMedia('(min-width: 550px)').matches;

  // load everything and call main
  const texture = isMobile
    ? await Assets.load('images/deck-mobile.png')
    : await Assets.load('images/deck.png');
  const sheet = new Spritesheet(texture, deckData);
  if (isMobile) texture.source.resolution = 0.5;
  await sheet.parse();
  store.spritesheet = sheet;

  app = new Application();

  if (isMobile) {
    store.makeMobileLayout();
  } else {
    store.makeDesktopLayout();
  }

  await app.init({
    width: store.layout.VIEW_W,
    height: store.layout.VIEW_H,
    resolution: window.devicePixelRatio || 1,
    backgroundColor: COLOR_BG,
    sharedTicker: true
  });

  game = new Game(app);
  new RenderController(app, game.animator);
  // @ts-ignore
  window.game = game;
}
