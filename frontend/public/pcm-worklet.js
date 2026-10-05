/**
 * Microphone capture worklet: downsamples to 16 kHz mono and emits 16-bit little-endian PCM
 * frames of ~100 ms (1600 samples) - the exact format the Gemini Live API expects.
 * Also reports an RMS level (used only for the on-screen "listening" pulse).
 */
class PcmCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.ratio = sampleRate / 16000;
    this.pos = 0;
    this.out = new Int16Array(1600);
    this.n = 0;
    this.sumSq = 0;
  }

  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    for (let i = 0; i < ch.length; i++) {
      this.pos += 1;
      if (this.pos >= this.ratio) {
        this.pos -= this.ratio;
        const s = Math.max(-1, Math.min(1, ch[i]));
        this.out[this.n++] = s < 0 ? s * 0x8000 : s * 0x7fff;
        this.sumSq += s * s;
        if (this.n === this.out.length) {
          const rms = Math.sqrt(this.sumSq / this.n);
          const buf = this.out.buffer.slice(0);
          this.port.postMessage({ pcm: buf, rms }, [buf]);
          this.n = 0;
          this.sumSq = 0;
        }
      }
    }
    return true;
  }
}
registerProcessor("pcm-capture", PcmCapture);
