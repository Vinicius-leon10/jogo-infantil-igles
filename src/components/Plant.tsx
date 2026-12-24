import { useId } from "react";

export type TreeKind = "apple" | "cherry" | "orange" | "ipe" | "jacaranda";

type Props = {
  /** Growth stage, 1 = tiny sprout … `stages` = full tree. */
  stage: number;
  stages: number;
  kind: TreeKind;
  size?: number;
  /** Not grown yet: the plant sleeps in soft moonlight colours, showing what will come. */
  dim?: boolean;
  /** Gives the crown a little face (awake, or asleep when `dim`). Only for grown trees. */
  face?: boolean;
  className?: string;
};

type Palette = {
  leaf: string;
  leafDark: string;
  /** Crown: shade, body, light, and the thin darker edge. */
  canopy: readonly [string, string, string];
  edge: string;
  trunk: string;
  trunkDark: string;
};

const GREEN = { leaf: "#8be04e", leafDark: "#3da43a" };

const PALETTES: Record<TreeKind | "asleep", Palette> = {
  apple: { ...GREEN, canopy: ["#2f9e46", "#52c456", "#a4ec7c"], edge: "#23843a", trunk: "#a9713f", trunkDark: "#7c4c27" },
  orange: { ...GREEN, canopy: ["#2b9660", "#46bd6b", "#9be88a"], edge: "#1f7d4e", trunk: "#a9713f", trunkDark: "#7c4c27" },
  cherry: { ...GREEN, canopy: ["#ee7bab", "#ffa6ca", "#ffdcea"], edge: "#d85f93", trunk: "#96604c", trunkDark: "#6b3f30" },
  // Ipê-amarelo: the whole canopy turns golden yellow when it blooms.
  ipe: { ...GREEN, canopy: ["#f2b100", "#ffd02e", "#fff3a3"], edge: "#d29200", trunk: "#94683f", trunkDark: "#694526" },
  // Jacarandá: a cloud of purple blossom.
  jacaranda: { ...GREEN, canopy: ["#8a5fd8", "#b08df5", "#e2d2ff"], edge: "#7547c4", trunk: "#8d6650", trunkDark: "#624435" },
  asleep: {
    leaf: "#cfe9e2",
    leafDark: "#8dbdb4",
    canopy: ["#98c9c0", "#bbe2d8", "#e4f7f1"],
    edge: "#7fb3aa",
    trunk: "#b4c4bf",
    trunkDark: "#8fa8a2",
  },
};

/** Blossom colours for the flowering trees: petals and centre. */
const FLOWERS = {
  cherry: { petal: "#ffffff", centre: "#f0588f" },
  ipe: { petal: "#fff8cf", centre: "#f08a00" },
  jacaranda: { petal: "#f6efff", centre: "#ffc93c" },
} as const;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Canopy made of overlapping round blobs: [dx, dy, r] in units of the canopy radius.
const BLOBS: [number, number, number][] = [
  [0, 0.05, 1],
  [-0.78, 0.22, 0.62],
  [0.78, 0.22, 0.62],
  [-0.44, -0.46, 0.64],
  [0.46, -0.44, 0.64],
  [0, -0.68, 0.56],
  [-0.38, 0.52, 0.56],
  [0.38, 0.52, 0.56],
];
const FRUITS: [number, number][] = [
  [-0.72, 0.3], [0.74, 0.18], [-0.42, -0.5], [0.36, -0.66], [-0.32, 0.66], [0.42, 0.68], [0.04, -0.3], [-0.98, 0.02], [0.98, 0.5],
];
// Little "leaf" strokes that give the crown texture.
const TUFTS: [number, number][] = [[-0.5, -0.1], [0.1, -0.7], [0.62, -0.2], [-0.2, 0.36], [0.5, 0.42], [-0.86, 0.42]];

/** A plant that grows from a sprout into the level's tree, one stage per phase. */
export function Plant({ stage, stages, kind, size = 96, dim, face, className }: Props) {
  const id = useId();
  const t = stages <= 1 ? 1 : Math.min(1, Math.max(0, (stage - 1) / (stages - 1)));
  const p = PALETTES[dim ? "asleep" : kind];
  const ground = 112;
  const isTree = t >= 0.34;
  const final = t >= 1;

  let plant: React.ReactNode;
  if (!isTree) {
    // Sprout: a stem with pairs of leaves that multiply and grow.
    const k = t / 0.34;
    const stemH = lerp(24, 50, k);
    const pairs = 1 + Math.floor(k * 2.99);
    const leaves = [];
    for (let i = pairs - 1; i >= 0; i--) {
      const y = ground - stemH + (i * stemH) / (pairs + 0.5);
      const s = lerp(15, 21, k) * (1 - i * 0.12);
      const leaf = `M0 0 C${s * 0.3} ${-s} ${s * 1.5} ${-s * 1.05} ${s * 2} ${-s * 0.25} C${s * 1.5} ${s * 0.5} ${s * 0.5} ${s * 0.45} 0 0Z`;
      for (const dir of [-1, 1]) {
        leaves.push(
          <g key={`${i}${dir}`} transform={`translate(60 ${y}) scale(${dir} 1) rotate(${-22 + i * 10})`}>
            <path d={leaf} fill={`url(#${id}leaf)`} stroke={p.leafDark} strokeWidth="2" strokeLinejoin="round" />
            <path d={`M3 -1 Q${s} ${-s * 0.45} ${s * 1.6} ${-s * 0.32}`} stroke={p.leafDark} strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.6" />
          </g>,
        );
      }
    }
    plant = (
      <>
        <path
          d={`M60 ${ground} Q${57 + k * 2} ${ground - stemH / 2} 60 ${ground - stemH}`}
          stroke={p.leafDark}
          strokeWidth={lerp(4.5, 6.5, k)}
          fill="none"
          strokeLinecap="round"
        />
        {leaves}
      </>
    );
  } else {
    // Tree: the trunk thickens and the crown fills out until the last phase brings fruit/blossom.
    const u = (t - 0.34) / 0.66;
    const trunkH = lerp(26, 44, u);
    const w = lerp(8, 17, u);
    const R = lerp(19, 38, u);
    const cy = ground - trunkH - R * 0.62;
    const top = ground - trunkH;
    const layer = (fill: string, dy = 0, grow = 0) =>
      BLOBS.map(([dx, by, r], i) => <circle key={i} cx={60 + dx * R} cy={cy + by * R + dy} r={r * R + grow} fill={fill} />);
    plant = (
      <>
        <path
          d={`M${60 - w * 0.95} ${ground + 1} Q${60 - w * 0.45} ${ground - trunkH * 0.35} ${60 - w * 0.42} ${top - 4}
              L${60 + w * 0.42} ${top - 4} Q${60 + w * 0.45} ${ground - trunkH * 0.35} ${60 + w * 0.95} ${ground + 1}Z`}
          fill={p.trunk}
          stroke={p.trunkDark}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d={`M${60 + w * 0.12} ${ground - 4} Q${60 + w * 0.05} ${ground - trunkH / 2} ${60 + w * 0.16} ${top + 6}`} stroke={p.trunkDark} strokeWidth={w * 0.16} fill="none" strokeLinecap="round" opacity="0.55" />
        {layer(p.edge, 0, 2)}
        {layer(p.canopy[0])}
        <g clipPath={`url(#${id}crown)`}>
          {layer(p.canopy[1], -R * 0.16)}
          {BLOBS.slice(0, 6).map(([dx, by, r], i) => (
            <circle key={i} cx={60 + dx * R - R * 0.14} cy={cy + by * R - R * 0.3} r={r * R * 0.62} fill={p.canopy[2]} opacity="0.5" />
          ))}
        </g>
        {TUFTS.map(([tx, ty], i) => (
          <path
            key={i}
            d={`M${60 + tx * R - R * 0.12} ${cy + ty * R} q${R * 0.06} ${R * 0.1} ${R * 0.12} 0 q${R * 0.06} ${R * 0.1} ${R * 0.12} 0`}
            stroke={p.edge}
            strokeWidth={Math.max(1.2, R * 0.045)}
            fill="none"
            strokeLinecap="round"
            opacity="0.45"
          />
        ))}
        {final &&
          FRUITS.map(([fx, fy], i) => {
            const x = 60 + fx * R;
            const y = cy + fy * R;
            if (kind === "apple" || kind === "orange") {
              const red = kind === "apple";
              const r = R * 0.155;
              return (
                <g key={i}>
                  <path d={`M${x} ${y - r * 0.8} q${r * 0.1} ${-r * 0.7} ${r * 0.7} ${-r * 0.8}`} stroke={p.trunkDark} strokeWidth="1.6" fill="none" strokeLinecap="round" />
                  <circle cx={x} cy={y} r={r} fill={dim ? p.canopy[2] : red ? "#ff4b4b" : "#ff9326"} stroke={dim ? p.edge : red ? "#c92a35" : "#d96a00"} strokeWidth="1.4" />
                  <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.26} fill="#fff" opacity="0.8" />
                </g>
              );
            }
            const flower = FLOWERS[kind];
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${i * 25})`}>
                {[0, 72, 144, 216, 288].map((a) => (
                  <circle key={a} cx={Math.cos((a * Math.PI) / 180) * R * 0.1} cy={Math.sin((a * Math.PI) / 180) * R * 0.1} r={R * 0.088} fill={dim ? "#f6fdfb" : flower.petal} />
                ))}
                <circle r={R * 0.06} fill={dim ? p.edge : flower.centre} />
              </g>
            );
          })}
        {face && (
          <g transform={`translate(60 ${cy + R * 0.16}) scale(${R / 38})`}>
            <ellipse cx="-19" cy="7" rx="5" ry="3.4" fill="#ff8f8f" opacity={dim ? 0.35 : 0.8} />
            <ellipse cx="19" cy="7" rx="5" ry="3.4" fill="#ff8f8f" opacity={dim ? 0.35 : 0.8} />
            {dim ? (
              <path d="M-16 0 q4 4.5 8 0 M8 0 q4 4.5 8 0 M-3 9 q3 2.5 6 0" stroke="#54857c" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            ) : (
              <>
                {[-12, 12].map((x) => (
                  <g key={x}>
                    <ellipse cx={x} cy="-1" rx="6.4" ry="7.2" fill="#fff" />
                    <ellipse cx={x} cy="0" rx="5" ry="5.8" fill="#3a1f14" />
                    <circle cx={x - 1.6} cy="-2.4" r="2" fill="#fff" />
                  </g>
                ))}
                <path d="M-7 8 Q0 10.5 7 8 Q6 17 0 17 Q-6 17 -7 8Z" fill="#3a1f14" />
                <path d="M-4 14 Q0 11 4 14 Q2.5 16.6 0 16.6 Q-2.5 16.6 -4 14Z" fill="#ff7a7a" />
              </>
            )}
          </g>
        )}
        <defs>
          <clipPath id={`${id}crown`}>
            {BLOBS.map(([dx, by, r], i) => (
              <circle key={i} cx={60 + dx * R} cy={cy + by * R} r={r * R} />
            ))}
          </clipPath>
        </defs>
      </>
    );
  }

  return (
    <svg
      viewBox="0 -16 120 140"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={`Planta, estágio ${stage} de ${stages}`}
      data-stage={stage}
    >
      <defs>
        <linearGradient id={`${id}leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={dim ? "#eefaf6" : "#c3f573"} />
          <stop offset="100%" stopColor={dim ? p.leaf : "#58c23a"} />
        </linearGradient>
      </defs>
      {/* the garden bed */}
      <ellipse cx="60" cy={ground + 4} rx="42" ry="9.5" fill={dim ? "#86aaa0" : "#8a5a34"} />
      <ellipse cx="60" cy={ground + 1} rx="42" ry="9" fill={dim ? "#b3cfc7" : "#b67c4a"} />
      <ellipse cx="60" cy={ground} rx="33" ry="6" fill={dim ? "#9dbfb6" : "#9a6438"} />
      {plant}
      {[-37, -29, 27, 36].map((x, i) => (
        <path
          key={x}
          d={`M${60 + x - 4} ${ground + 7 - (i % 2)} q1 -8 -2 -10 q5 2 5 7 q1 -8 5 -11 q-1 6 0 9 q2 -5 6 -5 q-4 4 -4 9Z`}
          fill={dim ? "#8dbdb4" : i % 2 ? "#6cc943" : "#4fb236"}
        />
      ))}
    </svg>
  );
}
