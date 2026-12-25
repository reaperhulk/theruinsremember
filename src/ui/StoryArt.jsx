// The pictures at the head of the story's three big moments, 560×230.
const stars = Array.from({ length: 60 }, (_, i) => [(i * 211.3) % 560, (i * 67.9 + (i % 5) * 17) % 150, 0.5 + (i * 13 % 10) / 11, (i * 0.37) % 4]);

function Stars({ count = 60 }) {
  return <g>{stars.slice(0, count).map(([x, y, r, delay], i) => <circle key={i} cx={x} cy={y} r={r} className="art-star" style={{ animationDelay: `-${delay}s` }} />)}</g>;
}

// Someone standing, 60 tall, feet at the origin, facing right.
const FIGURE = 'M-9 0Q-11-22-8-34Q-7-43 0-45Q8-43 9-34L15-22L12-20L7-27Q8-12 10 0L3 0L1-17L-2 0zM0-47a7 7 0 1 1 .1 0z';

function Column({ x, y, h, lean = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${lean})`}>
      <path d={`M-9 0V${-h}l5-5 5 6 8-4V0z`} fill="#2a2433" /><path d={`M-9 0V${-h}l5-5V0z`} fill="#5b4a50" /><path d="M-13 0h26v5h-26z" fill="#3a303c" />
    </g>
  );
}

function CycleArt() {
  return (
    <>
      <defs>
        <linearGradient id="art-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b0f26" /><stop offset=".55" stopColor="#4a2f52" /><stop offset=".8" stopColor="#c56f4a" /></linearGradient>
        <radialGradient id="art-sun"><stop offset="0" stopColor="#fff4cf" /><stop offset=".3" stopColor="#ffcf7a" /><stop offset="1" stopColor="#ff9a4d" stopOpacity="0" /></radialGradient>
      </defs>
      <path d="M0 0h560v230H0z" fill="url(#art-dusk)" /><Stars />
      <circle cx="280" cy="160" r="120" fill="url(#art-sun)" />
      {/* The same world, over and over, each one fainter. */}
      <g fill="none" stroke="#ffe2a8" className="art-turn">
        <circle cx="280" cy="112" r="84" strokeWidth="5" strokeDasharray="430 98" strokeLinecap="round" /><circle cx="280" cy="112" r="68" strokeWidth="1.500" strokeDasharray="3 9" /><circle cx="280" cy="112" r="98" strokeWidth="1" strokeDasharray="1 7" />
      </g>
      <path d="M0 172q80-20 150-4 60 14 130 2 90-16 160 2 60 14 120-4v62H0z" fill="#3a2436" />
      <g opacity=".85"><path d="M60 178h22v-40h-6v-14h-9v14h-7zM92 178h30v-26l-15-10-15 10zM420 180h16v-58h16v58h14v-34h16v34z" fill="#241a2c" /><path d="M428 130h4v6h-4zM428 142h4v6h-4zM440 136h4v6h-4zM68 146h5v6h-5zM103 160h8v8h-8z" fill="#ffcf7a" /></g>
      <Column x={196} y={188} h={54} lean={-5} /><Column x={372} y={188} h={34} lean={6} />
      <path d="M0 190q140-16 280-6 150 10 280-4v50H0z" fill="#17111f" />
      <ellipse cx="280" cy="193" rx="74" ry="9" fill="#2d2230" /><ellipse cx="280" cy="191" rx="60" ry="6" fill="none" stroke="#ffcf7a" strokeOpacity=".6" />
      <path d={FIGURE} transform="translate(280 193) scale(.62)" fill="#120c18" />
    </>
  );
}

function EndingArt() {
  return (
    <>
      <defs>
        <linearGradient id="art-void" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#141a3c" /><stop offset=".5" stopColor="#6d4a5c" /><stop offset="1" stopColor="#141a3c" /></linearGradient>
        <linearGradient id="art-door" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6da" stopOpacity="0" /><stop offset=".5" stopColor="#fff2c4" /><stop offset="1" stopColor="#ffd98a" /></linearGradient>
        <radialGradient id="art-meet"><stop offset="0" stopColor="#fff2c4" stopOpacity=".9" /><stop offset="1" stopColor="#ffc56e" stopOpacity="0" /></radialGradient>
      </defs>
      <path d="M0 0h560v230H0z" fill="url(#art-void)" /><Stars />
      <ellipse cx="280" cy="140" rx="190" ry="120" fill="url(#art-meet)" className="art-breathe" />
      {/* One place, and its reflection. */}
      {[1, -1].map(side => (
        <g key={side} transform={side === 1 ? undefined : 'translate(560 0) scale(-1 1)'}>
          <path d="M0 186q90-20 170-6 60 8 110 6v44H0z" fill={side === 1 ? '#171226' : '#1c1730'} />
          <Column x={66} y={184} h={92} /><Column x={118} y={182} h={48} lean={-3} /><Column x={24} y={188} h={60} lean={3} />
          <path d={FIGURE} transform="translate(232 188) scale(1.28)" fill={side === 1 ? '#0f0b17' : '#463a56'} />
          <path d="M245 150l22-10" stroke={side === 1 ? '#0f0b17' : '#463a56'} strokeWidth="6" strokeLinecap="round" />
        </g>
      ))}
      <path d="M277 0h6v190h-6z" fill="url(#art-door)" />
      <circle cx="280" cy="139" r="9" fill="#fffdf0" className="art-breathe" />
      <ellipse cx="280" cy="191" rx="110" ry="9" fill="none" stroke="#ffe2a8" strokeOpacity=".5" />
    </>
  );
}

function EpilogueArt() {
  return (
    <>
      <defs>
        <linearGradient id="art-dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2550" /><stop offset=".6" stopColor="#96678a" /><stop offset=".85" stopColor="#ffbe86" /></linearGradient>
        <radialGradient id="art-fire"><stop offset="0" stopColor="#ffe8a8" /><stop offset=".3" stopColor="#ff9f4a" stopOpacity=".7" /><stop offset="1" stopColor="#ff7a2e" stopOpacity="0" /></radialGradient>
      </defs>
      <path d="M0 0h560v230H0z" fill="url(#art-dawn)" /><Stars count={34} />
      {/* The next ship, already falling. */}
      <g className="art-fall"><path d="M-70-34 0 0-66-24z" fill="#ffe2b8" opacity=".75" /><path d="M-6-3l12 6-3 3-11-5z" fill="#fff" /></g>
      <path d="M0 160l60-34 50 22 70-42 66 44 60-26 80 38 70-30 104 34v64H0z" fill="#5b4468" />
      <path d="M0 184q140-22 280-8 150 12 280-6v60H0z" fill="#2a2036" />
      <g transform="translate(316 196)"><path d="M-60 6V-66q4-24 34-28 40-4 54 14 10 12 8 34V6z" fill="#8c7a78" /><path d="M-60 6V-66q4-24 34-28l-8 14q-10 6-10 20V6z" fill="#b8a498" /><path d="M-40-58h56M-40-46h48M-40-34h58M-40-22h30" stroke="#4a3b48" strokeWidth="3" strokeLinecap="round" strokeDasharray="9 4 14 4 6 5" /></g>
      <circle cx="196" cy="196" r="52" fill="url(#art-fire)" className="art-breathe" />
      <path d="M190 198q-8-10 2-20 2 6 6 8 0-8 6-14 0 10 6 16 2 6-3 10z" fill="#ffd27a" /><path d="M182 200l28-5M184 195l26 6" stroke="#1a1220" strokeWidth="4" strokeLinecap="round" />
      <path d={FIGURE} transform="translate(156 202) scale(.8)" fill="#160f1e" /><path d={FIGURE} transform="translate(240 200) scale(-.5 .5)" fill="#160f1e" />
      <path d="M0 204q200-10 560 0v26H0z" fill="#160f1e" />
    </>
  );
}

const ART = { firstCycle: CycleArt, ending: EndingArt, epilogue: EpilogueArt };

export function StoryArt({ id }) {
  const Art = ART[id];
  return <svg className="story-art" viewBox="0 0 560 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Art /></svg>;
}
