import { useState } from 'react';
import { Reveal, SectionHead, Tape } from '../components/decor';

/**
 * 第一站延伸页 · 知识加油站
 * ---------------------------------------------------------------
 * 这里放一段 2 分 50 秒的波形讲解片（AI 动画 + 第一站内容串讲，含正弦波/方波对比），
 * 讲的就是第一站底部那三个观察任务。
 *
 * 接入方式：把成片放到 public/videos/s1-waveform.mp4 即可，
 * 页面会自动从「占位框」变成真正的播放器，排版不用动、代码不用改。
 * 想换文件名时，改下面 CLIP.file；想直接用外链时，填 CLIP.src 覆盖。
 */

const CLIP = {
  file: 's1-waveform.mp4', // public/videos/ 下的文件名
  src: '', // ← 一般留空；只有要用外链/其它路径时才填
  poster: '', // ← 可选：首帧图，如 `${import.meta.env.BASE_URL}videos/s1-waveform.jpg`
  path: 'public/videos/s1-waveform.mp4',
  duration: '02:50',
};

const QUESTIONS: [string, string, string][] = [
  ['①', '你看到了什么？', '波形是平直的还是起伏的？改变频率滑块，波形发生了什么变化？'],
  ['②', '为什么会这样？', '音调高低与波形疏密有什么关系？响度大小与波形高矮有什么关系？'],
  ['③', '还能怎么变？', '换成方波再听——同样频率下，音色变了吗？猜猜为什么。'],
];

export default function KnowledgeClip() {
  // pending：还在加载（显示占位框）／ready：可以播 ／missing：文件还没放
  const [state, setState] = useState<'pending' | 'ready' | 'missing'>('pending');
  const src = CLIP.src || `${import.meta.env.BASE_URL}videos/${CLIP.file}`;
  const hasVideo = state === 'ready';

  return (
    <section id="clip-1" className="relative px-4 md:px-10 pt-28 pb-16 md:pt-32 md:pb-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHead
            no="EXP.01-B"
            title="续一 · 知识加油站"
          />
        </Reveal>

        {/* 视频位 */}
        <Reveal className="relative">
          <Tape style={{ top: -13, left: '6%', transform: 'rotate(-5deg)' }} />
          <Tape style={{ top: -11, right: '9%', transform: 'rotate(4deg)' }} red />
          <div className="page-card-flat p-3 md:p-5">
            <div className="relative aspect-[16/9]">
              {state !== 'ready' && (
                <div
                  className="canvas-frame flex flex-col items-center justify-center gap-4 px-6 text-center"
                  style={{
                    // 内联覆盖 .canvas-frame 自带的 position:relative，否则占位框会塌成内容高度
                    position: 'absolute',
                    inset: 0,
                    backgroundImage:
                      'repeating-linear-gradient(0deg, rgba(176,198,179,.075) 0 1px, transparent 1px 44px), repeating-linear-gradient(90deg, rgba(176,198,179,.075) 0 1px, transparent 1px 44px)',
                  }}
                >
                  <span className="f-mono absolute left-3 top-2 text-[10px] tracking-widest text-[#b0c6b3]/70">
                    CLIP · EXP.01-B · {CLIP.duration}
                  </span>
                  <span className="f-mono absolute right-3 top-2 text-[10px] tracking-widest text-[#b0c6b3]/45">
                    16:9 · 1080P
                  </span>

                  {/* 播放印章（方形，与全站零圆角一致） */}
                  <span
                    aria-hidden
                    className="grid h-16 w-16 place-items-center border-2 border-[#b0c6b3]/70 text-2xl leading-none text-[#b0c6b3] md:h-24 md:w-24 md:text-4xl"
                  >
                    ▶
                  </span>

                  <p className="f-hand text-xl text-[#b0c6b3] md:text-3xl">视频位已留好，成片待接入</p>
                  <p className="f-mono text-[11px] leading-loose tracking-wider text-[#b0c6b3]/60 md:text-xs">
                    {CLIP.path}
                    <br />
                    2 分 50 秒 · AI 动画讲解
                  </p>
                </div>
              )}

              {state !== 'missing' && (
                <video
                  className={`absolute inset-0 h-full w-full border-2 border-[#161a16] bg-[#10150f] object-contain ${
                    state === 'ready' ? '' : 'pointer-events-none opacity-0'
                  }`}
                  src={src}
                  poster={CLIP.poster || undefined}
                  controls
                  preload="metadata"
                  playsInline
                  onLoadedMetadata={() => setState('ready')}
                  onError={() => setState('missing')}
                >
                  你的浏览器不支持视频播放，可直接下载观看。
                </video>
              )}
            </div>

            <p className="f-mono mt-3 border-t border-[#161a16]/20 pt-3 text-[11px] leading-relaxed tracking-wider text-[#41493f]">
              <span className="text-[#8a2438]">{hasVideo ? '提示：' : '待接入：'}</span>
              {hasVideo
                ? '片子看完再往下填三问；没听清的地方可以拖回去重看，尤其是换方波那一段。'
                : '把成片放到 ' + CLIP.path + '，刷新页面这里就会自动变成播放器，不用改代码。'}
            </p>
          </div>
        </Reveal>

        {/* 三问 · 看完再填 */}
        <Reveal delay={120}>
          <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="f-mono bg-[#161a16] px-2 py-1 text-[10px] tracking-[0.16em] text-[#f7f2e4]">
              WATCH &amp; ANSWER
            </span>
            <span className="f-hand text-lg text-[#8a2438] md:text-xl">
              看完片子，把这三格填上——第一站拖滑块时的疑问，答案都在里面
            </span>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {QUESTIONS.map(([no, q, d], i) => (
              <div
                key={no}
                className={`page-card flex min-h-[210px] flex-col p-5 ${i === 1 ? 'rotate-1' : '-rotate-1'}`}
              >
                <p className="f-mono text-[10px] tracking-[0.14em] text-[#8a2438]">
                  {no} / 观察任务
                </p>
                <p className="f-hand mt-1 text-xl text-[#8a2438]">{q}</p>
                <p className="mt-2 text-sm leading-relaxed">{d}</p>
                <p className="f-mono mt-auto pt-4 text-[10.5px] tracking-[0.1em] text-[#161a16]/55">
                  ↑ 答案写在这页的格子上
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
