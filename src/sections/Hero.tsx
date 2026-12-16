import { useEffect, useRef, useState } from 'react';
import { audio } from '../lib/audio';
import { Stamp, Tape } from '../components/decor';

/** 首页：层叠声波动画 + 单元驱动性问题 */
export default function Hero({ onStart }: { onStart?: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  const playRef = useRef(false);

  /* 多层正弦波叠加动画 */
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
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const waves = [
        { amp: 0.16, k: 0.011, sp: 1.0, color: 'rgba(247,242,228,0.9)', lw: 2.2 },
        { amp: 0.10, k: 0.02, sp: -1.6, color: 'rgba(219,51,86,0.85)', lw: 1.8 },
        { amp: 0.24, k: 0.006, sp: 0.6, color: 'rgba(247,242,228,0.35)', lw: 1.2 },
        { amp: 0.07, k: 0.032, sp: 2.4, color: 'rgba(230,217,184,0.6)', lw: 1.4 },
      ];
      waves.forEach((wv) => {
        ctx.beginPath();
        ctx.lineWidth = wv.lw * (window.devicePixelRatio > 1 ? 1.6 : 1);
        ctx.strokeStyle = wv.color;
        const env = (x: number) => Math.sin((x / w) * Math.PI); // 两端收束
        for (let x = 0; x <= w; x += 3) {
          const y =
            h / 2 +
            Math.sin(x * wv.k + t * wv.sp) * h * wv.amp * env(x) *
              (playRef.current ? 1.5 : 1);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
      t += reduced ? 0 : 0.03;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const toggleListen = async () => {
    if (playRef.current) {
      audio.stopTone();
      playRef.current = false;
      setPlaying(false);
    } else {
      audio.startTone(220, 0.7, 'sine');
      playRef.current = true;
      setPlaying(true);
      // 扫频演示：A3 → A4 → A5
      setTimeout(() => playRef.current && audio.startTone(440, 0.7, 'sine'), 700);
      setTimeout(() => playRef.current && audio.startTone(880, 0.7, 'sine'), 1400);
      setTimeout(() => {
        audio.stopTone();
        playRef.current = false;
        setPlaying(false);
      }, 2600);
    }
  };

  return (
    <section id="hero" className="dark-panel relative flex min-h-[100dvh] flex-col overflow-hidden">
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 md:px-10 pt-24 pb-16">
        <Stamp style={{ transform: 'rotate(-4deg)' }}>FIELD NOTES · 声学卷</Stamp>

        <h1 className="f-display mt-6 text-[13vw] md:text-[7.5rem] leading-[0.95] tracking-tight text-[#f7f2e4]">
          声音的
          <span className="text-[#db3356]">形状</span>
        </h1>

        <p className="f-hand mt-4 max-w-xl text-2xl md:text-3xl text-[#e6d9b8] -rotate-1">
          —— 声音看不见、摸不着，我们能为它画一幅像吗？
        </p>

        <p className="mt-6 max-w-xl text-base md:text-lg leading-relaxed text-[#e9e2d2]">
          一本可以玩的声学实验手账：用示波器给声音画像，看盐粒在钢板上开花，
          让驻波在绳上站住，拆开音色的谐波配方。六个站点，四次闯关，
          完成你的<span className="marker">「声学实验员」认证</span>。
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <button className="stamp-btn stamp-btn-accent" onClick={() => onStart?.()}>
            开始实验 →
          </button>
          <button className="stamp-btn" onClick={toggleListen} aria-pressed={playing}>
            {playing ? '■ 停止试听' : '▶ 听一听这段声波'}
          </button>
        </div>

        <div className="f-mono mt-12 flex flex-wrap gap-x-8 gap-y-2 text-xs tracking-widest text-[#b0c6b3]">
          <span>EXP.01–06</span>
          <span>初中物理 · 声现象单元</span>
          <span>振动 / 波形 / 驻波 / 频谱</span>
        </div>
      </div>

      {/* 底部撕纸 */}
      <svg aria-hidden className="relative z-10 block w-full" style={{ height: 46 }} viewBox="0 0 1200 46" preserveAspectRatio="none">
        <path
          fill="var(--paper)"
          d="M0,46 L0,26 L42,32 L80,20 L118,34 L160,16 L205,30 L245,14 L290,28 L330,18 L375,32 L415,12 L460,26 L500,10 L545,28 L585,16 L630,30 L670,14 L715,26 L755,36 L800,18 L840,30 L885,12 L925,26 L970,16 L1010,30 L1055,14 L1095,28 L1140,18 L1200,24 L1200,46 Z"
        />
      </svg>
      <Tape style={{ top: 96, right: '8%', transform: 'rotate(8deg)' }} />
    </section>
  );
}
