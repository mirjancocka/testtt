/** Hand-built SVG artwork: the sun over the Elbe at Wedel, where ships pass by. */
export function ElbeSun({ className = "" }: { className?: string }) {
  const rays = Array.from({ length: 24 }, (_, i) => i * 15);
  const containers = [
    [150, 296, "#b8492a"], [176, 296, "#2f5d62"], [202, 296, "#e8a33d"], [228, 296, "#5b6634"], [254, 296, "#b8492a"],
    [163, 282, "#2f5d62"], [189, 282, "#b8492a"], [215, 282, "#5b6634"], [241, 282, "#2f5d62"],
  ] as const;
  return (
    <svg viewBox="0 0 600 560" className={className} role="img" aria-label="Illustration: Sonne über der Elbe mit vorbeifahrendem Schiff">
      <defs>
        <clipPath id="frame">
          <rect width="600" height="560" rx="36" />
        </clipPath>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6dcb2" />
          <stop offset="1" stopColor="#f3c58a" />
        </linearGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f5d62" />
          <stop offset="1" stopColor="#21444a" />
        </linearGradient>
      </defs>
      <g clipPath="url(#frame)">
        <rect width="600" height="560" fill="url(#sky)" />
        <g transform="translate(372 300)">
          <g className="motion-safe:animate-[spin_140s_linear_infinite]" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
            {rays.map((deg) => (
              <rect key={deg} x="-5" y="-205" width="10" height="58" rx="5" fill="#e8a33d" opacity="0.55" transform={`rotate(${deg})`} />
            ))}
          </g>
        </g>
        <circle cx="372" cy="300" r="128" fill="#e8a33d" />
        <circle cx="372" cy="300" r="128" fill="#fff" opacity="0.08" />
        {/* far shore */}
        <path d="M0 322 C80 312 150 318 230 314 S420 306 600 318 V340 H0Z" fill="#5b6634" opacity="0.85" />
        <rect y="336" width="600" height="224" fill="url(#water)" />
        {/* sun reflection */}
        {[358, 378, 398, 420, 444, 470].map((y, i) => (
          <rect key={y} x={372 - (70 - i * 9)} y={y} width={(70 - i * 9) * 2} height="5" rx="2.5" fill="#e8a33d" opacity={0.75 - i * 0.1} />
        ))}
        {/* ship */}
        <g>
          {containers.map(([x, y, c]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="24" height="13" rx="1.5" fill={c} />
          ))}
          <rect x="274" y="270" width="22" height="39" rx="2" fill="#2b2119" />
          <rect x="278" y="276" width="14" height="5" rx="1" fill="#f6dcb2" />
          <rect x="283" y="258" width="5" height="13" fill="#2b2119" />
          <path d="M120 309 H322 L306 334 H138 Z" fill="#2b2119" />
          <rect x="136" y="318" width="176" height="3" fill="#b8492a" />
        </g>
        {/* waves */}
        {[384, 418, 452, 492, 530].map((y, i) => (
          <path key={y} d={`M${-20 + i * 30} ${y} q 30 -9 60 0 t 60 0 t 60 0`} stroke="#fbf6ee" strokeOpacity="0.28" strokeWidth="3" fill="none" strokeLinecap="round" />
        ))}
        {[402, 440, 486].map((y, i) => (
          <path key={y} d={`M${400 + i * 20} ${y} q 26 -8 52 0 t 52 0`} stroke="#fbf6ee" strokeOpacity="0.22" strokeWidth="3" fill="none" strokeLinecap="round" />
        ))}
        {/* olive branch in the foreground */}
        <g transform="translate(560 575) rotate(-38)">
          <path d="M0 0 C -6 -70 4 -150 30 -230" stroke="#434c25" strokeWidth="5" fill="none" strokeLinecap="round" />
          {[
            [-2, -40, -58], [-2, -62, 52], [0, -95, -55], [4, -120, 50], [10, -150, -52], [16, -175, 48], [24, -205, -45], [30, -230, 10],
          ].map(([x, y, r], i) => (
            <path key={i} d="M0 0 C 9 -14 9 -34 0 -50 C -9 -34 -9 -14 0 0 Z" fill={i % 2 ? "#5b6634" : "#76843f"} transform={`translate(${x} ${y}) rotate(${r})`} />
          ))}
          <ellipse cx="14" cy="-108" rx="9" ry="11" fill="#2b2119" transform="rotate(-20 14 -108)" />
          <ellipse cx="-14" cy="-160" rx="8" ry="10" fill="#2b2119" opacity="0.9" transform="rotate(15 -14 -160)" />
        </g>
      </g>
    </svg>
  );
}

/** Decorative divider: a row of small suns. */
export function SunRow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 12" className={className} aria-hidden="true">
      {[10, 35, 60, 85, 110].map((x, i) => (
        <circle key={x} cx={x} cy="6" r={i === 2 ? 5 : 3} fill="currentColor" opacity={i === 2 ? 1 : 0.5} />
      ))}
    </svg>
  );
}
