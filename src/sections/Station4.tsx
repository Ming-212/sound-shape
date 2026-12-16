import { useEffect, useRef, useState } from 'react';
import { audio } from '../lib/audio';
import { SectionHead, Reveal, Tape } from '../components/decor';

interface Instrument {
  name: string;
  en: string;
  recipe: number[];
  color: string;
  desc: string;
}

const INSTRUMENTS: Instrument[] = [
  {
    name: '长笛', en: 'FLUTE', color: '#b0c6b3',
    recipe: [1, 0.25, 0.06, 0.02],
    desc: '谐波极少，基音占绝对主导——所以音色「纯净空灵」。',
  },
  {
    name: '单簧管', en: 'CLARINET', color: '#e6d9b8',
    recipe: [1, 0.04, 0.55, 0.02, 0.28, 0.01, 0.12],
    desc: '奇次谐波特别强、偶次谐波很弱——所以音色「圆润发闷」。',
  },
  {
    name: '钢琴', en: 'PIANO', color: '#db3356',
    recipe: [1, 0.55, 0.35, 0.22, 0.12, 0.06],
    desc: '谐波丰富但逐级衰减——所以音色「明亮饱满」。',
  },
  {
    name: '小提琴', en: 'VIOLIN', color: '#d9a05b',
    recipe: [1, 0.65, 0.75, 0.45, 0.35, 0.25, 0.15, 0.08],
    desc: '高次谐波依然强劲——所以音色「辉煌嘹亮」。',
  },
];

const BASE_NOTES = [
  { label: 'A3 · 220Hz', f: 220 },
  { label: 'C4 · 262Hz', f: 262 },
  { label: 'E4 · 330Hz', f: 330 },
];

export default function Station4() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [current, setCurrent] = useState<Instrument | null>(null);
  const [note, setNote] = useState(BASE_NOTES[0]);
  const currentRef = useRef<Instrument | null>(null);
  currentRef.current = current;

  /* 瀑布图：每帧画一行 FFT，整体上移 */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let raf = 0;
    let fft = new Uint8Array(1024);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth * dpr;
      const h = canvas.clientHeight * dpr;
      const img = w > 0 && h > 0 ? ctx.getImageData(0, 0, canvas.width || 1, canvas.height || 1) : null;
      canvas.width = w;
      canvas.height = h;
      ctx.fillStyle = '#10150f';
      ctx.fillRect(0, 0, w, h);
      if (img && img.width > 1) {
        try { ctx.putImageData(img, 0, 0); } catch { /* 尺寸不符时忽略 */ }
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const ROW = 3;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const w = canvas.width;
      const h = canvas.height;
      if (w === 0) return;
      if (reduced) return;

      // 整体上移
      ctx.drawImage(canvas, 0, -ROW);

      // 顶部画新一行频谱
      ctx.fillStyle = '#10150f';
      ctx.fillRect(0, h - ROW, w, ROW);

      const inst = currentRef.current;
      if (inst) {
        const an = audio.getAnalyser();
        if (fft.length !== an.frequencyBinCount) fft = new Uint8Array(an.frequencyBinCount);
        an.getByteFrequencyData(fft);
        const sr = audio.ctx!.sampleRate;
        const bins = Math.floor(w);
        for (let x = 0; x < bins; x++) {
          const freq = (x / bins) * 4000; // 0–4kHz
          const idx = Math.min(fft.length - 1, Math.round((freq / (sr / 2)) * fft.length));
          const v = fft[idx] / 255;
          if (v > 0.03) {
            const alpha = Math.min(1, v * 1.6);
            ctx.fillStyle = hexA(inst.color, alpha);
            ctx.fillRect(x, h - ROW, 1, ROW);
          }
        }
      }
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const hexA = (hex: string, a: number) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${a})`;
  };

  const play = async (inst: Instrument) => {
    setCurrent(inst);
    await audio.playTimbre(inst.recipe, note.f, 1.8);
    setCurrent(null);
  };

  return (
    <section id="station-4" className="dark-panel relative px-4 md:px-10 pt-28 pb-16 md:pt-32 md:pb-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHead no="EXP.04" title="第四站 · 声音的个性" note="同样的音调，为什么一听就不一样？拆开音色的配方" dark />
        </Reveal>

        <Reveal className="relative">
          <Tape style={{ top: -12, right: '12%', transform: 'rotate(-3deg)' }} />
          <div className="page-card-flat p-4 md:p-8">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="f-mono text-xs tracking-widest mr-1">基准音：</span>
              {BASE_NOTES.map((b) => (
                <button
                  key={b.f}
                  onClick={() => setNote(b)}
                  aria-pressed={note.f === b.f}
                  className={`border-2 border-[#161a16] px-3 py-1.5 text-xs transition-colors ${
                    note.f === b.f ? 'bg-[#161a16] text-[#f7f2e4]' : 'hover:bg-[#e6d9b8]'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>

            <div className="canvas-frame aspect-[16/7]">
              <canvas ref={canvasRef} className="h-full w-full" aria-label="频谱瀑布图" />
              <span className="f-mono absolute left-3 top-2 text-[10px] tracking-widest text-[#b0c6b3]/70">
                SPECTRUM WATERFALL · 0–4kHz · 最新一行在底部，历史向上流动
              </span>
              <span className="f-mono absolute right-3 top-2 text-[10px] tracking-widest text-[#b0c6b3]/70">
                频率 →
              </span>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {INSTRUMENTS.map((inst) => (
                <button
                  key={inst.name}
                  onClick={() => void play(inst)}
                  disabled={current !== null}
                  className="group border-2 border-[#161a16] bg-[#f7f2e4] p-4 text-left transition-transform duration-150 hover:-translate-y-1 disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  <div className="flex items-center justify-between">
                    <span className="f-display text-lg">{inst.name}</span>
                    <span
                      className="inline-block h-3 w-3 rounded-full border border-[#161a16]"
                      style={{ background: inst.color }}
                      aria-hidden
                    />
                  </div>
                  <p className="f-mono mt-0.5 text-[10px] tracking-widest text-[#41493f]">{inst.en}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#41493f]">{inst.desc}</p>
                  <p className="f-mono mt-3 text-xs text-[#8a2438]">
                    {current?.name === inst.name ? '♪ 演奏中…' : '▶ 演奏这个音'}
                  </p>
                </button>
              ))}
            </div>

            <p className="f-hand mt-5 text-lg text-[#41493f]">
              看瀑布图：基音在左边最亮的一条，往右是泛音列。竖条纹越多越密，音色越「辉煌」；只有孤零零一条，音色就「纯净」。
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
