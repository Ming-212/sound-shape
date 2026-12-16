import { useEffect, useState, type ComponentType } from 'react';
import Nav, { type NavItem } from '../components/Nav';
import { Marquee } from '../components/decor';
import Hero from '../sections/Hero';
import Station1 from '../sections/Station1';
import KnowledgeClip from '../sections/KnowledgeClip';
import Station2 from '../sections/Station2';
import Station3 from '../sections/Station3';
import Station4 from '../sections/Station4';
import { InterferenceLab, SpatialLab } from '../sections/Labs';
import Videos from '../sections/Videos';
import Quiz from '../sections/Quiz';
import Teacher from '../sections/Teacher';
import Footer from '../sections/Footer';

interface Page extends NavItem {
  full?: string; // 翻页按钮上显示的完整名称
  sub?: boolean; // 延伸页：进翻页序列，但不出现在导航栏
  owner?: string; // 延伸页归属的导航项（高亮停在这一项）
  comp: ComponentType<any>;
}

const PAGES: Page[] = [
  { id: 'hero', label: '首页', full: '首页 · 声音长什么样', comp: Hero },
  { id: 'station-1', label: '波形', full: '第一站 · 声音的波形', comp: Station1 },
  { id: 'clip-1', label: '知识加油站', full: '第一站 · 续一 · 知识加油站', comp: KnowledgeClip, sub: true, owner: 'station-1' },
  { id: 'station-2', label: '克拉德尼', full: '第二站 · 沙粒跳舞', comp: Station2 },
  { id: 'station-3', label: '驻波', full: '第三站 · 看得见的驻波', comp: Station3 },
  { id: 'station-4', label: '频谱', full: '第四站 · 声音的个性', comp: Station4 },
  { id: 'exp-5', label: '相消干涉', full: '第四站 · 续一 · 波撞在一起', comp: InterferenceLab, sub: true, owner: 'station-4' },
  { id: 'exp-6', label: '3D 实验室', full: '第四站 · 续二 · 走进声场', comp: SpatialLab, sub: true, owner: 'station-4' },
  { id: 'videos', label: '实录馆', full: '实验实录馆', comp: Videos },
  { id: 'quiz', label: '闯关', full: '声音实验室 · 闯关认证', comp: Quiz },
  { id: 'teacher', label: '教师站', full: '教师资源站', comp: Teacher },
];

/* 导航栏不新增条目：延伸页按 owner 归属到对应站点，高亮停在该站 */
const NAV_PAGES = PAGES.filter((p) => !p.sub);

function readHash(): string {
  const h = window.location.hash.replace('#', '');
  return PAGES.some((p) => p.id === h) ? h : 'hero';
}

export default function Home() {
  const [current, setCurrent] = useState<string>(() => readHash());
  const idx = PAGES.findIndex((p) => p.id === current);
  const page = PAGES[idx];
  const Active = page.comp;
  const navCurrent = page.sub ? page.owner ?? 'station-4' : current;

  const navigate = (id: string) => {
    if (!PAGES.some((p) => p.id === id)) return;
    setCurrent(id);
    window.history.replaceState(null, '', `#${id}`);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    const onHash = () => setCurrent(readHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <div className="grain relative min-h-[100dvh]">
      {/* 装订孔 */}
      <div className="binder-holes" aria-hidden>
        {Array.from({ length: 9 }).map((_, i) => (
          <span key={i} />
        ))}
      </div>

      <Nav items={NAV_PAGES} current={navCurrent} onNavigate={navigate} />

      {/* 当前页（key 触发重新挂载，滚动显现动画每次进入都会播放） */}
      <main key={current}>
        {current === 'hero' ? (
          <>
            <Hero onStart={() => navigate('station-1')} />
            <Marquee
              items={[
                '让声音现形', 'MAKE SOUND VISIBLE', '振动 · 波形 · 驻波 · 频谱',
                'EXP.01 示波器', 'EXP.02 克拉德尼', 'EXP.03 驻波', 'EXP.04 频谱',
              ]}
            />
          </>
        ) : (
          <Active />
        )}

        {/* 翻页器 */}
        {current !== 'hero' && (
          <Pager idx={idx} isSub={Boolean(page.sub)} onNavigate={navigate} />
        )}
      </main>

      <Footer />
    </div>
  );
}

function Pager({
  idx,
  isSub,
  onNavigate,
}: {
  idx: number;
  isSub?: boolean;
  onNavigate: (id: string) => void;
}) {
  const prev = PAGES[idx - 1];
  const next = PAGES[idx + 1];
  return (
    <nav
      aria-label="章节翻页"
      className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 md:px-10 pb-14"
    >
      {prev ? (
        <button className="stamp-btn" onClick={() => onNavigate(prev.id)}>
          {prev.sub || isSub ? `← 返回 · ${prev.label}` : `← 上一站 · ${prev.label}`}
        </button>
      ) : (
        <span />
      )}
      <span className="f-mono text-xs tracking-[0.25em] text-[#41493f]">
        {String(idx + 1).padStart(2, '0')} / {String(PAGES.length).padStart(2, '0')}
      </span>
      {next ? (
        <button className="stamp-btn stamp-btn-accent" onClick={() => onNavigate(next.id)}>
          {next.sub ? `继续 · ${next.label} →` : `下一站 · ${next.label} →`}
        </button>
      ) : (
        <button className="stamp-btn stamp-btn-dark" onClick={() => onNavigate('hero')}>
          ↺ 回到首页
        </button>
      )}
    </nav>
  );
}
