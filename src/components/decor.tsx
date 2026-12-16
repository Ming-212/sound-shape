import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react';

/* 纸胶带 */
export function Tape({ style, red }: { style?: CSSProperties; red?: boolean }) {
  return <span aria-hidden className={`tape ${red ? 'tape-red' : ''}`} style={style} />;
}

/* 印章编号 */
export function Stamp({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <span className="stamp text-xs md:text-sm font-medium" style={style}>
      {children}
    </span>
  );
}

/* 撕纸分隔条 */
export function TornEdge({ flip, color = 'var(--cream)' }: { flip?: boolean; color?: string }) {
  return (
    <svg
      aria-hidden
      className="torn-divider"
      style={flip ? { transform: 'scaleY(-1)' } : undefined}
      viewBox="0 0 1200 46"
      preserveAspectRatio="none"
    >
      <path
        fill={color}
        d="M0,46 L0,30 L38,24 L75,32 L110,18 L150,28 L185,12 L230,26 L270,16 L310,30 L355,14 L395,28 L440,10 L480,24 L525,16 L565,30 L610,12 L650,26 L695,18 L735,32 L780,14 L820,28 L865,10 L905,24 L950,16 L990,30 L1035,12 L1075,26 L1120,18 L1160,28 L1200,20 L1200,46 Z"
      />
    </svg>
  );
}

/* 滚动显现容器 */
export function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${inView ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/* 板块标题：实验编号印章 + 大标题 + 手写批注 */
export function SectionHead({
  no,
  title,
  note,
  dark,
}: {
  no: string;
  title: string;
  note?: string;
  dark?: boolean;
}) {
  return (
    <div className="relative mb-10 md:mb-14">
      <Stamp>{no}</Stamp>
      <h2
        className={`f-display mt-3 text-3xl md:text-5xl leading-tight tracking-tight ${
          dark ? 'text-[#f7f2e4]' : 'text-[#161a16]'
        }`}
      >
        {title}
      </h2>
      {note && (
        <p className={`f-hand mt-2 text-xl md:text-2xl ${dark ? 'text-[#db9aa9]' : 'text-[#8a2438]'}`}>
          {note}
        </p>
      )}
    </div>
  );
}

/* 走马灯分隔带 */
export function Marquee({ items }: { items: string[] }) {
  const row = items.map((t, i) => (
    <span key={i} className="mx-6 flex items-center gap-6">
      <span className="f-mono text-sm md:text-base tracking-[0.2em]">{t}</span>
      <span aria-hidden className="inline-block h-2 w-2 rounded-full bg-current opacity-60" />
    </span>
  ));
  return (
    <div aria-hidden className="overflow-hidden border-y-2 border-[#161a16] bg-[#161a16] py-2.5 text-[#b0c6b3]">
      <div className="marquee-track">
        <div className="flex">{row}</div>
        <div className="flex">{row}</div>
      </div>
    </div>
  );
}
