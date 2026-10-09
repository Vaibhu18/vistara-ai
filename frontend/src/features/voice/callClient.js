import { pcm16ToFloat32, buildCallSocketUrl } from "./audio";

export class CallClient {
  constructor({ token, direction, onEvent }) {
    this.token = token;
    this.direction = direction;
    this.onEvent = onEvent;
    this.ws = null;
    this.ctx = null;
    this.stream = null;
    this.node = null;
    this.muted = false;
    this.live = false;
    this.ended = false;
    this.nextTime = 0;
    this.sources = new Set();
    this.lastUserVoiceAt = 0;
    this.lastAiAudioAt = 0;
    this.stateTimer = null;
    this.state = "CONNECTING";
    this.wakeLock = null;
    this.aiPeak = 0;
    this.aiPeakAt = 0;
    this.userPeak = 0;
    this.userPeakAt = 0;
  }

  emit(type, payload) {
    this.onEvent?.(type, payload);
  }

  setState(state) {
    if (this.ended && state !== "ENDED" && state !== "ERROR") return;
    if (state === this.state) return;
    this.state = state;
    this.emit("state", state);
  }

  async start() {
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC({ latencyHint: "interactive" });
    await this.ctx.resume();

    if (this.direction === "INBOUND") await this.acquireMic();

    const ws = new WebSocket(buildCallSocketUrl(this.token));
    ws.binaryType = "arraybuffer";
    this.ws = ws;
    ws.onmessage = (e) => this.onMessage(e);
    ws.onclose = () => this.onSocketClosed();
    ws.onerror = () => {};
    this.setState(this.direction === "OUTBOUND" ? "DIALING" : "CONNECTING");
    this.stateTimer = setInterval(() => this.tickState(), 120);
  }

  async acquireMic() {
    if (this.stream) return;
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
    });
    await this.ctx.audioWorklet.addModule("/pcm-worklet.js");
    const src = this.ctx.createMediaStreamSource(this.stream);
    this.node = new AudioWorkletNode(this.ctx, "pcm-capture");
    this.node.port.onmessage = ({ data }) => {
      if (data.rms > 0.02) this.lastUserVoiceAt = performance.now();
      this.userPeak = data.rms;
      this.userPeakAt = performance.now();
      if (this.live && !this.muted && this.ws?.readyState === WebSocket.OPEN) this.ws.send(data.pcm);
    };
    src.connect(this.node);
  }

  async answer() {
    this.setState("CONNECTING");
    try {
      await this.acquireMic();
    } catch (err) {
      this.fail("MIC_DENIED", micMessage(err));
      return;
    }
    this.send({ type: "answer" });
  }

  decline() {
    if (this.ended) return;
    this.send({ type: "decline" });
    this.finish({ reason: "USER_DECLINED", outcome: "DECLINED" });
  }

  hangUp() {
    if (this.ended) return;
    this.send({ type: "end_call" });
    setTimeout(() => !this.ended && this.finish({ reason: "USER_ENDED", outcome: "COMPLETED" }), 2500);
  }

  setMuted(muted) {
    this.muted = muted;
    this.send({ type: "mute", muted });
    if (muted) this.setState("MUTED");
    else this.setState("LISTENING");
  }

  send(obj) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(obj));
  }

  onMessage(e) {
    if (e.data instanceof ArrayBuffer) return this.playPcm(e.data);
    let msg;
    try {
      msg = JSON.parse(e.data);
    } catch {
      return;
    }
    switch (msg.type) {
      case "state":
        if (msg.state === "DIALING") this.setState("DIALING");
        if (msg.state === "CONNECTING") this.setState("CONNECTING");
        break;
      case "ringing":
        this.setState("RINGING");
        this.emit("ringing", msg);
        break;
      case "connected":
        this.live = true;
        this.acquireWakeLock();
        this.emit("connected");
        this.setState(this.muted ? "MUTED" : "LISTENING");
        break;
      case "interrupted":
        this.stopPlayback();
        break;
      case "time_limit":
        this.emit("notice", "time_limit");
        break;
      case "call_ended":
        this.finish({ reason: msg.reason, outcome: msg.outcome, duration: msg.duration });
        break;
      case "error":
        this.fail(msg.code, msg.message);
        break;
      default:
        break;
    }
  }

  playPcm(buf) {
    if (!this.ctx || this.ended) return;
    const f32 = pcm16ToFloat32(buf);
    if (!f32.length) return;
    const audioBuf = this.ctx.createBuffer(1, f32.length, 24000);
    audioBuf.copyToChannel(f32, 0);
    const src = this.ctx.createBufferSource();
    src.buffer = audioBuf;
    src.connect(this.ctx.destination);
    const startAt = Math.max(this.ctx.currentTime + 0.02, this.nextTime);
    src.start(startAt);
    this.nextTime = startAt + audioBuf.duration;
    this.sources.add(src);
    src.onended = () => this.sources.delete(src);
    this.lastAiAudioAt = performance.now();
    let sum = 0;
    const step = Math.max(1, Math.floor(f32.length / 200));
    for (let i = 0; i < f32.length; i += step) sum += f32[i] * f32[i];
    this.aiPeak = Math.sqrt(sum / Math.ceil(f32.length / step));
    this.aiPeakAt = performance.now();
  }

  getLevels() {
    const now = performance.now();
    const decay = (peak, at) => Math.min(1, peak * 4.5) * Math.exp(-(now - at) / 220);
    return { ai: decay(this.aiPeak, this.aiPeakAt), user: this.muted ? 0 : decay(this.userPeak, this.userPeakAt) };
  }

  stopPlayback() {
    for (const s of this.sources) {
      try {
        s.stop();
      } catch {}
    }
    this.sources.clear();
    if (this.ctx) this.nextTime = this.ctx.currentTime;
  }

  tickState() {
    if (!this.live || this.muted || this.ended) return;
    const now = performance.now();
    const speaking = this.sources.size > 0 && this.ctx && this.nextTime > this.ctx.currentTime;
    if (speaking) return this.setState("SPEAKING");
    const userJustSpoke = now - this.lastUserVoiceAt < 1800 && this.lastUserVoiceAt > this.lastAiAudioAt;
    const silentSinceUser = now - this.lastUserVoiceAt > 600;
    this.setState(userJustSpoke && silentSinceUser ? "THINKING" : "LISTENING");
  }

  onSocketClosed() {
    if (!this.ended) this.finish({ reason: "DISCONNECTED", outcome: this.live ? "COMPLETED" : "FAILED" });
  }

  fail(code, message) {
    if (this.ended) return;
    this.cleanup();
    this.ended = true;
    this.state = "ERROR";
    this.emit("error", { code, message });
    this.emit("state", "ERROR");
  }

  finish(info) {
    if (this.ended) return;
    this.cleanup();
    this.ended = true;
    this.state = "ENDED";
    this.emit("ended", info);
    this.emit("state", "ENDED");
  }

  cleanup() {
    clearInterval(this.stateTimer);
    this.stopPlayback();
    try {
      this.node?.disconnect();
      this.node?.port && (this.node.port.onmessage = null);
    } catch {}
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.wakeLock?.release?.().catch(() => {});
    this.wakeLock = null;
    try {
      if (this.ws && this.ws.readyState <= WebSocket.OPEN) this.ws.close();
    } catch {}
    setTimeout(() => this.ctx?.close().catch(() => {}), 400);
  }

  async acquireWakeLock() {
    try {
      this.wakeLock = await navigator.wakeLock?.request("screen");
    } catch {}
  }
}

export function micMessage(err) {
  if (err?.name === "NotAllowedError" || err?.name === "SecurityError") {
    return "Microphone access was blocked. Please allow the microphone in your browser settings and try again.";
  }
  if (err?.name === "NotFoundError") return "No microphone was found on this device.";
  return "We couldn't start your microphone. Please check it and try again.";
}
