export const isInteractive = (target) =>
  !!target?.closest?.(
    'button,input,a,select,textarea,[contenteditable="true"],[role="button"]',
  );
export function controls(world, canvas, joystick, onDock) {
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  const keys = [
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "w",
    "a",
    "s",
    "d",
    " ",
  ];
  const clear = () => {
    world.keys.clear();
    world.stick = { x: 0, y: 0 };
    joystick.firstElementChild.style.transform = "";
  };
  canvas.addEventListener("pointerdown", () => {
    canvas.focus({ preventScroll: true });
    world.auto = null;
    world.onMode?.("IDLE");
  });
  canvas.addEventListener("keydown", (e) => {
    if (
      world.paused ||
      document.activeElement !== canvas ||
      isInteractive(e.target)
    )
      return;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (!keys.includes(key)) return;
    e.preventDefault();
    if (key === " ") {
      if (!e.repeat) onDock();
    } else {
      world.keys.add(key);
      world.invalidate?.();
    }
  });
  canvas.addEventListener("keyup", (e) =>
    world.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key),
  );
  canvas.addEventListener("blur", clear);
  addEventListener("blur", clear);
  let active = null;
  const knob = joystick.firstElementChild;
  const reset = () => {
    active = null;
    clear();
  };
  joystick.addEventListener("pointerdown", (e) => {
    if (world.paused) return;
    active = e.pointerId;
    joystick.setPointerCapture(active);
    move(e);
  });
  function move(e) {
    if (e.pointerId !== active) return;
    const r = joystick.getBoundingClientRect(),
      dx = e.clientX - r.left - r.width / 2,
      dy = e.clientY - r.top - r.height / 2,
      max = r.width * 0.32,
      d = Math.max(1, Math.hypot(dx, dy) / max);
    world.stick = { x: dx / d / max, y: dy / d / max };
    world.invalidate?.();
    knob.style.transform = `translate(${dx / d}px,${dy / d}px)`;
  }
  joystick.addEventListener("pointermove", move);
  joystick.addEventListener("pointerup", reset);
  joystick.addEventListener("pointercancel", reset);
}
