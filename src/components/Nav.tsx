import { useState } from 'react';

export interface NavItem {
  id: string;
  label: string;
}

export default function Nav({
  items,
  current,
  onNavigate,
}: {
  items: NavItem[];
  current: string;
  onNavigate: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);

  const go = (id: string) => {
    onNavigate(id);
    setOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 md:px-8 py-3">
        <button
          onClick={() => go('hero')}
          className="f-display flex items-center gap-2 text-sm md:text-base tracking-tight bg-[#161a16] text-[#f7f2e4] px-4 py-2 border-2 border-[#161a16] shadow-[3px_3px_0_rgba(22,26,22,0.5)]"
        >
          <WaveIcon />
          声音的形状
        </button>

        {/* 桌面导航 */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#f7f2e4] border-2 border-[#161a16] px-2 py-1.5 shadow-[3px_3px_0_rgba(22,26,22,0.5)]">
          {items.slice(1).map(({ id, label }) => (
            <button
              key={id}
              onClick={() => go(id)}
              aria-current={current === id ? 'page' : undefined}
              className={`f-mono text-xs tracking-widest px-3 py-1.5 transition-colors duration-150 ${
                current === id ? 'bg-[#db3356] text-[#f7f2e4]' : 'hover:bg-[#e6d9b8]'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* 移动端汉堡 */}
        <button
          aria-label={open ? '关闭菜单' : '打开菜单'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="lg:hidden bg-[#f7f2e4] border-2 border-[#161a16] px-3 py-2 shadow-[3px_3px_0_rgba(22,26,22,0.5)]"
        >
          <svg width="22" height="16" viewBox="0 0 22 16" fill="none" stroke="#161a16" strokeWidth="2.5">
            {open ? (
              <>
                <line x1="2" y1="2" x2="20" y2="14" />
                <line x1="20" y1="2" x2="2" y2="14" />
              </>
            ) : (
              <>
                <line x1="0" y1="2" x2="22" y2="2" />
                <line x1="0" y1="8" x2="22" y2="8" />
                <line x1="0" y1="14" x2="22" y2="14" />
              </>
            )}
          </svg>
        </button>
      </div>

      {/* 移动端抽屉 */}
      {open && (
        <nav className="lg:hidden mx-4 bg-[#f7f2e4] border-2 border-[#161a16] shadow-[4px_4px_0_rgba(22,26,22,0.6)]">
          {items.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => go(id)}
              aria-current={current === id ? 'page' : undefined}
              className={`block w-full text-left f-mono text-sm tracking-widest px-5 py-3.5 border-b border-[#161a16]/15 last:border-0 ${
                current === id ? 'bg-[#db3356] text-[#f7f2e4]' : ''
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}

function WaveIcon() {
  return (
    <svg width="22" height="14" viewBox="0 0 22 14" fill="none" stroke="#db3356" strokeWidth="2" aria-hidden>
      <path d="M1 7 Q3.5 1 6 7 T11 7 T16 7 T21 7" />
    </svg>
  );
}
