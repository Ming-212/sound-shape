import { SectionHead, Reveal, Stamp } from '../components/decor';

const RESOURCES = [
  {
    name: '单元教学设计（完整版）',
    file: '/downloads/《声音的形状》单元教学设计.docx',
    desc: '6 课时完整方案：课标分析、学情分析、分课时教学流程、评价量规、作业与安全提示。',
    tag: 'DOCX',
  },
];

const CHECKLIST = [
  { phase: '课前', items: ['教室网络可访问本站（或提前部署离线包）', '大屏演示建议 Chrome / Edge 浏览器', '麦克风互动需提前授权测试', '实验器材按第六课清单准备'] },
  { phase: '课中', items: ['第一站：每生轮流发声观察波形', '第二站：分组调节频率复现花纹', '第四站：闭眼听辨后再看频谱验证', '闯关环节建议两人一组互查'] },
  { phase: '课后', items: ['完成《声音的形状》实验手账 6 页', '分层作业：基础 / 提升 / 实践三选一', '小组展板或微视频准备博览会', '教师收集闯关证书截图存档'] },
];

export default function Teacher() {
  return (
    <section id="teacher" className="relative px-4 md:px-10 pt-28 pb-16 md:pt-32 md:pb-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHead no="STAFF ONLY" title="教师资源站" note="备课、上课、评价，一页备齐" />
        </Reveal>

        <div className="grid gap-8 lg:grid-cols-[1fr_1.3fr]">
          {/* 资源下载 */}
          <Reveal>
            <div className="page-card-flat p-5 md:p-7">
              <p className="f-mono text-xs tracking-widest text-[#41493f]">DOWNLOADS</p>
              <h3 className="f-display mt-1 text-2xl">配套文档</h3>
              <ul className="mt-4 space-y-4">
                {RESOURCES.map((r) => (
                  <li key={r.file} className="border-2 border-[#161a16] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-medium">{r.name}</p>
                      <Stamp style={{ transform: 'rotate(3deg)' }}>{r.tag}</Stamp>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#41493f]">{r.desc}</p>
                    <a
                      href={r.file}
                      download
                      className="stamp-btn mt-3 inline-block text-sm"
                    >
                      ↓ 下载文档
                    </a>
                  </li>
                ))}
              </ul>
              <p className="f-hand mt-4 text-lg text-[#8a2438]">
                学生任务单与手账模板会随后续实录视频一起补充进资源包。
              </p>
            </div>
          </Reveal>

          {/* 上课清单 */}
          <Reveal delay={120}>
            <div className="page-card-flat p-5 md:p-7">
              <p className="f-mono text-xs tracking-widest text-[#41493f]">RUN OF SHOW</p>
              <h3 className="f-display mt-1 text-2xl">上课三阶段清单</h3>
              <div className="mt-4 space-y-5">
                {CHECKLIST.map((c) => (
                  <div key={c.phase}>
                    <p className="f-hand text-xl text-[#8a2438]">{c.phase}</p>
                    <ul className="mt-2 space-y-2">
                      {c.items.map((it) => (
                        <li key={it} className="flex items-start gap-2.5 text-sm leading-relaxed">
                          <span className="mt-0.5 inline-block h-4 w-4 shrink-0 border-2 border-[#161a16]" aria-hidden />
                          {it}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
