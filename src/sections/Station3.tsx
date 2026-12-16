import { useEffect, useRef, useState } from 'react';
import { audio } from '../lib/audio';
import { SectionHead, Reveal, Tape } from '../components/decor';

export default function Station3() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [harm, setHarm] = useState(1);
  const harmRef = useRef(1);
  const [showParts, setShowParts] = useState(false);
  const partsRef = useRef(false);
  const [running, setRunning] = useState(true);
  const runRef = useRef(true);

  useEffect(() => { harmRef.current = harm; }, [harm]);
  useEffect(() => { partsRef.current = showParts; }, [showParts]);
  useEffect(() => { runRef.current = running; }, [running]);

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

    let t = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const w = canvas.width;
      const h = canvas.height;
      const n = harmRef.current;
      ctx.fillStyle = '#10150f';
      ctx.fillRect(0, 0, w, h);

      const x0 = w * 0.06;
      const x1 = w * 0.94;
      const L = x1 - x0;
      const cy = h / 2;
      const A = (h * 0.24) / Math.sqrt(n);

      // 参考中线
      ctx.strokeStyle = 'rgba(176,198,179,0.2)';
      ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x1, cy); ctx.stroke();
      ctx.setLineDash([]);

      // 入射/反射波（可选显示）
      if (partsRef.current) {
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = 'rgba(219,51,86,0.55)';
        ctx.beginPath();
        for (let x = 0; x <= L; x += 2) {
          const y = cy + A * 0.5 * Math.sin((2 * Math.PI * n * x) / L - t);
          x === 0 ? ctx.moveTo(x0 + x, y) : ctx.lineTo(x0 + x, y);
        }
        ctx.stroke();
        ctx.strokeStyle = 'rgba(230,217,184,0.5)';
        ctx.beginPath();
        for (let x = 0; x <= L; x += 2) {
          const y = cy - A * 0.5 * Math.sin((2 * Math.PI * n * x) / L + t);
          x === 0 ? ctx.moveTo(x0 + x, y) : ctx.lineTo(x0 + x, y);
        }
        ctx.stroke();
      }

      // 驻波本体 y = A·sin(nπx/L)·cos(t)
      const env = Math.cos(t);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#b0c6b3';
      ctx.shadowColor = '#b0c6b3';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let x = 0; x <= L; x += 2) {
        const y = cy + A * Math.sin((Math.PI * n * x) / L) * env;
        x === 0 ? ctx.moveTo(x0 + x, y) : ctx.lineTo(x0 + x, y);
      }
      ctx.stroke();
      // 包络虚线
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(176,198,179,0.35)';
      ctx.setLineDash([2, 5]);
      [1, -1].forEach((s) => {
        ctx.beginPath();
        for (let x = 0; x <= L; x += 2) {
          const y = cy + s * A * Math.abs(Math.sin((Math.PI * n * x) / L));
          x === 0 ? ctx.moveTo(x0 + x, y) : ctx.lineTo(x0 + x, y);
        }
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // 波节标记
      ctx.font = `${11 * Math.min(window.devicePixelRatio, 2)}px "DM Mono", monospace`;
      ctx.textAlign = 'center';
      for (let i = 0; i <= n; i++) {
        const x = x0 + (L * i) / n;
        ctx.fillStyle = '#db3356';
        ctx.beginPath();
        ctx.arc(x, cy, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(219,51,86,0.9)';
        ctx.fillText('节', x, cy + h * 0.3);
      }
      // 波腹标记
      ctx.fillStyle = 'rgba(230,217,184,0.9)';
      for (let i = 0; i < n; i++) {
        const x = x0 + (L * (i + 0.5)) / n;
        ctx.fillText('腹', x, cy - h * 0.28);
      }

      t += reduced || !runRef.current ? 0 : 0.05;
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const baseFreq = 110;
  const freq = baseFreq * harm;

  return (
    <section id="station-3" className="relative px-4 md:px-10 pt-28 pb-16 md:pt-32 md:pb-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHead no="EXP.03" title="第三站 · 看得见的驻波" note="让声波在绳上「站住」——数数有几段？" />
        </Reveal>

        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <Reveal className="relative">
            <Tape style={{ top: -12, left: '40%', transform: 'rotate(3deg)' }} />
            <div className="canvas-frame aspect-[16/8]">
              <canvas ref={canvasRef} className="h-full w-full" aria-label="驻波琴弦模拟区" />
              <span className="f-mono absolute left-3 top-2 text-[10px] tracking-widest text-[#b0c6b3]/70">
                STANDING WAVE · STRING L=1.0m
              </span>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button className="stamp-btn" onClick={() => setRunning(!running)} aria-pressed={running}>
                {running ? '⏸ 暂停' : '▶ 继续'}
              </button>
              <button
                className={`stamp-btn ${showParts ? 'stamp-btn-dark' : ''}`}
                onClick={() => setShowParts(!showParts)}
                aria-pressed={showParts}
              >
                {showParts ? '隐藏入射/反射波' : '分解：入射波 + 反射波'}
              </button>
              <button className="stamp-btn stamp-btn-accent" onClick={() => void audio.playToneOnce(freq, 1.2, 'sine', 0.5)}>
                ♪ 听这根弦（{freq} Hz）
              </button>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="page-card-flat p-5 md:p-7">
              <div className="mb-3 flex items-baseline justify-between">
                <label htmlFor="s3-harm" className="f-mono text-xs tracking-widest">倍频档位</label>
                <span className="f-mono text-2xl font-medium text-[#8a2438]">×{harm}</span>
              </div>
              <input
                id="s3-harm" type="range" min={1} max={6} step={1} value={harm}
                onChange={(e) => setHarm(+e.target.value)} className="dial-slider"
                aria-valuetext={`${harm} 倍频`}
              />
              <div className="f-mono mt-2 flex justify-between text-[10px] text-[#41493f]">
                {[1, 2, 3, 4, 5, 6].map((i) => <span key={i}>×{i}</span>)}
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                <div className="border-2 border-[#161a16] p-2">
                  <p className="f-mono text-lg font-medium">{harm + 1}</p>
                  <p className="text-xs text-[#41493f]">波节数</p>
                </div>
                <div className="border-2 border-[#161a16] p-2">
                  <p className="f-mono text-lg font-medium">{harm}</p>
                  <p className="text-xs text-[#41493f]">波腹数</p>
                </div>
                <div className="border-2 border-[#161a16] p-2">
                  <p className="f-mono text-lg font-medium">{freq}</p>
                  <p className="text-xs text-[#41493f]">频率 / Hz</p>
                </div>
              </div>

              <div className="mt-6 border-t-2 border-dashed border-[#161a16]/30 pt-4 text-sm leading-relaxed">
                <p className="f-hand text-xl text-[#8a2438]">波节与波腹</p>
                <p className="mt-2">
                  两列反向传播的波叠加后，有些点<span className="marker">永远不动（波节）</span>，
                  有些点<span className="marker-green">振动最猛（波腹）</span>。
                  弦长固定时，只能「站住」整数倍频率的波——这就是乐器音高确定的秘密。
                </p>
                <p className="mt-3 text-[#41493f]">
                  点击「分解」可以看到：驻波 = 入射波 + 反射波的叠加。
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
