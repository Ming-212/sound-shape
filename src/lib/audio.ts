/* 共享 Web Audio 引擎：振荡器、分析器、麦克风 */
export type WaveType = 'sine' | 'square' | 'triangle' | 'sawtooth';

class AudioEngine {
  ctx: AudioContext | null = null;
  osc: OscillatorNode | null = null;
  gain: GainNode | null = null;
  analyser: AnalyserNode | null = null;
  micStream: MediaStream | null = null;
  micSource: MediaStreamAudioSourceNode | null = null;
  micAnalyser: AnalyserNode | null = null;

  ensure() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 8192;
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  /** 启动/更新纯音 */
  startTone(freq: number, amp: number, type: WaveType) {
    const ctx = this.ensure();
    if (!this.osc) {
      this.osc = ctx.createOscillator();
      this.gain = ctx.createGain();
      this.osc.connect(this.gain);
      this.gain.connect(this.analyser!);
      this.osc.start();
    }
    const t = ctx.currentTime;
    this.osc.frequency.setTargetAtTime(freq, t, 0.015);
    this.osc.type = type;
    this.gain!.gain.setTargetAtTime(amp * 0.35, t, 0.02);
  }

  stopTone() {
    if (!this.ctx || !this.osc || !this.gain) return;
    const t = this.ctx.currentTime;
    this.gain.gain.setTargetAtTime(0, t, 0.03);
  }

  /** 播放一次性音符（用于听辨），返回 Promise */
  playToneOnce(freq: number, dur = 0.8, type: WaveType = 'sine', amp = 0.5): Promise<void> {
    const ctx = this.ensure();
    return new Promise((resolve) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(amp * 0.4, ctx.currentTime + 0.03);
      g.gain.setTargetAtTime(0, ctx.currentTime + dur * 0.7, 0.08);
      o.connect(g);
      g.connect(this.analyser!);
      o.start();
      o.stop(ctx.currentTime + dur + 0.3);
      o.onended = () => resolve();
    });
  }

  /** 加法合成：按谐波配方播放乐器音色 */
  playTimbre(harmonics: number[], base: number, dur = 1.6): Promise<void> {
    const ctx = this.ensure();
    return new Promise((resolve) => {
      const master = ctx.createGain();
      master.gain.setValueAtTime(0, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.04);
      master.gain.setTargetAtTime(0, ctx.currentTime + dur * 0.75, 0.12);
      master.connect(this.analyser!);
      harmonics.forEach((h, i) => {
        if (h <= 0.001) return;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = base * (i + 1);
        g.gain.value = h;
        o.connect(g);
        g.connect(master);
        o.start();
        o.stop(ctx.currentTime + dur + 0.6);
      });
      window.setTimeout(resolve, dur * 1000);
    });
  }

  async startMic(): Promise<AnalyserNode> {
    const ctx = this.ensure();
    if (!this.micStream) {
      this.micStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false },
      });
      this.micSource = ctx.createMediaStreamSource(this.micStream);
      this.micAnalyser = ctx.createAnalyser();
      this.micAnalyser.fftSize = 2048;
      this.micSource.connect(this.micAnalyser);
    }
    return this.micAnalyser!;
  }

  stopMic() {
    this.micStream?.getTracks().forEach((t) => t.stop());
    this.micStream = null;
    this.micSource = null;
    this.micAnalyser = null;
  }

  getAnalyser() {
    this.ensure();
    return this.analyser!;
  }
}

export const audio = new AudioEngine();

/* 自相关法测频率（限定 40–2500Hz 对应的滞后范围，保证实时性） */
export function detectPitch(buf: Float32Array, sampleRate: number): number | null {
  let rms = 0;
  for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / buf.length);
  if (rms < 0.015) return null;

  const half = Math.floor(buf.length / 2);
  const minLag = Math.floor(sampleRate / 2500);
  const maxLag = Math.min(half - 1, Math.ceil(sampleRate / 40));
  const corr = new Float32Array(maxLag + 1);
  for (let lag = minLag; lag <= maxLag; lag++) {
    for (let i = 0; i < half; i++) corr[lag] += buf[i] * buf[i + lag];
  }
  let d = minLag;
  while (d < maxLag && corr[d] > corr[d + 1]) d++;
  let maxPos = d;
  for (let i = d; i <= maxLag; i++) if (corr[i] > corr[maxPos]) maxPos = i;
  if (maxPos <= 0) return null;
  const f = sampleRate / maxPos;
  return f > 40 && f < 2500 ? f : null;
}

/* 频率 → 音名 */
const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export function freqToNote(f: number): string {
  const n = Math.round(12 * Math.log2(f / 440)) + 69;
  const name = NOTES[((n % 12) + 12) % 12];
  return `${name}${Math.floor(n / 12) - 1}`;
}
