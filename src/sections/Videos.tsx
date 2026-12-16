import { useState } from 'react';
import { SectionHead, Reveal, Tape } from '../components/decor';

/**
 * 实验实录馆 · 六个实录位
 * ---------------------------------------------------------------
 * 每个卡位对应 public/videos/ 下的一个文件（cam-01.mp4 ~ cam-06.mp4）。
 * 文件在 → 自动变成播放器；文件不在 → 保持「视频待拍摄」占位框。
 * 换素材只要覆盖同名文件，不用改这里任何一行代码。
 */

const VIDEO_DIR = `${import.meta.env.BASE_URL}videos/`;

interface VideoSlot {
  no: string;
  file: string;
  title: string;
  duration: string;
  gear: string;
  tasks: string[];
  rotate: string;
}

const SLOTS: VideoSlot[] = [
  {
    no: 'CAM-01', file: 'cam-01.mp4', title: '音叉溅水', duration: '约 6 秒', rotate: '-rotate-2',
    gear: '音叉、水盆、清水',
    tasks: ['音叉碰到水面的一瞬间，水花从哪里溅起？', '水花和波纹是被什么带动起来的？这说明发声的音叉处于什么状态？', '为什么敲击后要立刻把音叉放进水里，而不是等一会儿？'],
  },
  {
    no: 'CAM-02', file: 'cam-02.mp4', title: '真空铃实验', duration: '约 17 秒', rotate: 'rotate-1',
    gear: '透明钟罩、蜂鸣器（电子发声器）、注射器抽气筒、软管与阀门',
    tasks: ['盖好钟罩、还没抽气时，听到的声音是怎样的？', '用注射器一点点往外抽气，声音越来越小——是蜂鸣器自己不响了吗？', '抽到近乎真空后声音几乎听不见，再把空气放回去声音又回来，这说明了什么？'],
  },
  {
    no: 'CAM-03', file: 'cam-03.mp4', title: '声波成像', duration: '约 11 秒', rotate: 'rotate-2',
    gear: '声波成像装置（聚音筒、激光头、电路板）、白色墙面、手机音源',
    tasks: ['装置没发声时，墙上的红色光点是什么样的？', '发声时，光点被拉成了什么样的轨迹？光点为什么会「画」出波浪线？', '换一首歌或改变音量，光点画出的图形有什么不同？'],
  },
  {
    no: 'CAM-04', file: 'cam-04.mp4', title: '看得见的声音', duration: '约 9 秒', rotate: '-rotate-1',
    gear: '燃烧的蜡烛、手机（播放音乐）、深色背景',
    tasks: ['手机播放音乐靠近烛焰时，烛焰发生了什么变化？', '音乐暂停或换成另一种节奏，烛焰的反应有什么不同？', '声音看不见也摸不着，这个实验为什么能让声音「被看见」？'],
  },
  {
    no: 'CAM-05', file: 'cam-05.mp4', title: '水杯共振', duration: '约 9 秒', rotate: 'rotate-1',
    gear: '高脚玻璃杯、清水、敲击槌',
    tasks: ['敲击杯口后，杯里的水面出现了什么现象？', '水花和波纹是被什么带动的？这说明杯壁正在做什么？', '往杯里加水或少加水再敲一次，音调会怎样变化？'],
  },
  {
    no: 'CAM-06', file: 'cam-06.mp4', title: '示波器看乐器', duration: '约 15 秒', rotate: '-rotate-2',
    gear: '手机（平板）里的「示波器」App、音叉、口琴、哨子等',
    tasks: ['敲击音叉时，示波器上出现的波形是什么样的？', '换成口琴等乐器，波形有什么不同？谁的波形更接近光滑的正弦曲线？', '与第四站频谱瀑布图对照：波形上的「毛刺」和泛音有关吗？'],
  },
];

/** 单个实录位：有文件就播，没文件就显示待拍占位 */
function SlotMedia({ slot }: { slot: VideoSlot }) {
  const [state, setState] = useState<'pending' | 'ready' | 'missing'>('pending');

  return (
    <div className="relative aspect-video overflow-hidden border-2 border-dashed border-[#161a16]/40 bg-[#e6d9b8]/40">
      {state !== 'ready' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <svg className="mx-auto mb-2 opacity-50" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#161a16" strokeWidth="1.5" aria-hidden>
              <rect x="2" y="5" width="14" height="14" rx="2" />
              <path d="M16 10l6-3v10l-6-3" />
            </svg>
            <p className="f-mono text-xs tracking-widest text-[#41493f]">{slot.no} · 实录位</p>
            <p className="f-hand mt-1 text-xl text-[#8a2438]">视频待拍摄</p>
            <p className="f-mono mt-1 text-[10px] tracking-wider text-[#41493f]/70">videos/{slot.file}</p>
          </div>
        </div>
      )}

      {state !== 'missing' && (
        <video
          className={`absolute inset-0 h-full w-full border-0 bg-[#10150f] object-contain ${
            state === 'ready' ? '' : 'pointer-events-none opacity-0'
          }`}
          src={`${VIDEO_DIR}${slot.file}`}
          controls
          preload="metadata"
          playsInline
          onLoadedMetadata={() => setState('ready')}
          onError={() => setState('missing')}
        >
          你的浏览器不支持视频播放。
        </video>
      )}

      <span className="f-mono absolute bottom-2 right-2 z-10 bg-[#e6d9b8]/85 px-1.5 text-[10px] text-[#41493f]">{slot.duration}</span>
    </div>
  );
}

export default function Videos() {
  return (
    <section id="videos" className="relative px-4 md:px-10 pt-28 pb-16 md:pt-32 md:pb-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHead
            no="ARCHIVE"
            title="实验实录馆"
            note="六段实拍已上线——带着问题去看，边看边记"
          />
        </Reveal>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {SLOTS.map((s, i) => (
            <Reveal key={s.no} delay={(i % 3) * 100}>
              <article className={`photo-frame ${s.rotate} h-full`}>
                <SlotMedia slot={s} />

                <h3 className="f-display mt-4 text-xl">{s.title}</h3>

                <p className="mt-3 text-xs text-[#41493f]">
                  <span className="f-mono tracking-widest">器材：</span>
                  {s.gear}
                </p>

                <div className="mt-4 border-t-2 border-dashed border-[#161a16]/30 pt-3">
                  <p className="f-hand text-lg text-[#8a2438]">观察任务单</p>
                  <ol className="mt-2 space-y-1.5 text-sm leading-relaxed">
                    {s.tasks.map((t, j) => (
                      <li key={j} className="flex gap-2">
                        <span className="f-mono shrink-0 text-[#db3356]">{j + 1}.</span>
                        {t}
                      </li>
                    ))}
                  </ol>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={100}>
          <p className="f-hand mt-10 text-center text-xl text-[#41493f]">
            小提示：每个实录都配好了对应的模拟器——看完实拍，回到对应站点亲手调一遍。
          </p>
        </Reveal>
        <Tape style={{ top: 40, right: '4%', transform: 'rotate(6deg)' }} red />
      </div>
    </section>
  );
}
