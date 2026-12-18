/**
 * Controles táctiles virtuales (joystick + saltar + interactuar + varita).
 * Se integran con el motor 3D sin superponerse a modales ni bloquear el teclado.
 */

export function mountTouchControls(container, handlers) {
  if (!container) return { destroy: () => {} };

  container.innerHTML = `
    <div class="touch-layer" id="touch-layer" aria-label="Controles táctiles">
      <div class="touch-stick-zone" id="touch-stick-zone">
        <div class="touch-stick-base">
          <div class="touch-stick-knob" id="touch-stick-knob"></div>
        </div>
      </div>
      <div class="touch-action-pad">
        <button type="button" class="touch-btn touch-btn-wand" id="touch-wand" aria-label="Varita Alquímica">🪄<span>Varita</span></button>
        <button type="button" class="touch-btn touch-btn-interact" id="touch-interact" aria-label="Interactuar">E<span>Actuar</span></button>
        <button type="button" class="touch-btn touch-btn-jump" id="touch-jump" aria-label="Saltar">↑<span>Saltar</span></button>
      </div>
    </div>`;

  const zone = container.querySelector('#touch-stick-zone');
  const knob = container.querySelector('#touch-stick-knob');
  const maxR = 34;
  let activePointerId = null;
  let originX = 0;
  let originY = 0;

  const setKnob = (dx, dy) => {
    if (knob) knob.style.transform = `translate(${dx}px, ${dy}px)`;
  };

  const onPointerDown = (e) => {
    e.preventDefault();
    activePointerId = e.pointerId;
    zone.setPointerCapture?.(e.pointerId);
    const rect = zone.getBoundingClientRect();
    originX = rect.left + rect.width * 0.5;
    originY = rect.top + rect.height * 0.5;
    handleMove(e.clientX, e.clientY);
  };

  const handleMove = (cx, cy) => {
    const rawX = cx - originX;
    const rawY = cy - originY;
    const dist = Math.hypot(rawX, rawY);
    const clamped = Math.min(dist, maxR);
    const ang = Math.atan2(rawY, rawX);
    const dx = dist > 0 ? Math.cos(ang) * clamped : 0;
    const dy = dist > 0 ? Math.sin(ang) * clamped : 0;
    setKnob(dx, dy);
    const normX = maxR > 0 ? dx / maxR : 0;
    const normY = maxR > 0 ? dy / maxR : 0;
    handlers.onMove?.(normX, normY);
  };

  const onPointerMove = (e) => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    e.preventDefault();
    handleMove(e.clientX, e.clientY);
  };

  const onPointerEnd = (e) => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    activePointerId = null;
    setKnob(0, 0);
    handlers.onMove?.(0, 0);
  };

  zone?.addEventListener('pointerdown', onPointerDown);
  zone?.addEventListener('pointermove', onPointerMove);
  zone?.addEventListener('pointerup', onPointerEnd);
  zone?.addEventListener('pointercancel', onPointerEnd);

  container.querySelector('#touch-jump')?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    handlers.onJump?.();
  });
  container.querySelector('#touch-interact')?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    handlers.onInteract?.();
  });
  container.querySelector('#touch-wand')?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    handlers.onWand?.();
  });

  return {
    destroy() {
      handlers.onMove?.(0, 0);
      zone?.removeEventListener('pointerdown', onPointerDown);
      zone?.removeEventListener('pointermove', onPointerMove);
      zone?.removeEventListener('pointerup', onPointerEnd);
      zone?.removeEventListener('pointercancel', onPointerEnd);
      container.innerHTML = '';
    },
  };
}
