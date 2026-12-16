export default function Footer() {
  return (
    <footer className="bg-[#161a16] px-6 py-10 text-[#b0c6b3]">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 text-center">
        <svg width="120" height="26" viewBox="0 0 120 26" fill="none" stroke="#db3356" strokeWidth="2" aria-hidden>
          <path d="M2 13 Q9 1 16 13 T30 13 T44 13 T58 13 T72 13 T86 13 T100 13 T114 13" />
        </svg>
        <p className="f-display text-lg text-[#f7f2e4]">声音的形状</p>
        <p className="f-hand text-xl">—— 现在，你能看见声音了吗？</p>
        <p className="f-mono text-xs tracking-widest text-[#b0c6b3]/60">
          初中物理 · 声现象单元课程资源包 · FIELD NOTES OF SOUND
        </p>
      </div>
    </footer>
  );
}
