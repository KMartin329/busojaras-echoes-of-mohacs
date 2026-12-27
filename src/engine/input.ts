import { clamp } from './math';

export interface InputSnapshot {
  moveX: number;
  moveY: number;
  aimX: number;
  aimY: number;
  usingMouseAim: boolean;
  kereploPressed: boolean;
  kereploHeld: boolean;
  kolompPressed: boolean;
  tulokPressed: boolean;
  dashPressed: boolean;
  pausePressed: boolean;
}

export type VirtualAction = 'kereplo' | 'kolomp' | 'tulok' | 'dash';

export class InputManager {
  private keys = new Set<string>();
  private mouseWorldX = 640;
  private mouseWorldY = 390;
  private mouseLeftDown = false;
  private usingMouseAim = false;

  private virtualMoveX = 0;
  private virtualMoveY = 0;

  private queuedKereplo = false;
  private queuedKolomp = false;
  private queuedTulok = false;
  private queuedDash = false;
  private queuedPause = false;

  private canvas: HTMLCanvasElement;
  private worldWidth: number;
  private worldHeight: number;
  private onUserInteraction?: () => void;

  constructor(
    canvas: HTMLCanvasElement,
    worldWidth: number,
    worldHeight: number,
    onUserInteraction?: () => void
  ) {
    this.canvas = canvas;
    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;
    this.onUserInteraction = onUserInteraction;
    this.bindEvents();
  }

  private isDialogOpen(): boolean {
    return document.querySelector('dialog[open]') !== null;
  }

  private updatePointerCoords(clientX: number, clientY: number): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (clientX - rect.left) / rect.width;
    const ny = (clientY - rect.top) / rect.height;
    this.mouseWorldX = clamp(nx * this.worldWidth, 0, this.worldWidth);
    this.mouseWorldY = clamp(ny * this.worldHeight, 0, this.worldHeight);
  }

  public setVirtualMove(x: number, y: number): void {
    this.virtualMoveX = clamp(x, -1, 1);
    this.virtualMoveY = clamp(y, -1, 1);
    if (Math.hypot(x, y) > 0.1) {
      this.usingMouseAim = false;
    }
  }

  public triggerVirtualAction(action: VirtualAction): void {
    if (this.isDialogOpen()) return;
    this.onUserInteraction?.();
    this.usingMouseAim = false;
    if (action === 'kereplo') this.queuedKereplo = true;
    else if (action === 'kolomp') this.queuedKolomp = true;
    else if (action === 'tulok') this.queuedTulok = true;
    else if (action === 'dash') this.queuedDash = true;
  }

  private bindEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointerup', this.handlePointerUp);
    this.canvas.addEventListener('contextmenu', this.handleContextMenu);
  }

  public destroy(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointerup', this.handlePointerUp);
    this.canvas.removeEventListener('contextmenu', this.handleContextMenu);
  }

  private handleBlur = (): void => {
    this.keys.clear();
    this.mouseLeftDown = false;
    this.virtualMoveX = 0;
    this.virtualMoveY = 0;
  };

  private handleContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (e.pointerType === 'touch') return;
    this.updatePointerCoords(e.clientX, e.clientY);
    this.usingMouseAim = true;
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (this.isDialogOpen() || e.pointerType === 'touch') return;
    this.onUserInteraction?.();
    this.updatePointerCoords(e.clientX, e.clientY);
    this.usingMouseAim = true;
    if (e.button === 0) {
      this.mouseLeftDown = true;
      this.queuedKereplo = true;
    } else if (e.button === 2) {
      this.queuedKolomp = true;
    }
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (e.button === 0) {
      this.mouseLeftDown = false;
    }
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (this.isDialogOpen()) return;
    this.onUserInteraction?.();
    const code = e.code;

    if (
      code === 'Space' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      e.preventDefault();
    }

    if (!this.keys.has(code)) {
      if (code === 'KeyJ' || code === 'Digit1') this.queuedKereplo = true;
      if (code === 'KeyK' || code === 'KeyE' || code === 'Digit2') this.queuedKolomp = true;
      if (code === 'Space' || code === 'KeyL' || code === 'KeyQ' || code === 'Digit3') {
        this.queuedTulok = true;
      }
      if (code === 'ShiftLeft' || code === 'ShiftRight') this.queuedDash = true;
      if (code === 'KeyP' || code === 'Escape') this.queuedPause = true;
    }

    if (
      code === 'KeyW' ||
      code === 'KeyA' ||
      code === 'KeyS' ||
      code === 'KeyD' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      if (
        !this.mouseLeftDown &&
        (code.startsWith('Arrow') || this.keys.has('KeyJ') || this.keys.has('KeyK'))
      ) {
        this.usingMouseAim = false;
      }
    }

    this.keys.add(code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  public clearQueued(): void {
    this.queuedKereplo = false;
    this.queuedKolomp = false;
    this.queuedTulok = false;
    this.queuedDash = false;
    this.queuedPause = false;
  }

  public sample(): InputSnapshot {
    let moveX = this.virtualMoveX;
    let moveY = this.virtualMoveY;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveY -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveY += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;
    const mag = Math.hypot(moveX, moveY);
    if (mag > 1) {
      moveX /= mag;
      moveY /= mag;
    }

    const snap: InputSnapshot = {
      moveX,
      moveY,
      aimX: this.mouseWorldX,
      aimY: this.mouseWorldY,
      usingMouseAim: this.usingMouseAim,
      kereploPressed: this.queuedKereplo,
      kereploHeld: this.mouseLeftDown || this.keys.has('KeyJ'),
      kolompPressed: this.queuedKolomp,
      tulokPressed: this.queuedTulok,
      dashPressed: this.queuedDash,
      pausePressed: this.queuedPause,
    };

    this.clearQueued();
    return snap;
  }
}
