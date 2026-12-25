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

// Someone sitting, 40 tall, facing right.
const SEATED = 'M-10 0Q-13-15-8-25Q-5-31 1-30Q7-28 7-20L18-14Q21-12 20 0L14 0L13-8L4-6L4 0zM1-32a7 7 0 1 1 .1 0z';

function WholeArt() {
  return (
    <>
      <defs>
        <linearGradient id="art-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1030" /><stop offset=".7" stopColor="#31305e" /><stop offset="1" stopColor="#6a4d70" /></linearGradient>
        <radialGradient id="art-lamp"><stop offset="0" stopColor="#fff0c0" /><stop offset=".25" stopColor="#ffc46e" stopOpacity=".6" /><stop offset="1" stopColor="#ff9a4a" stopOpacity="0" /></radialGradient>
      </defs>
      <path d="M0 0h560v230H0z" fill="url(#art-night)" /><Stars />
      <path d="M0 150l70-26 60 18 80-34 70 36 80-24 70 26 60-18 70 20v90H0z" fill="#262650" />
      {/* Down the slope: a new camp, and everyone in it. */}
      <path d="M300 176q130-20 260-2v60H300z" fill="#1c1a38" />
      <circle cx="452" cy="172" r="34" fill="url(#art-lamp)" className="art-breathe" />
      <path d="M404 174l12-18 12 18zM486 172l10-15 10 15z" fill="#d99a5a" />
      {[436, 445, 461, 470].map((x, i) => <path key={x} d={FIGURE} transform={`translate(${x} ${175 + i % 2 * 3}) scale(${i < 2 ? 0.26 : -0.26} .26)`} fill="#0d0b1c" />)}
      <Column x={70} y={190} h={88} /><Column x={286} y={186} h={50} lean={5} />
      <path d="M0 192q120-18 250-6 100 10 190 44H0z" fill="#100d20" />
      <circle cx="176" cy="150" r="78" fill="url(#art-lamp)" />
      <path d="M176 150v38" stroke="#0b0916" strokeWidth="3" /><path d="M169 138h14l-2 14h-10z" fill="#fff3cd" /><path d="M168 138l8-7 8 7z" fill="#0b0916" />
      <path d={SEATED} transform="translate(130 189) scale(1.05)" fill="#0b0916" /><path d={SEATED} transform="translate(216 189) scale(-1.05 1.05)" fill="#0b0916" />
    </>
  );
}

// The camp as it was kept for you: the fire lit, a chair left out, and steps
// leading up to it across the swept ground.
function AwayArt() {
  return (
    <>
      <defs>
        <linearGradient id="art-late" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c1230" /><stop offset=".6" stopColor="#3b3560" /><stop offset=".9" stopColor="#a8686a" /></linearGradient>
        <radialGradient id="art-embers"><stop offset="0" stopColor="#ffeab0" /><stop offset=".28" stopColor="#ffa54e" stopOpacity=".65" /><stop offset="1" stopColor="#ff7a2e" stopOpacity="0" /></radialGradient>
      </defs>
      <path d="M0 0h560v230H0z" fill="url(#art-late)" /><Stars count={44} />
      <path d="M0 158l70-30 60 22 90-40 80 38 70-22 90 30 100-28v104H0z" fill="#3a3158" />
      <path d="M0 178q150-18 290-8 150 10 270-6v66H0z" fill="#221c36" />
      {/* The crew, still at it with a lamp. */}
      <circle cx="96" cy="152" r="38" fill="url(#art-embers)" className="art-breathe" />
      {[[74, 0.42], [122, -0.42], [140, -0.36]].map(([x, k]) => <path key={x} d={FIGURE} transform={`translate(${x} 180) scale(${k} ${Math.abs(k)})`} fill="#100c1c" />)}
      <path d="M96 154v26" stroke="#100c1c" strokeWidth="2" /><path d="M92 146h8v9h-8z" fill="#fff0c0" />
      <Column x={36} y={188} h={78} lean={-3} /><Column x={196} y={184} h={40} lean={4} /><Column x={500} y={190} h={96} /><Column x={458} y={186} h={52} lean={-4} />
      <path d="M0 190q200-14 560-2v42H0z" fill="#15101f" />
      <ellipse cx="318" cy="206" rx="128" ry="15" fill="#2a2030" /><ellipse cx="318" cy="205" rx="112" ry="11" fill="none" stroke="#ffcf7a" strokeOpacity=".35" />
      <circle cx="290" cy="190" r="74" fill="url(#art-embers)" className="art-breathe" />
      <path d="M284 200q-12-14 3-30 2 9 8 11 0-11 8-20 0 14 8 23 3 9-5 16z" fill="#ffd27a" /><path d="M289 200q-5-8 3-16 1 6 5 8 3 5-1 8z" fill="#fff6d8" />
      <path d="M272 203l40-7M274 196l38 8" stroke="#0f0a16" strokeWidth="6" strokeLinecap="round" />
      {/* The empty chair, with a blanket over its back. */}
      <path d="M382 156v48M352 184v20M377 184v22M350 184h33" fill="none" stroke="#0f0a16" strokeWidth="5" strokeLinecap="round" /><path d="M376 157q6-5 12 0l3 30q-8 4-17 0z" fill="#a4554a" /><path d="M376 166l13 0M375 176l15 0" stroke="#e0a070" strokeWidth="2.500" />
      <g fill="#ffcf7a" opacity=".5">{[0, 1, 2, 3, 4].map(i => <ellipse key={i} cx={530 - i * 27} cy={218 - i * 2 - (i % 2) * 5} rx="5.500" ry="2" />)}</g>
    </>
  );
}

// Two ways on from a signpost with nothing written on it yet.
function RoadsArt() {
  return (
    <>
      <defs>
        <linearGradient id="art-eve" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#c06a4c" /><stop offset=".45" stopColor="#5b3d62" /><stop offset="1" stopColor="#1d2a5c" /></linearGradient>
        <linearGradient id="art-dim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#080b1e" stopOpacity=".85" /><stop offset="1" stopColor="#080b1e" stopOpacity="0" /></linearGradient>
        <radialGradient id="art-near"><stop offset="0" stopColor="#ffe6ac" /><stop offset="1" stopColor="#ff9a4a" stopOpacity="0" /></radialGradient>
        <radialGradient id="art-far"><stop offset="0" stopColor="#d6e6ff" /><stop offset="1" stopColor="#6a8cff" stopOpacity="0" /></radialGradient>
      </defs>
      <path d="M0 0h560v230H0z" fill="url(#art-eve)" /><path d="M0 0h560v150H0z" fill="url(#art-dim)" /><Stars count={48} />
      <circle cx="86" cy="142" r="80" fill="url(#art-near)" opacity=".7" className="art-breathe" /><circle cx="470" cy="66" r="46" fill="url(#art-far)" className="art-breathe" /><path d="M470 50l3 13 13 3-13 3-3 13-3-13-13-3 13-3z" fill="#fff" />
      <path d="M300 160l50-40 34 20 60-62 46 44 30-18 40 34v70H300z" fill="#2c2f5e" /><path d="M0 154q90-24 190-4 100 18 370-4v84H0z" fill="#2b2140" />
      {/* One way goes down to the lights, the other up to the star. */}
      <path d="M52 150v-14l10-8 10 8v14zM80 150v-20l12-9 12 9v20zM112 150v-12l9-7 9 7v12z" fill="#1a1328" /><path d="M59 139h6v7h-6zM88 133h7v8h-7zM118 140h5v6h-5z" fill="#ffd27a" />
      <path d="M0 176q150-18 300-8 150 8 260-6v68H0z" fill="#181226" />
      <path d="M246 230q14-34-38-44-50-10-100-32l-10 2q46 26 84 36 34 10 8 38zM300 230q-4-34 62-54 52-16 80-48l6 3q-20 34-66 54-40 18-28 45z" fill="#c99a6a" opacity=".55" />
      <path d="M276 210v-86" stroke="#0e0a17" strokeWidth="7" strokeLinecap="round" /><path d="M280 130h-46l-10 9 10 9h46zM272 153h48l10 9-10 9h-48z" fill="#5d4438" stroke="#0e0a17" strokeWidth="3" strokeLinejoin="round" />
      <path d={FIGURE} transform="translate(316 216) scale(-.95 .95)" fill="#0b0814" />
    </>
  );
}

const ART = { away: AwayArt, roads: RoadsArt,  whole: WholeArt, firstCycle: CycleArt, ending: EndingArt, epilogue: EpilogueArt };

export function StoryArt({ id }) {
  const Art = ART[id];
  return <svg className="story-art" viewBox="0 0 560 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Art /></svg>;
}
