import { Reveal, SectionHead, Tape } from '../components/decor';

/**
 * 第四站的两个延伸实验页
 * ---------------------------------------------------------------
 * 这两页是独立的离线单页（three.js / Web Audio / MediaPipe），
 * 放在 public/labs/ 下，用 iframe 原样嵌入，不改动其内部逻辑与排版。
 * 高度取 74vh，保证下方仍能看到使用提示与翻页器（iframe 内不滚动，
 * 鼠标进入后滚轮不再传回父页，所以要留出可滚动区域）。
 */

interface LabProps {
  id: string;
  no: string;
  title: string;
  note: string;
  src: string;
  hint: string;
  hint2?: string;
}

function Lab({ id, no, title, note, src, hint, hint2 }: LabProps) {
  return (
    <section id={id} className="relative px-4 md:px-10 pt-28 pb-14 md:pt-32 md:pb-20">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <SectionHead no={no} title={title} note={note} />
            </div>
            <a
              href={src}
              target="_blank"
              rel="noreferrer"
              className="f-mono mb-10 md:mb-14 shrink-0 border-2 border-[#161a16] bg-[#f7f2e4] px-3 py-1.5 text-[11px] tracking-widest shadow-[3px_3px_0_#161a16] transition-transform duration-150 hover:-translate-x-px hover:-translate-y-px hover:shadow-[4px_4px_0_#161a16]"
            >
              ↗ 全屏打开
            </a>
          </div>
        </Reveal>

        <Reveal className="relative">
          <Tape style={{ top: -12, right: '13%', transform: 'rotate(-3deg)' }} />
          <div className="page-card-flat p-3 md:p-4">
            <iframe
              src={src}
              title={title}
              className="block h-[74vh] max-h-[820px] min-h-[580px] w-full border-2 border-[#161a16] bg-[#e9dfc6]"
              allow="camera; microphone; autoplay; fullscreen; clipboard-write"
              loading="lazy"
            />
            <p className="f-mono mt-3 border-t border-[#161a16]/20 pt-3 text-[11px] leading-relaxed tracking-wider text-[#41493f]">
              <span className="text-[#8a2438]">操作：</span>
              {hint}
              {hint2 && (
                <>
                  <br />
                  {hint2}
                </>
              )}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* 续一 · 声波相消干涉与传播介质 */
export function InterferenceLab() {
  return (
    <Lab
      id="exp-5"
      no="EXP.04-B"
      title="续一 · 波撞在一起"
      note="让两列波反相叠加，噪声真的会安静下来"
      src={`${import.meta.env.BASE_URL}labs/interference.html`}
      hint="拖动左侧三个滑块：把「相位差」推到 180°、抵消波振幅调成与噪声相等，看合成波归平。"
      hint2="切换「隔音海绵 / 真空罩」可对比传播介质对声音的影响；右侧 3D 台可用鼠标拖动旋转。"
    />
  );
}

/* 续二 · 3D 声学实验室（空间手势演奏） */
export function SpatialLab() {
  return (
    <Lab
      id="exp-6"
      no="EXP.04-C"
      title="续二 · 走进声场"
      note="把手伸进镜头，让空间位置变成音高"
      src={`${import.meta.env.BASE_URL}labs/spatial.html`}
      hint="点「开启手势演奏」授权摄像头；食指左右移动按压长笛音孔，捏合拇指与食指可切换长笛 / 小提琴 / 音叉。"
      hint2="没有摄像头时可直接用鼠标在 3D 乐器上滑动演奏。"
    />
  );
}

export default Lab;
