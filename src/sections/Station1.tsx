import { useEffect, useRef, useState } from 'react';
import { audio, detectPitch, freqToNote, type WaveType } from '../lib/audio';
import { SectionHead, Reveal, Tape } from '../components/decor';

const WAVE_TYPES: { key: WaveType; label: string }[] = [
  { key: 'sine', label: '正弦' },
  { key: 'triangle', label: '三角' },
  { key: 'square', label: '方波' },
  { key: 'sawtooth', label: '锯齿' },
];

export default function Station1() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<'tone' | 'mic'>('tone');
  const [freq, setFreq] = useState(220);
  const [amp, setAmp] = useState(0.6);
  const [wave, setWave] = useState<WaveType>('sine');
  const [playing, setPlaying] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [micError, setMicError] = useState('');
  const [measured, setMeasured] = useState<number | null>(null);

  const stateRef = useRef({ mode, playing, micOn });
  stateRef.current = { mode, playing, micOn };

  /* 画布绘制循环 */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let raf = 0;
    let buf = new Float32Array(2048);
    const ensureBuf = (an: AnalyserNode) => {
      if (buf.length !== an.fftSize) buf = new Float32Array(an.fftSize);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
    };
    resize();
    window.addEventListener('resize', resize);

    const drawGrid = (w: number, h: number) => {
      ctx.strokeStyle = 'rgba(176,198,179,0.14)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= w; x += w / 12) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y <= h; y += h / 8) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
    };

    const draw = () => {
      raf = requestAnimationFrame(draw);
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#10150f';
      ctx.fillRect(0, 0, w, h);
      drawGrid(w, h);

      const s = stateRef.current;
      let an: AnalyserNode | null = null;
      if (s.mode === 'mic' && s.micOn && audio.micAnalyser) an = audio.micAnalyser;
      else if (s.mode === 'tone' && s.playing) an = audio.getAnalyser();

      if (an) {
        ensureBuf(an);
        an.getFloatTimeDomainData(buf);
        if (s.mode === 'mic') {
          const f = detectPitch(buf, audio.ctx!.sampleRate);
          setMeasured(f);
        }
      } else {
        buf.fill(0);
        if (s.mode === 'mic') setMeasured(null);
      }

      ctx.beginPath();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = s.mode === 'mic' ? '#db3356' : '#b0c6b3';
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 8;
      for (let i = 0; i < buf.length; i++) {
        const x = (i / buf.length) * w;
        const y = h / 2 + buf[i] * h * 0.42;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      if (!an) {
        ctx.fillStyle = 'rgba(176,198,179,0.5)';
        ctx.font = `${14 * Math.min(window.devicePixelRatio, 2)}px "DM Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.fillText(s.mode === 'mic' ? '点击「开启麦克风」让声音现形' : '点击「发声」让声音现形', w / 2, h / 2 - 14);
      }
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  /* 参数变化时更新振荡器 */
  useEffect(() => {
    if (playing && mode === 'tone') audio.startTone(freq, amp, wave);
  }, [freq, amp, wave, playing, mode]);

  /* 卸载时停声 */
  useEffect(() => () => { audio.stopTone(); audio.stopMic(); }, []);

  const togglePlay = () => {
    if (playing) {
      audio.stopTone();
      setPlaying(false);
    } else {
      audio.startTone(freq, amp, wave);
      setPlaying(true);
    }
  };

  const toggleMic = async () => {
    if (micOn) {
      audio.stopMic();
      setMicOn(false);
      setMeasured(null);
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('当前是 http 访问，浏览器禁止调用麦克风：请改用 https 打开（本机可用 localhost）');
      return;
    }
    try {
      await audio.startMic();
      setMicOn(true);
      setMicError('');
    } catch {
      setMicError('无法访问麦克风：请检查浏览器权限设置后重试');
    }
  };

  const switchMode = (m: 'tone' | 'mic') => {
    setMode(m);
    if (m === 'tone') {
      audio.stopMic();
      setMicOn(false);
    } else {
      audio.stopTone();
      setPlaying(false);
    }
  };

  return (
    <section id="station-1" className="relative px-4 md:px-10 pt-28 pb-16 md:pt-32 md:pb-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHead no="EXP.01" title="第一站 · 声音的波形" note="先让声音「现形」——对着它说话试试！" />
        </Reveal>

        <Reveal className="relative">
          <Tape style={{ top: -14, left: '6%', transform: 'rotate(-5deg)' }} />
          <Tape style={{ top: -12, right: '8%', transform: 'rotate(4deg)' }} red />
          <div className="page-card-flat p-4 md:p-8">
            {/* 模式切换 */}
            <div className="mb-5 flex flex-wrap gap-2">
              <button
                className={`stamp-btn text-xs md:text-sm ${mode === 'tone' ? 'stamp-btn-dark' : ''}`}
                onClick={() => switchMode('tone')}
                aria-pressed={mode === 'tone'}
              >
                纯音发生器
              </button>
              <button
                className={`stamp-btn text-xs md:text-sm ${mode === 'mic' ? 'stamp-btn-accent' : ''}`}
                onClick={() => switchMode('mic')}
                aria-pressed={mode === 'mic'}
              >
                麦克风实时采集
              </button>
            </div>

            <div className="canvas-frame aspect-[16/8] md:aspect-[16/6]">
              <canvas ref={canvasRef} className="h-full w-full" aria-label="示波器波形显示区" />
              <span className="f-mono absolute left-3 top-2 text-[10px] tracking-widest text-[#b0c6b3]/70">
                OSCILLOSCOPE · CH-1
              </span>
            </div>

            {/* 控制面板 */}
            {mode === 'tone' ? (
              <div className="mt-6 grid gap-6 md:grid-cols-3">
                <div>
                  <div className="mb-2 flex items-baseline justify-between">
                    <label htmlFor="s1-freq" className="f-mono text-xs tracking-widest">频率 FREQUENCY</label>
                    <span className="f-mono text-lg font-medium">
                      {freq} Hz <span className="text-sm text-[#41493f]">≈ {freqToNote(freq)}</span>
                    </span>
                  </div>
                  <input
                    id="s1-freq" type="range" min={80} max={1200} step={1} value={freq}
                    onChange={(e) => setFreq(+e.target.value)} className="dial-slider"
                  />
                  <p className="f-hand mt-2 text-lg text-[#41493f]">频率越高，音调越高，波形越密</p>
                </div>
                <div>
                  <div className="mb-2 flex items-baseline justify-between">
                    <label htmlFor="s1-amp" className="f-mono text-xs tracking-widest">振幅 AMPLITUDE</label>
                    <span className="f-mono text-lg font-medium">{Math.round(amp * 100)}%</span>
                  </div>
                  <input
                    id="s1-amp" type="range" min={5} max={100} step={1} value={Math.round(amp * 100)}
                    onChange={(e) => setAmp(+e.target.value / 100)} className="dial-slider"
                  />
                  <p className="f-hand mt-2 text-lg text-[#41493f]">振幅越大，响度越大，波形越高</p>
                </div>
                <div>
                  <p className="f-mono mb-2 text-xs tracking-widest">波形 WAVEFORM</p>
                  <div className="flex flex-wrap gap-2">
                    {WAVE_TYPES.map((w) => (
                      <button
                        key={w.key}
                        onClick={() => setWave(w.key)}
                        aria-pressed={wave === w.key}
                        className={`border-2 border-[#161a16] px-3 py-1.5 text-sm transition-colors ${
                          wave === w.key ? 'bg-[#161a16] text-[#f7f2e4]' : 'bg-[#f7f2e4] hover:bg-[#e6d9b8]'
                        }`}
                      >
                        {w.label}
                      </button>
                    ))}
                  </div>
                  <button className="stamp-btn stamp-btn-accent mt-4 w-full" onClick={togglePlay} aria-pressed={playing}>
                    {playing ? '■ 停止' : '▶ 发声'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
                <button className="stamp-btn stamp-btn-accent" onClick={toggleMic} aria-pressed={micOn}>
                  {micOn ? '■ 关闭麦克风' : '● 开启麦克风'}
                </button>
                {micOn && (
                  <p className="f-mono text-sm md:text-base">
                    测得频率：
                    <span className="text-xl font-medium text-[#db3356]">
                      {measured ? `${measured.toFixed(1)} Hz ≈ ${freqToNote(measured)}` : '——'}
                    </span>
                  </p>
                )}
                {micError && <p className="text-sm text-[#db3356]">{micError}</p>}
                <p className="f-hand w-full text-lg text-[#41493f]">
                  说话、吹口哨、拍手——看看不同声音的波形有什么不一样。麦克风数据只在本机实时处理，不会上传。
                </p>
              </div>
            )}
          </div>
        </Reveal>

        {/* 观察任务单 */}
        <Reveal delay={120}>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              ['① 你看到了什么？', '波形是平直的还是起伏的？改变频率滑块，波形发生了什么变化？'],
              ['② 为什么会这样？', '音调高低与波形疏密有什么关系？响度大小与波形高矮有什么关系？'],
              ['③ 还能怎么变？', '换成方波再听——同样频率下，音色变了吗？猜猜为什么。'],
            ].map(([t, d]) => (
              <div key={t} className="page-card p-5 -rotate-1">
                <p className="f-hand text-xl text-[#8a2438]">{t}</p>
                <p className="mt-2 text-sm leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
