export const STATES = Object.freeze({
  IDLE: "IDLE",
  NAVIGATING: "NAVIGATING",
  DOCKING: "DOCKING",
  IN_GAME: "IN_GAME",
  DIALOG_OPEN: "DIALOG_OPEN",
});
const allowed = {
  IDLE: ["NAVIGATING", "DOCKING", "DIALOG_OPEN"],
  NAVIGATING: ["IDLE", "DOCKING", "DIALOG_OPEN"],
  DOCKING: ["IDLE", "DIALOG_OPEN"],
  DIALOG_OPEN: ["IDLE", "IN_GAME", "DIALOG_OPEN"],
  IN_GAME: ["IDLE", "DIALOG_OPEN", "IN_GAME"],
};
export class Lifecycle {
  constructor(onChange = () => {}) {
    this.state = STATES.IDLE;
    this.timer = null;
    this.onChange = onChange;
    this.onChange(this.state);
  }
  cancel() {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
  }
  move(next) {
    if (!allowed[this.state]?.includes(next) && next !== this.state)
      throw new Error(`Invalid transition ${this.state} → ${next}`);
    this.cancel();
    this.state = next;
    this.onChange(next);
  }
  schedule(next, delay, callback) {
    this.cancel();
    const current = this.state;
    this.timer = setTimeout(() => {
      this.timer = null;
      if (this.state !== current) return;
      this.move(next);
      callback();
    }, delay);
  }
}
