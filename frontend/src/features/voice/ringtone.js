/** Synthesised phone ring (no audio asset needed): two short bursts every ~2s, plus vibration on phones. */
export class Ringtone {
  constructor() {
    this.ctx = null;
    this.timer = null;
  }

  start() {
    if (this.timer) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.ctx.resume?.().catch(() => {});
    } catch {
      this.ctx = null;
    }
    const ring = () => {
      this.burst(0);
      this.burst(0.5);
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.([400, 200, 400]);
    };
    ring();
    this.timer = setInterval(ring, 2400);
  }

  burst(offset) {
    const ctx = this.ctx;
    if (!ctx || ctx.state === "closed") return;
    const t0 = ctx.currentTime + offset;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(0.18, t0 + 0.03);
    gain.gain.setValueAtTime(0.18, t0 + 0.36);
    gain.gain.linearRampToValueAtTime(0, t0 + 0.4);
    gain.connect(ctx.destination);
    for (const f of [440, 480]) {
      const osc = ctx.createOscillator();
      osc.frequency.value = f;
      osc.connect(gain);
      osc.start(t0);
      osc.stop(t0 + 0.42);
    }
  }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(0);
    try {
      this.ctx?.close();
    } catch {
      /* ignore */
    }
    this.ctx = null;
  }
}
