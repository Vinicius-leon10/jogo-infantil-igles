import { useId } from "react";

type Props = {
  size?: number;
  mood?: "happy" | "excited" | "wink" | "love";
  /** Waves hello with one hand. */
  wave?: boolean;
  /** Holds the watering can that makes the plants grow. */
  watering?: boolean;
  className?: string;
};

const INK = "#3a1f14"; // same warm dark brown as the eyes of the word figures
const EDGE = "#2f9e2f";

/** The mascot: a round little sprout, drawn in the same style as the word figures. */
export function Sprout({ size = 120, mood = "happy", wave, watering, className }: Props) {
  const id = useId();
  const url = (name: string) => `url(#${id}${name})`;
  const joyful = mood === "love";

  const eye = (x: number) => (
    <g>
      <ellipse cx={x} cy="112" rx="15" ry="17" fill="#fff" />
      <ellipse cx={x + (x < 100 ? 2 : -2)} cy="114" rx="11.5" ry="13.5" fill={INK} />
      <circle cx={x + (x < 100 ? -2 : -6)} cy="108" r="4.6" fill="#fff" />
      <circle cx={x + (x < 100 ? 6 : 2)} cy="120" r="2.2" fill="#fff" opacity="0.85" />
    </g>
  );
  const closedEye = (x: number) => (
    <path d={`M${x - 13} 116 Q${x} 98 ${x + 13} 116`} stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />
  );

  return (
    <div className={className} style={{ width: size, height: size }}>
      <svg viewBox="0 0 200 200" width="100%" height="100%" aria-hidden="true" style={{ overflow: "visible" }}>
        <defs>
          <radialGradient id={`${id}body`} cx="38%" cy="28%" r="80%">
            <stop offset="0%" stopColor="#c4f56a" />
            <stop offset="45%" stopColor="#7fdc3c" />
            <stop offset="100%" stopColor="#3fb53a" />
          </radialGradient>
          <linearGradient id={`${id}leaf`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#b6f25a" />
            <stop offset="100%" stopColor="#3fb53a" />
          </linearGradient>
        </defs>

        {/* feet */}
        <ellipse cx="76" cy="182" rx="17" ry="10" fill="#3fae38" stroke={EDGE} strokeWidth="3" />
        <ellipse cx="124" cy="182" rx="17" ry="10" fill="#3fae38" stroke={EDGE} strokeWidth="3" />

        {/* leaves, swaying on the stem */}
        <g className="sprout-leaves">
          <path d="M100 66 C98 52 99 46 100 38" stroke={EDGE} strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d="M100 42 C84 44 56 38 48 14 C74 4 98 16 100 42Z" fill={url("leaf")} stroke={EDGE} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M100 42 C102 14 128 0 154 8 C150 34 124 46 100 42Z" fill={url("leaf")} stroke={EDGE} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M94 36 C82 28 72 22 62 19 M106 36 C118 26 128 19 140 15" stroke={EDGE} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6" />
        </g>

        {/* arms */}
        {!watering && (
          <path d="M44 136 C28 138 20 148 20 158" stroke={EDGE} strokeWidth="14" fill="none" strokeLinecap="round" />
        )}
        {!watering && <path d="M44 136 C28 138 20 148 20 158" stroke="#6ed03a" strokeWidth="8" fill="none" strokeLinecap="round" />}
        <g className={wave ? "sprout-wave" : undefined}>
          {wave ? (
            <>
              <path d="M156 128 C174 120 180 104 182 90" stroke={EDGE} strokeWidth="14" fill="none" strokeLinecap="round" />
              <path d="M156 128 C174 120 180 104 182 90" stroke="#6ed03a" strokeWidth="8" fill="none" strokeLinecap="round" />
            </>
          ) : (
            !watering && (
              <>
                <path d="M156 136 C172 138 180 148 180 158" stroke={EDGE} strokeWidth="14" fill="none" strokeLinecap="round" />
                <path d="M156 136 C172 138 180 148 180 158" stroke="#6ed03a" strokeWidth="8" fill="none" strokeLinecap="round" />
              </>
            )
          )}
        </g>

        {/* body */}
        <path
          d="M100 60 C142 60 168 88 168 124 C168 160 140 184 100 184 C60 184 32 160 32 124 C32 88 58 60 100 60Z"
          fill={url("body")}
          stroke={EDGE}
          strokeWidth="4"
        />
        <path d="M50 104 C54 86 66 75 82 71" stroke="#fff" strokeWidth="8" fill="none" strokeLinecap="round" opacity="0.6" />
        <ellipse cx="100" cy="164" rx="34" ry="14" fill="#d9ff96" opacity="0.45" />

        {/* cheeks */}
        <ellipse cx="54" cy="136" rx="11" ry="7.5" fill="#ff8f8f" opacity="0.75" />
        <ellipse cx="146" cy="136" rx="11" ry="7.5" fill="#ff8f8f" opacity="0.75" />

        {/* eyes */}
        {joyful ? (
          <>
            {closedEye(74)}
            {closedEye(126)}
          </>
        ) : mood === "wink" ? (
          <>
            {eye(74)}
            {closedEye(126)}
          </>
        ) : (
          <g className="sprout-eyes">
            {eye(74)}
            {eye(126)}
          </g>
        )}

        {/* mouth */}
        {mood === "happy" || mood === "wink" ? (
          <path d="M84 136 Q100 154 116 136" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
        ) : (
          <>
            <path d="M80 134 Q100 140 120 134 Q118 160 100 160 Q82 160 80 134Z" fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <path d="M88 152 Q100 143 112 152 Q108 159 100 159 Q92 159 88 152Z" fill="#ff7a7a" />
          </>
        )}

        {/* heart on the belly */}
        <path d="M100 178 l-7 -7 a4 4 0 1 1 7 -4 a4 4 0 1 1 7 4 z" fill="#ff7aa8" opacity="0.9" />

        {watering && (
          <g className="sprout-can">
            <path d="M152 140 C160 146 168 146 174 142" stroke={EDGE} strokeWidth="14" fill="none" strokeLinecap="round" />
            <path d="M152 140 C160 146 168 146 174 142" stroke="#6ed03a" strokeWidth="8" fill="none" strokeLinecap="round" />
            <path d="M172 122 C158 116 158 160 174 154" stroke="#2f8fd9" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M206 142 L232 118" stroke="#2f8fd9" strokeWidth="10" strokeLinecap="round" />
            <path d="M224 108 L242 126" stroke="#2f8fd9" strokeWidth="9" strokeLinecap="round" />
            <path d="M172 118 H210 L206 160 Q190 166 176 160Z" fill="#5bbcff" stroke="#2f8fd9" strokeWidth="4" strokeLinejoin="round" />
            <path d="M181 126 V150" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.6" />
          </g>
        )}
      </svg>
    </div>
  );
}
