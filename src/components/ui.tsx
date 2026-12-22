import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import { ArrowLeft, Flame, Star } from "lucide-react";
import type { World } from "@/data/worlds";
import { useProgress } from "@/hooks/useProgress";
import { MusicButton } from "./MusicToggle";

/** Colours of a world for the buttons and bars inside it. */
export function accentVars(world: World): CSSProperties {
  return {
    "--accent-fill": world.accent,
    "--accent-light": world.accentLight,
    "--accent-edge": world.accentEdge,
    ...(world.id !== 1 && { "--accent-on": "var(--foreground)" }),
  } as CSSProperties;
}

/** The one big button of a screen. */
export function MainButton({ className = "", children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className={`w-full max-w-md mx-auto flex items-center justify-center gap-2 px-6 py-4 text-xl btn-3d btn-main ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondButton({ className = "", children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className={`w-full max-w-md mx-auto flex items-center justify-center gap-2 rounded-3xl bg-card px-6 py-3.5 font-bold btn-3d btn-3d-soft ${className}`}
    >
      {children}
    </button>
  );
}

export function RoundButton({ className = "", children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...rest} className={`size-11 shrink-0 rounded-full bg-card flex items-center justify-center btn-3d btn-3d-soft ${className}`}>
      {children}
    </button>
  );
}

export function BackButton({ onClick, label = "Voltar" }: { onClick: () => void; label?: string }) {
  return (
    <RoundButton onClick={onClick} aria-label={label}>
      <ArrowLeft className="size-6" strokeWidth={3} />
    </RoundButton>
  );
}

function Chip({ children, color, label }: { children: ReactNode; color: string; label: string }) {
  return (
    <span className="flex items-center gap-1 rounded-full bg-card px-2.5 h-9 text-[15px] font-extrabold tabular-nums" style={{ color, boxShadow: "0 4px 0 #1f2a441f" }}>
      <span className="sr-only">{label}</span>
      {children}
    </span>
  );
}

/** Top of the levels and map screens: a button on the left, a title, and the child's score. */
export function TopBar({ left, title, subtitle }: { left: ReactNode; title?: string; subtitle?: string }) {
  const { progress } = useProgress();
  return (
    <header className="sticky top-0 z-30" style={{ background: "linear-gradient(180deg, var(--page-top) 35%, transparent)" }}>
      <div className="mx-auto max-w-md px-4 py-3 flex items-center gap-2.5">
        {left}
        <div className="flex-1 min-w-0">
          {title && (
            <div className="inline-block max-w-full rounded-2xl bg-card px-3.5 py-1" style={{ boxShadow: "0 4px 0 #1f2a441f" }}>
              <h1 className="text-[17px] font-bold leading-tight truncate">{title}</h1>
              {subtitle && <p className="text-[11px] font-bold leading-tight text-muted-foreground truncate">{subtitle}</p>}
            </div>
          )}
        </div>
        <Chip color="var(--amber-ink)" label="Pontos">
          <Star className="size-[18px]" style={{ fill: "var(--accent)", color: "var(--amber)" }} strokeWidth={2.5} />
          {progress.xp}
        </Chip>
        <Chip color="var(--pink-ink)" label="Dias seguidos">
          <Flame className="size-[18px]" style={{ fill: "#ff8a4c", color: "#f2603a" }} strokeWidth={2.5} />
          {progress.streak}
        </Chip>
        <MusicButton />
      </div>
    </header>
  );
}

/** Thick progress bar with a leaf riding on its tip. */
export function ProgressBar({ value, className = "" }: { value: number; className?: string }) {
  return (
    <div className={`relative h-5 rounded-full bg-card p-1 ${className}`} style={{ boxShadow: "0 4px 0 #1f2a441f" }}>
      <div className="relative h-full">
        <div
          className="relative h-full rounded-full transition-all duration-500"
          style={{
            width: `${Math.max(value, 6)}%`,
            background: "linear-gradient(180deg, var(--accent-light, var(--sprout-glow)), var(--accent-fill, var(--sprout)))",
          }}
        >
          <span className="absolute left-2 right-3 top-[2px] h-[3px] rounded-full bg-white/60" />
          <svg viewBox="0 0 32 32" className="absolute -right-3 -top-[11px] size-8" aria-hidden="true">
            <circle cx="16" cy="16" r="12" fill="#fff" stroke="var(--accent-edge, var(--edge-green))" strokeWidth="2.5" />
            <path d="M16 23 V15 M16 17 C10 17 8 13 8.5 10 C13 9.5 16 12 16 17 M16 15 C16 10 19 7.5 24 8 C24 13 21 15.5 16 15" fill="#7fdc3c" stroke="#2f9e2f" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/** Header of the activity screens: back, how far along, and "2/5". */
export function StepBar({ onBack, value, step, total }: { onBack: () => void; value: number; step: number; total: number }) {
  return (
    <header className="relative z-10 mx-auto w-full max-w-md px-4 py-3 flex items-center gap-3">
      <BackButton onClick={onBack} />
      <ProgressBar value={value} className="flex-1" />
      <span className="rounded-full bg-card px-3 h-9 flex items-center text-[15px] font-extrabold tabular-nums" style={{ boxShadow: "0 4px 0 #1f2a441f" }}>
        {step}/{total}
      </span>
    </header>
  );
}

/** What the sprout says. The tail points to whoever is on the given side. */
export function Bubble({ children, tail = "left", className = "" }: { children: ReactNode; tail?: "left" | "down"; className?: string }) {
  return (
    <div className={`relative rounded-3xl bg-card px-4 py-3 ${className}`} style={{ boxShadow: "0 5px 0 #1f2a441f" }}>
      <span
        className="absolute size-5 rotate-45 rounded-[5px] bg-card"
        style={tail === "left" ? { left: -7, top: "50%", marginTop: -10 } : { bottom: -7, left: "50%", marginLeft: -10 }}
        aria-hidden="true"
      />
      <div className="relative">{children}</div>
    </div>
  );
}

const LETTERS = ["#58cc02", "#ff7aa8", "#ffb020", "#4fb3ff", "#ff7d4d", "#8f7bff"];

/** "Sprout" as a toy-letter sign: each letter with its colour, dropping in one by one. */
export function Logo({ size = 76 }: { size?: number }) {
  return (
    <div className="sticker leading-none whitespace-nowrap" style={{ fontSize: size }} role="img" aria-label="Sprout">
      {[..."Sprout"].map((c, i) => (
        <span key={i} aria-hidden="true" className="animate-letter" style={{ color: LETTERS[i], animationDelay: `${i * 90}ms` }}>
          <span className="inline-block" style={{ transform: `rotate(${i % 2 ? 5 : -5}deg) translateY(${i % 2 ? 3 : -2}px)` }}>{c}</span>
        </span>
      ))}
    </div>
  );
}

/** A figure's soft shadow on the grass. */
export function GroundShadow({ width }: { width: number | string }) {
  return <span className="absolute left-1/2 -translate-x-1/2 -bottom-1 rounded-[50%]" style={{ width, height: 9, background: "#1f4a1433" }} aria-hidden="true" />;
}
