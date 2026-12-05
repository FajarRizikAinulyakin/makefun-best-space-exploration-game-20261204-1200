// Starlight Prospector — keyboard and mouse: one place that owns every key
// and click, so the game logic never touches a DOM event directly.

/** The keys the game listens to, by KeyboardEvent.code. */
const GAME_KEYS = [
  'KeyW', 'KeyA', 'KeyS', 'KeyD',
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'KeyE', 'KeyR', 'KeyM', 'KeyP', 'Enter', 'Space', 'Escape',
];

/**
 * Attach listeners to `canvas` and return the live input state:
 * `down` (a Set of codes held right now), `pressed` (codes tapped since the
 * last frame — consumed by the game), and `mouse` (canvas position plus the
 * latest click, also consumed per frame).
 */
export function createInput(canvas) {
  const down = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, clicked: false, worldX: 0, worldY: 0 };

  function onKeyDown(event) {
    if (!GAME_KEYS.includes(event.code)) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.code);
    down.add(event.code);
  }

  function onKeyUp(event) {
    down.delete(event.code);
  }

  function onMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = event.clientX - rect.left;
    mouse.y = event.clientY - rect.top;
  }

  function onClick(event) {
    onMouseMove(event);
    mouse.clicked = true;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('click', onClick);

  return {
    down,
    pressed,
    mouse,
    /** True while any of the given codes is held. */
    any(...codes) {
      return codes.some((c) => down.has(c));
    },
    /** True when a code was tapped since the last frame; consumes the tap. */
    tap(code) {
      if (!pressed.has(code)) return false;
      pressed.delete(code);
      return true;
    },
    /** True when the mouse was clicked since the last frame; consumes it. */
    click() {
      if (!mouse.clicked) return false;
      mouse.clicked = false;
      return true;
    },
    /** Clear per-frame taps at the end of a frame. */
    endFrame() {
      pressed.clear();
      mouse.clicked = false;
    },
  };
}
