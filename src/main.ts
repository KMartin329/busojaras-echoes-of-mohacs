import { FolkAudioEngine } from './audio/folkAudio';
import { InputManager } from './engine/input';
import { GameEngine } from './game/gameEngine';
import { WORLD_HEIGHT, WORLD_WIDTH } from './game/types';
import { GameRenderer } from './rendering/renderer';
import { UIController } from './ui/uiController';

function bootstrap(): void {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    throw new Error('Could not locate #game-canvas element.');
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D rendering context.');
  }

  // Crisp HiDPI Retina backing store (capped at 2x for smooth 60 FPS)
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(WORLD_WIDTH * dpr);
  canvas.height = Math.round(WORLD_HEIGHT * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const audio = new FolkAudioEngine();
  let ui: UIController | null = null;

  const game = new GameEngine(audio, (snapshot) => {
    ui?.sync(snapshot);
  });

  const renderer = new GameRenderer();
  const input = new InputManager(canvas, WORLD_WIDTH, WORLD_HEIGHT, () => {
    audio.unlock();
  });

  ui = new UIController(game);

  let lastTimestamp = performance.now();
  let hudSyncAccumulator = 0;

  const loop = (now: number): void => {
    const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
    lastTimestamp = now;

    const snapshotInput = input.sample();
    game.update(dt, snapshotInput);
    renderer.render(ctx, game);

    // Refresh HUD DOM smoothly ~15 times/sec during active gameplay
    hudSyncAccumulator += dt;
    if (hudSyncAccumulator >= 0.065) {
      hudSyncAccumulator = 0;
      ui?.sync(game.getSnapshot());
    }

    requestAnimationFrame(loop);
  };

  requestAnimationFrame(loop);
}

bootstrap();
