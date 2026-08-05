/**
 * HeroOrnament — hand-built art-nouveau floral scrollwork for the hero margins.
 * Pure SVG so it stays razor sharp at any resolution and costs no network request.
 * Render with side="left" | "right" (the right side is mirrored).
 */

interface HeroOrnamentProps {
  side?: 'left' | 'right';
}

/** A single leaf curling away from the stem. dir = 1 curls left, -1 curls right. */
function Leaf({ y, dir, scale = 1 }: { y: number; dir: number; scale?: number }) {
  const w = 48 * scale;
  const h = 54 * scale;
  return (
    <path
      d={`M100,${y}
          C ${100 - w * 0.55 * dir},${y - h * 0.12}
            ${100 - w * 0.93 * dir},${y - h * 0.48}
            ${100 - w * dir},${y - h}
          C ${100 - w * 0.62 * dir},${y - h * 0.62}
            ${100 - w * 0.27 * dir},${y - h * 0.3}
            100,${y} Z`}
    />
  );
}

/** A small six-petal rosette. */
function Rosette({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      {[0, 60, 120, 180, 240, 300].map(a => (
        <ellipse
          key={a}
          cx={cx}
          cy={cy - r * 0.82}
          rx={r * 0.34}
          ry={r * 0.82}
          transform={`rotate(${a} ${cx} ${cy})`}
        />
      ))}
      <circle cx={cx} cy={cy} r={r * 0.28} className="orn-core" />
    </g>
  );
}

/** A spiral tendril. */
function Tendril({ y, dir }: { y: number; dir: number }) {
  return (
    <path
      d={`M100,${y}
          C ${100 - 34 * dir},${y + 4}
            ${100 - 56 * dir},${y + 22}
            ${100 - 52 * dir},${y + 44}
          C ${100 - 49 * dir},${y + 60}
            ${100 - 30 * dir},${y + 62}
            ${100 - 26 * dir},${y + 48}
          C ${100 - 23 * dir},${y + 37}
            ${100 - 34 * dir},${y + 32}
            ${100 - 39 * dir},${y + 39}`}
      fill="none"
    />
  );
}

export default function HeroOrnament({ side = 'left' }: HeroOrnamentProps) {
  const motifs = [140, 400, 660, 920];

  return (
    <div className={`hero-ornament-panel hero-ornament-${side}`} aria-hidden="true">
      <svg viewBox="0 0 200 1100" fill="none" preserveAspectRatio="xMidYMid meet">
        {/* central stem */}
        <path
          className="orn-stem"
          d="M100,0 C 108,140 92,260 100,380 C 108,500 92,620 100,740 C 108,860 92,980 100,1100"
        />

        <g className="orn-leaves">
          {motifs.map((y, i) => (
            <g key={y}>
              <Leaf y={y - 40} dir={1} scale={i % 2 === 0 ? 1 : 0.82} />
              <Leaf y={y - 10} dir={-1} scale={i % 2 === 0 ? 0.82 : 1} />
              <Leaf y={y + 92} dir={-1} scale={0.7} />
              <Leaf y={y + 122} dir={1} scale={0.6} />
            </g>
          ))}
        </g>

        <g className="orn-tendrils">
          {motifs.map((y, i) => (
            <Tendril key={y} y={y + 150} dir={i % 2 === 0 ? 1 : -1} />
          ))}
        </g>

        <g className="orn-flowers">
          {motifs.map((y, i) => (
            <Rosette key={y} cx={100} cy={y} r={i % 2 === 0 ? 13 : 10} />
          ))}
        </g>

        {/* fine accent dots between motifs */}
        <g className="orn-dots">
          {[270, 530, 790, 1050].map(y => (
            <circle key={y} cx={100} cy={y} r={2.2} />
          ))}
        </g>
      </svg>
    </div>
  );
}
