/**
 * Drawings used to build the worlds. Each one stands on (0, 0) and grows upwards, so it can be
 * placed anywhere with <At x y s>. Flat colours with a slightly darker edge, like the word figures.
 */
export function At({ x, y, s = 1, flip, children }: { x: number; y: number; s?: number; flip?: boolean; children: React.ReactNode }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>{children}</g>;
}

export function Bush({ fill = "#5dbb3f", edge = "#43992b", berries }: { fill?: string; edge?: string; berries?: string }) {
  return (
    <g>
      <path d="M-30 0 C-40 -2 -40 -18 -27 -19 C-26 -33 -6 -36 0 -26 C10 -36 28 -30 26 -18 C40 -17 40 -2 30 0Z" fill={fill} stroke={edge} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M-20 -15 q5 -9 13 -7 M7 -20 q7 -5 12 2" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.4" />
      {berries && [[-16, -8], [-3, -15], [10, -7], [21, -12]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill={berries} />)}
    </g>
  );
}

export function Flower({ petal = "#ff7aa8", centre = "#ffd23c" }: { petal?: string; centre?: string }) {
  return (
    <g>
      <path d="M0 0 Q1 -8 0 -16 M0 -4 q6 -5 9 -3 q-2 5 -9 3" stroke="#3da43a" strokeWidth="2.4" fill="#5cc244" strokeLinecap="round" />
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={Math.sin((a * Math.PI) / 180) * 5} cy={-20 - Math.cos((a * Math.PI) / 180) * 5} r="4.4" fill={petal} />
      ))}
      <circle cy="-20" r="3.4" fill={centre} />
    </g>
  );
}

export function Tulip({ fill = "#ff5a6e" }: { fill?: string }) {
  return (
    <g>
      <path d="M0 0 V-18 M0 -2 q-8 -3 -8 -12 q7 3 8 10 M0 -2 q8 -3 8 -12 q-7 3 -8 10" stroke="#3da43a" strokeWidth="2.4" fill="#5cc244" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-7 -31 L-3.5 -27 L0 -33 L3.5 -27 L7 -31 V-23 Q7 -16 0 -16 Q-7 -16 -7 -23Z" fill={fill} strokeLinejoin="round" stroke={fill} strokeWidth="1.5" />
      <path d="M-3.6 -25 v4" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
    </g>
  );
}

export function Sunflower() {
  return (
    <g>
      <path d="M0 0 V-34 M0 -10 q-13 -2 -15 -12 q12 0 15 9 M0 -16 q12 -1 14 -11 q-12 0 -14 8" stroke="#3da43a" strokeWidth="3" fill="#5cc244" strokeLinecap="round" />
      {Array.from({ length: 10 }, (_, i) => (
        <ellipse key={i} cx="0" cy="-54" rx="4.6" ry="8" fill="#ffc928" stroke="#eaa400" strokeWidth="1" transform={`rotate(${i * 36} 0 -44)`} />
      ))}
      <circle cy="-44" r="8.5" fill="#8a5a34" />
      <circle cy="-44" r="5" fill="#a9713f" />
    </g>
  );
}

export function Mushroom() {
  return (
    <g>
      <path d="M-6 0 Q-7 -10 -5 -14 H5 Q7 -10 6 0Z" fill="#fff3de" stroke="#d9c3a0" strokeWidth="1.8" />
      <path d="M-17 -12 C-17 -30 17 -30 17 -12 Q0 -7 -17 -12Z" fill="#ff5a5f" stroke="#cf3f4b" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="-7" cy="-18" r="3" fill="#fff" />
      <circle cx="4" cy="-21" r="3.4" fill="#fff" />
      <circle cx="10" cy="-15" r="2.2" fill="#fff" />
    </g>
  );
}

export function Fence({ n = 5 }: { n?: number }) {
  const w = (n - 1) * 16;
  return (
    <g>
      <path d={`M${-w / 2 - 6} -18 H${w / 2 + 6} M${-w / 2 - 6} -8 H${w / 2 + 6}`} stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d={`M${-w / 2 - 6} -15.5 H${w / 2 + 6} M${-w / 2 - 6} -5.5 H${w / 2 + 6}`} stroke="#cfd9e6" strokeWidth="1.4" />
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={`M${i * 16 - w / 2 - 4.5} 2 V-22 L${i * 16 - w / 2} -28 L${i * 16 - w / 2 + 4.5} -22 V2Z`} fill="#fff" stroke="#cfd9e6" strokeWidth="1.6" strokeLinejoin="round" />
      ))}
    </g>
  );
}

export function Barn() {
  return (
    <g>
      {/* silo */}
      <path d="M38 0 V-66 Q38 -84 52 -84 Q66 -84 66 -66 V0Z" fill="#dfe8f2" stroke="#aebdcd" strokeWidth="2.5" />
      <path d="M38 -64 Q38 -84 52 -84 Q66 -84 66 -64Z" fill="#7fb4e6" stroke="#5b92c7" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M38 -44 H66 M38 -24 H66" stroke="#aebdcd" strokeWidth="2" />
      {/* barn */}
      <path d="M-44 0 V-44 L-28 -68 L0 -82 L28 -68 L44 -44 V0Z" fill="#f0564e" stroke="#bb3636" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M-50 -40 L-31 -70 L0 -86 L31 -70 L50 -40" fill="none" stroke="#fff" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M-50 -37 L-29 -67 L0 -81 L29 -67 L50 -37" fill="none" stroke="#d3dce7" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cy="-56" r="8.5" fill="#7c2b26" stroke="#fff" strokeWidth="3.5" />
      <path d="M-20 0 V-34 H20 V0Z" fill="#c93d3b" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
      <path d="M-18 -32 L18 -2 M18 -32 L-18 -2 M0 -34 V0" stroke="#fff" strokeWidth="3.4" />
    </g>
  );
}

export function Hay() {
  return (
    <g>
      <path d="M-28 0 Q-30 -22 -12 -30 Q0 -36 12 -30 Q30 -22 28 0Z" fill="#ffd768" stroke="#dba52c" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M-18 -8 l6 -10 M-4 -6 l2 -14 M10 -8 l-3 -12 M19 -6 l-3 -8 M-8 -24 l5 -4" stroke="#dba52c" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

export function Pond({ lily = "#ff9ec4" }: { lily?: string }) {
  return (
    <g>
      <ellipse rx="52" ry="17" fill="#6bb84a" />
      <ellipse cy="-1" rx="47" ry="14" fill="#7fd3ff" />
      <ellipse cy="1.5" rx="42" ry="10.5" fill="#a5e3ff" />
      <path d="M-26 -3 h14 M10 5 h16 M-6 6 h8" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="20" cy="-4" rx="9" ry="3.6" fill="#5dbb3f" />
      <path d="M14 -5 q1 -7 6 -9 q5 2 6 9 q-6 3 -12 0Z" fill={lily} />
    </g>
  );
}

export function Bridge() {
  return (
    <g>
      <path d="M-46 0 Q0 -34 46 0 L38 4 Q0 -20 -38 4Z" fill="#f2705f" stroke="#bf4438" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M-42 -16 Q0 -52 42 -16" stroke="#f2705f" strokeWidth="5.5" fill="none" strokeLinecap="round" />
      <path d="M-34 -5 V-22 M-17 -14 V-32 M0 -17 V-35 M17 -14 V-32 M34 -5 V-22" stroke="#bf4438" strokeWidth="4.4" strokeLinecap="round" />
    </g>
  );
}

export function RoundTree({ fill, edge, light, dots }: { fill: string; edge: string; light: string; dots?: string }) {
  return (
    <g>
      <path d="M-5 0 Q-3 -14 -4 -24 H4 Q3 -14 5 0Z" fill="#a9713f" stroke="#7c4c27" strokeWidth="1.8" />
      <path d="M-20 -20 C-36 -22 -36 -44 -20 -46 C-20 -64 14 -68 18 -48 C36 -46 36 -22 20 -20 C10 -14 -10 -14 -20 -20Z" fill={fill} stroke={edge} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M-20 -38 q4 -14 18 -15" stroke={light} strokeWidth="5" fill="none" strokeLinecap="round" />
      {dots && [[-14, -28], [6, -34], [18, -30], [0, -48], [-4, -22]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.2" fill={dots} />)}
    </g>
  );
}

export function Balloon({ a = "#ff86b6", b = "#fff" }: { a?: string; b?: string }) {
  return (
    <g>
      <path d="M-9 -14 L-14 -32 M9 -14 L14 -32" stroke="#a9713f" strokeWidth="1.8" />
      <rect x="-9" y="-15" width="18" height="14" rx="4" fill="#c98a50" stroke="#8a5a34" strokeWidth="1.8" />
      <path d="M0 -96 C36 -96 42 -58 14 -31 H-14 C-42 -58 -36 -96 0 -96Z" fill={a} />
      <path d="M0 -96 C14 -88 14 -50 5 -31 H-5 C-14 -50 -14 -88 0 -96Z M-19 -90 C-34 -70 -24 -48 -12 -31 H-14 C-42 -58 -36 -84 -19 -90Z M19 -90 C34 -70 24 -48 12 -31 H14 C42 -58 36 -84 19 -90Z" fill={b} opacity="0.85" />
      <path d="M0 -96 C36 -96 42 -58 14 -31 H-14 C-42 -58 -36 -96 0 -96Z" fill="none" stroke="#d9528a" strokeWidth="2" />
    </g>
  );
}

export const RAINBOW = ["#ff6b6b", "#ffa94d", "#ffe066", "#69db7c", "#4dabf7", "#b197fc"];

export function Rainbow({ r = 130, band = 9 }: { r?: number; band?: number }) {
  return (
    <g fill="none" strokeWidth={band + 0.6} opacity="0.85">
      {RAINBOW.map((c, i) => {
        const q = r - i * band;
        return <path key={c} d={`M${-q} 0 A${q} ${q} 0 0 1 ${q} 0`} stroke={c} />;
      })}
    </g>
  );
}

export function Crate({ fruit = "#ff9326", edge = "#d96a00" }: { fruit?: string; edge?: string }) {
  return (
    <g>
      {[[-14, -24], [0, -27], [14, -24], [-7, -33], [7, -33]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="8.5" fill={fruit} stroke={edge} strokeWidth="1.8" />
      ))}
      <path d="M-25 -22 H25 L22 0 H-22Z" fill="#d39a5c" stroke="#96653a" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M-24 -14 H24 M-23 -7 H23" stroke="#96653a" strokeWidth="1.8" />
    </g>
  );
}

export function House({ wall = "#fff3de", roof = "#ff8a65", door = "#4fb3ff" }: { wall?: string; roof?: string; door?: string }) {
  return (
    <g>
      <path d="M14 -52 V-70 H24 V-44Z" fill="#c98a6a" stroke="#93604a" strokeWidth="2" />
      <rect x="-28" y="-42" width="56" height="42" rx="4" fill={wall} stroke="#c7b28e" strokeWidth="2.2" />
      <path d="M-36 -40 L-6 -68 Q0 -73 6 -68 L36 -40 Q36 -36 30 -36 H-30 Q-36 -36 -36 -40Z" fill={roof} stroke="#00000033" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M-8 0 V-18 Q-8 -26 0 -26 Q8 -26 8 -18 V0Z" fill={door} stroke="#0000002e" strokeWidth="2" />
      <circle cx="4" cy="-11" r="1.6" fill="#fff" />
      {[-20, 13].map((x) => (
        <g key={x}>
          <rect x={x} y="-28" width="8" height="10" rx="2" fill="#bfe9ff" stroke="#fff" strokeWidth="2.4" />
        </g>
      ))}
      <circle cy="-48" r="4.5" fill="#fff" opacity="0.8" />
    </g>
  );
}

export function Clothesline() {
  return (
    <g>
      <path d="M-58 0 V-50 M58 0 V-50" stroke="#a9713f" strokeWidth="5" strokeLinecap="round" />
      <path d="M-58 -47 Q0 -32 58 -47" stroke="#fff" strokeWidth="2.4" fill="none" />
      <path d="M-46 -43 l6 -1 h8 l6 1 l5 7 l-6 4 v16 h-18 v-16 l-6 -4Z" fill="#ff6b6b" stroke="#cf3f4b" strokeWidth="1.8" strokeLinejoin="round" transform="translate(4 0)" />
      <path d="M-7 -38 h16 l2 26 h-8 l-2 -14 l-2 14 h-8Z" fill="#5b8def" stroke="#3c6ccb" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M27 -40 h12 l-2 8 l9 18 h-26 l9 -18Z" fill="#ff9ec4" stroke="#e0669a" strokeWidth="1.8" strokeLinejoin="round" />
    </g>
  );
}

/** Picnic blanket with a basket and a slice of watermelon. */
export function Picnic() {
  return (
    <g>
      <path d="M-38 -16 H34 L50 4 H-54Z" fill="#fff" stroke="#e0669a" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M-26 -16 H-14 L-20 4 H-36Z M-2 -16 H10 L14 4 H-3Z M22 -16 H34 L50 4 H32Z M-43.5 -9.5 H39 L44 -3 H-48.5Z" fill="#ff86b6" opacity="0.6" />
      <path d="M-24 -26 Q-10 -52 4 -26" stroke="#96653a" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M-29 -26 H9 L5 -6 H-25Z" fill="#d39a5c" stroke="#96653a" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M-27 -19 H7 M-26 -12.5 H6 M-17 -26 L-15 -6 M-3 -26 L-5 -6" stroke="#96653a" strokeWidth="1.5" />
      <path d="M15 -9 A12.5 12.5 0 0 1 40 -9Z" fill="#ff5a6e" stroke="#46a83c" strokeWidth="3" strokeLinejoin="round" />
      <path d="M22 -13 v2 M27.5 -16 v2 M33 -13 v2" stroke="#5a2430" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

/** A swing set for the kids. */
export function Swing({ seat = "#ff7aa8" }: { seat?: string }) {
  return (
    <g strokeLinecap="round">
      <path d="M-34 0 L-26 -56 L-18 0 M34 0 L26 -56 L18 0" stroke="#a9713f" strokeWidth="4.5" fill="none" strokeLinejoin="round" />
      <path d="M-31 -56 H31" stroke="#c98a50" strokeWidth="6" />
      <path d="M-9 -54 V-17 M9 -54 V-17" stroke="#7d8ca3" strokeWidth="2" />
      <path d="M-12 -15 H12" stroke={seat} strokeWidth="6" />
    </g>
  );
}

export function Butterfly({ fill = "#b197fc" }: { fill?: string }) {
  return (
    <g>
      <g className="flutter">
        <path d="M0 0 C-4 -14 -18 -14 -16 -4 C-15 2 -6 3 0 0 C-10 2 -12 12 -5 11 C-1 10 0 5 0 0Z" fill={fill} />
        <path d="M0 0 C4 -14 18 -14 16 -4 C15 2 6 3 0 0 C10 2 12 12 5 11 C1 10 0 5 0 0Z" fill={fill} />
        <circle cx="-10" cy="-5" r="2.2" fill="#fff" opacity="0.8" />
        <circle cx="10" cy="-5" r="2.2" fill="#fff" opacity="0.8" />
      </g>
      <path d="M0 -6 V9" stroke="#3a1f14" strokeWidth="2.6" strokeLinecap="round" />
    </g>
  );
}

export function Cloud({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 160 70" className={className} style={style} aria-hidden="true">
      <path d="M30 66 C6 66 4 38 26 36 C28 12 62 6 72 24 C86 8 118 14 118 38 C144 34 154 66 128 66Z" fill="#cfeaf9" opacity="0.7" transform="translate(0 3)" />
      <path d="M30 62 C6 62 4 34 26 32 C28 8 62 2 72 20 C86 4 118 10 118 34 C144 30 154 62 128 62Z" fill="#fff" />
    </svg>
  );
}
