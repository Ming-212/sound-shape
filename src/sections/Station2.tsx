import { useEffect, useRef, useState } from 'react';
import { audio } from '../lib/audio';
import { SectionHead, Reveal, Tape } from '../components/decor';

/* 经典频率档位：(n, m) 模态对 + 展示用频率标签 */
export const CHLADNI_PRESETS = [
  { n: 1, m: 2, f: 262, name: '低音 · do' },
  { n: 1, m: 3, f: 440, name: '标准音 · la' },
  { n: 2, m: 3, f: 523, name: '高八度 · do' },
  { n: 1, m: 4, f: 659, name: '泛音 · mi' },
  { n: 3, m: 4, f: 784, name: '泛音 · sol' },
  { n: 2, m: 5, f: 988, name: '泛音 · si' },
];

/** 克拉德尼方程：cos(nπx)cos(mπy) − cos(mπx)cos(nπy) */
export function chladni(x: number, y: number, n: number, m: number) {
  return (
    Math.cos(n * Math.PI * x) * Math.cos(m * Math.PI * y) -
    Math.cos(m * Math.PI * x) * Math.cos(n * Math.PI * y)
  );
}

export default function Station2() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pos, setPos] = useState(1); // 档位 0..5（连续，档位间渐变）
  const posRef = useRef(1);
  const [running, setRunning] = useState(true);
  const runRef = useRef(true);
  const [soundOn, setSoundOn] = useState(false);

  const lo = Math.floor(pos);
  const hi = Math.min(lo + 1, CHLADNI_PRESETS.length - 1);
  const mix = pos - lo;
  const n = CHLADNI_PRESETS[lo].n * (1 - mix) + CHLADNI_PRESETS[hi].n * mix;
  const m = CHLADNI_PRESETS[lo].m * (1 - mix) + CHLADNI_PRESETS[hi].m * mix;
  const fLabel = Math.round(CHLADNI_PRESETS[lo].f * (1 - mix) + CHLADNI_PRESETS[hi].f * mix);

  useEffect(() => {
    posRef.current = pos;
  }, [pos]);
  useEffect(() => {
    runRef.current = running;
  }, [running]);

  /* 驱动音：与滑块同频发声，拖动时是连续滑音，停在档位上就是该档的音高 */
  const sounding = soundOn && running;
  useEffect(() => {
    if (sounding) audio.startTone(fLabel, 0.45, 'sine');
    else audio.stopTone();
  }, [fLabel, sounding]);

  /* 离开本页立即静音，避免与其它站点争用同一个振荡器 */
  useEffect(() => () => {
    audio.stopTone();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let raf = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
    };
    resize();
    window.addEventListener('resize', resize);

    const isMobile = window.innerWidth < 768;
    const N = isMobile ? 4500 : 9000;
    const px = new Float32Array(N);
    const py = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      px[i] = Math.random();
      py[i] = Math.random();
    }

    const draw = () => {
      raf = requestAnimationFrame(draw);
      const w = canvas.width;
      const h = canvas.height;
      const side = Math.min(w, h);
      const ox = (w - side) / 2;
      const oy = (h - side) / 2;

      // 半透明拖尾背景
      ctx.fillStyle = 'rgba(16,21,15,0.28)';
      ctx.fillRect(0, 0, w, h);
      // 钢板边框
      ctx.strokeStyle = 'rgba(176,198,179,0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect(ox, oy, side, side);

      const p = posRef.current;
      const l = Math.floor(p);
      const hh = Math.min(l + 1, CHLADNI_PRESETS.length - 1);
      const t = p - l;
      const nn = CHLADNI_PRESETS[l].n * (1 - t) + CHLADNI_PRESETS[hh].n * t;
      const mm = CHLADNI_PRESETS[l].m * (1 - t) + CHLADNI_PRESETS[hh].m * t;

      const step = reduced || !runRef.current ? 0 : 1;
      ctx.fillStyle = '#e6d9b8';
      const dot = Math.max(1.2, side / 480);
      for (let i = 0; i < N; i++) {
        if (step) {
          const v = Math.abs(chladni(px[i], py[i], nn, mm));
          // 振幅越大，沙粒跳得越远；波节处几乎静止
          const jump = 0.0012 + v * v * 0.03;
          const a = Math.random() * Math.PI * 2;
          px[i] += Math.cos(a) * jump * (0.3 + Math.random());
          py[i] += Math.sin(a) * jump * (0.3 + Math.random());
          // 出界回弹
          if (px[i] < 0.005) px[i] = 0.005;
          if (px[i] > 0.995) px[i] = 0.995;
          if (py[i] < 0.005) py[i] = 0.005;
          if (py[i] > 0.995) py[i] = 0.995;
        }
        ctx.fillRect(ox + px[i] * side, oy + py[i] * side, dot, dot);
      }
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section id="station-2" className="dark-panel relative px-4 md:px-10 pt-28 pb-16 md:pt-32 md:pb-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHead no="EXP.02" title="第二站 · 沙粒跳舞" note="克拉德尼板：盐粒在钢板上「开」出驻波的花" dark />
        </Reveal>

        <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr]">
          <Reveal className="relative">
            <Tape style={{ top: -12, left: '10%', transform: 'rotate(-4deg)' }} red />
            <div className="canvas-frame aspect-square">
              <canvas ref={canvasRef} className="h-full w-full" aria-label="克拉德尼图形模拟区" />
              <span className="f-mono absolute left-3 top-2 text-[10px] tracking-widest text-[#b0c6b3]/70">
                CHLADNI PLATE · 220mm × 220mm
              </span>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button className="stamp-btn" onClick={() => setRunning(!running)} aria-pressed={running}>
                {running ? '⏸ 暂停振动' : '▶ 继续振动'}
              </button>
              <button
                className={`stamp-btn ${soundOn ? 'stamp-btn-accent' : ''}`}
                onClick={() => setSoundOn(!soundOn)}
                aria-pressed={soundOn}
              >
                {soundOn ? '♪ 驱动音 · 开' : '♪ 听驱动音'}
              </button>
              <p className="f-mono text-xs tracking-widest text-[#b0c6b3]">
                模态 n={n.toFixed(1)} · m={m.toFixed(1)}
                {soundOn && running ? ` · ${fLabel} Hz` : ''}
              </p>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="page-card-flat p-5 md:p-7">
              <div className="mb-3 flex items-baseline justify-between">
                <label htmlFor="s2-freq" className="f-mono text-xs tracking-widest">驱动频率</label>
                <span className="f-mono text-2xl font-medium text-[#8a2438]">{fLabel} Hz</span>
              </div>
              <input
                id="s2-freq" type="range" min={0} max={CHLADNI_PRESETS.length - 1} step={0.01}
                value={pos} onChange={(e) => setPos(+e.target.value)} className="dial-slider"
              />
              <div className="f-mono mt-2 flex justify-between text-[10px] text-[#41493f]">
                {CHLADNI_PRESETS.map((p) => (
                  <span key={p.f}>{p.f}</span>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {CHLADNI_PRESETS.map((p, i) => (
                  <button
                    key={p.f}
                    onClick={() => setPos(i)}
                    className={`border-2 border-[#161a16] px-3 py-1.5 text-xs transition-colors ${
                      Math.round(pos) === i ? 'bg-[#db3356] text-[#f7f2e4]' : 'bg-[#f7f2e4] hover:bg-[#e6d9b8]'
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>

              <div className="mt-6 border-t-2 border-dashed border-[#161a16]/30 pt-4 text-sm leading-relaxed">
                <p className="f-hand text-xl text-[#8a2438]">为什么会开花？</p>
                <p className="mt-2">
                  钢板被驱动时形成<span className="marker-green">驻波</span>：波腹处剧烈振动，把盐粒弹开；
                  波节处几乎不动，盐粒便停留聚集。花纹就是波节的连线——
                  <span className="marker">每一朵「花」都对应一个确定的频率</span>。
                </p>
                <p className="mt-3 text-[#41493f]">
                  恩斯特·克拉德尼因此被称为「声学之父」，他曾在小提琴的琴声里让图形一次次绽放。
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
