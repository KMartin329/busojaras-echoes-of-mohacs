import { InputManager, VirtualAction } from '../engine/input';

/**
 * Auto-detected responsive touch overlay (left thumbstick + 4 folk instrument buttons)
 * so evaluators opening the live link on tablets or phones can play seamlessly.
 * Remains completely hidden on desktop mouse/keyboard devices.
 */
export class TouchControls {
  private root: HTMLElement;
  private knob: HTMLElement;
  private pad: HTMLElement;
  private input: InputManager;
  private activePointerId: number | null = null;
  private enabled = false;

  constructor(input: InputManager) {
    this.input = input;
    this.root = document.getElementById('touch-controls')!;
    this.pad = document.getElementById('touch-joystick')!;
    this.knob = document.getElementById('touch-knob')!;

    if (window.matchMedia?.('(pointer: coarse)').matches) {
      this.enable();
    }

    window.addEventListener(
      'touchstart',
      () => {
        this.enable();
      },
      { once: true, passive: true }
    );

    this.bindJoystick();
    this.bindActionButtons();
  }

  private enable(): void {
    if (this.enabled) return;
    this.enabled = true;
    this.root.dataset.touchActive = 'true';
  }

  public setPlayingVisible(visible: boolean): void {
    this.root.hidden = !this.enabled || !visible;
    if (!visible) {
      this.activePointerId = null;
      this.input.setVirtualMove(0, 0);
      this.knob.style.transform = 'translate(0px, 0px)';
    }
  }

  private bindJoystick(): void {
    const updateFromPointer = (e: PointerEvent): void => {
      const rect = this.pad.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const maxR = rect.width * 0.42;
      let dx = e.clientX - cx;
      let dy = e.clientY - cy;
      const d = Math.hypot(dx, dy);
      if (d > maxR) {
        dx = (dx / d) * maxR;
        dy = (dy / d) * maxR;
      }
      this.knob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.input.setVirtualMove(dx / maxR, dy / maxR);
    };

    this.pad.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.activePointerId = e.pointerId;
      this.pad.setPointerCapture(e.pointerId);
      updateFromPointer(e);
    });

    this.pad.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.activePointerId) return;
      e.preventDefault();
      updateFromPointer(e);
    });

    const resetPad = (e: PointerEvent): void => {
      if (e.pointerId !== this.activePointerId) return;
      this.activePointerId = null;
      this.knob.style.transform = 'translate(0px, 0px)';
      this.input.setVirtualMove(0, 0);
    };

    this.pad.addEventListener('pointerup', resetPad);
    this.pad.addEventListener('pointercancel', resetPad);
  }

  private bindActionButtons(): void {
    const buttons = this.root.querySelectorAll<HTMLButtonElement>('[data-touch-action]');
    buttons.forEach((btn) => {
      const action = btn.dataset.touchAction as VirtualAction;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.input.triggerVirtualAction(action);
      });
    });
  }
}
