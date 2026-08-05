import './ArcReactor.css';

/**
 * ArcReactor — a yantra-inspired magic circle with a glowing core.
 *
 * Built as animated SVG rather than mp4: it loops seamlessly on a 4s beat,
 * stays sharp at any size, has true transparency (mp4 has no usable alpha)
 * and costs no network request.
 *
 * Layers, outside → in:
 *   · inscription ring carrying the Sanskrit mantra अखण्ड शून्यता
 *     ("akhaṇḍa śūnyatā" — unbroken emptiness)
 *   · graduated tick ring
 *   · lotus petal ring (aṣṭadala — eight petals)
 *   · interlocking śatkoṇa triangles (yantra)
 *   · reactor coils
 *   · pulsing bindu core
 */
export default function ArcReactor({ size = 250 }: { size?: number }) {
  const COILS = 10;
  const PETALS = 8;
  const MANTRA = ' ॐ अखण्ड शून्यता ॐ ';

  /** points of an equilateral triangle inscribed at radius r, rotated by rot° */
  const tri = (r: number, rot: number) =>
    [0, 120, 240]
      .map(a => {
        const t = ((a + rot - 90) * Math.PI) / 180;
        return `${(100 + Math.cos(t) * r).toFixed(2)},${(100 + Math.sin(t) * r).toFixed(2)}`;
      })
      .join(' ');

  return (
    <div className="arc-reactor" style={{ width: size, height: size }} aria-hidden="true">
      <div className="arc-halo" />
      <svg viewBox="0 0 200 200" className="arc-svg">
        <defs>
          <radialGradient id="arc-core-grad">
            <stop offset="0%" stopColor="#fffaf0" stopOpacity="1" />
            <stop offset="45%" stopColor="#e6c47a" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#b98c3a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="arc-ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d4ab5a" />
            <stop offset="50%" stopColor="#b98c3a" />
            <stop offset="100%" stopColor="#22345c" />
          </linearGradient>
          <filter id="arc-blur">
            <feGaussianBlur stdDeviation="3" />
          </filter>
          {/* path the mantra is set along */}
          <path id="arc-mantra-path" d="M100,100 m-95,0 a95,95 0 1,1 190,0 a95,95 0 1,1 -190,0" />
        </defs>

        {/* ── outer inscription ring ── */}
        <g className="arc-inscription">
          <circle cx="100" cy="100" r="99" className="arc-ring-hair" />
          <circle cx="100" cy="100" r="88" className="arc-ring-hair" />
          <text className="arc-mantra">
            <textPath href="#arc-mantra-path" startOffset="0%">
              {MANTRA.repeat(4)}
            </textPath>
          </text>
        </g>

        {/* ── graduated tick ring ── */}
        <g className="arc-spin-slow">
          <circle cx="100" cy="100" r="84" className="arc-ring-thin" />
          {Array.from({ length: 48 }).map((_, i) => {
            const major = i % 4 === 0;
            const a = (i * 7.5 * Math.PI) / 180;
            const r1 = major ? 74 : 78;
            return (
              <line
                key={i}
                x1={100 + Math.cos(a) * r1}
                y1={100 + Math.sin(a) * r1}
                x2={100 + Math.cos(a) * 82}
                y2={100 + Math.sin(a) * 82}
                className={major ? 'arc-tick-major' : 'arc-tick'}
              />
            );
          })}
        </g>

        {/* ── lotus petals (aṣṭadala) ── */}
        <g className="arc-lotus arc-spin-rev">
          {Array.from({ length: PETALS }).map((_, i) => (
            <path
              key={i}
              d="M100,26 C 111,42 111,54 100,66 C 89,54 89,42 100,26 Z"
              className="arc-petal"
              transform={`rotate(${(i * 360) / PETALS} 100 100)`}
            />
          ))}
        </g>

        {/* ── śatkoṇa: two interlocking triangles ── */}
        <g className="arc-yantra">
          <polygon points={tri(58, 0)} className="arc-tri" />
          <polygon points={tri(58, 180)} className="arc-tri" />
          <circle cx="100" cy="100" r="58" className="arc-ring-hair" />
        </g>

        {/* ── reactor coils ── */}
        <g className="arc-coils">
          {Array.from({ length: COILS }).map((_, i) => (
            <g key={i} transform={`rotate(${(i * 360) / COILS} 100 100)`}>
              <path d="M91,48 L109,48 L105.5,64 L94.5,64 Z" className="arc-coil" />
              <path d="M93.5,51 L106.5,51 L104,61.5 L96,61.5 Z" className="arc-coil-inner" />
            </g>
          ))}
        </g>

        {/* ── inner rings ── */}
        <circle cx="100" cy="100" r="34" className="arc-ring-mid" />
        <circle cx="100" cy="100" r="27" className="arc-ring-inner arc-spin-slow" />

        {/* ── sweeping scanner arc ── */}
        <g className="arc-sweep">
          <path d="M100,69 A31,31 0 0,1 122,110" className="arc-sweep-path" />
        </g>

        {/* ── bindu core ── */}
        <circle cx="100" cy="100" r="26" className="arc-core-glow" filter="url(#arc-blur)" />
        <circle cx="100" cy="100" r="19" className="arc-core" fill="url(#arc-core-grad)" />
        <circle cx="100" cy="100" r="7.5" className="arc-core-hot" />

        {/* ── orbiting pips ── */}
        <g className="arc-spin-fast">
          {[0, 120, 240].map(a => (
            <circle key={a} cx="100" cy="58" r="2.4" className="arc-pip" transform={`rotate(${a} 100 100)`} />
          ))}
        </g>
      </svg>
    </div>
  );
}
