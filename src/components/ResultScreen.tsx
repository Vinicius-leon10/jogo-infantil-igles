import { Home, RotateCcw, Star } from "lucide-react";
import { useEffect } from "react";
import confetti from "canvas-confetti";
import type { Phase } from "@/data/content";
import { worldOf } from "@/data/worlds";
import { Plant } from "./Plant";
import { Ground, Scene } from "./Scene";
import { Sprout } from "./Sprout";
import { GroundShadow, MainButton, SecondButton, accentVars } from "./ui";
import { useTTS } from "@/hooks/useTTS";
import { playComplete, playStar } from "@/lib/sound";
import { getQuizWords, levels, phaseNumber } from "@/data/content";
import { Emoji } from "./Emoji";

// Each has a recording in src/assets/voice/ (scripts/make-voices.mjs), so it plays in the app's voice.
const PRAISE = ["Great job!", "Awesome!", "Well done!", "Fantastic!", "Amazing!", "You did it!"];
const STAR_DELAY_MS = 450;

type Props = {
  phase: Phase;
  score: number;
  stars: 0 | 1 | 2 | 3;
  passed: boolean;
  xpGained: number;
  onRetry: () => void;
  onHome: () => void;
};

export function ResultScreen({ phase, score, stars, passed, xpGained, onRetry, onHome }: Props) {
  const perfect = passed && score === 100;
  const mood = stars >= 2 ? "love" : stars >= 1 ? "excited" : "happy";
  const { speak, speakLater } = useTTS();
  // The phase's words, once each, to tap and hear again.
  const words = getQuizWords(phase).filter((w, i, all) => all.findIndex((o) => o.id === w.id) === i);

  useEffect(() => {
    playComplete(passed);
    if (!passed) return;
    // Each star "dings" as it pops in.
    const starTimers = Array.from({ length: stars }, (_, i) =>
      setTimeout(() => playStar(i), 600 + (i + 1) * STAR_DELAY_MS),
    );
    // The praise comes alone, after the fanfare and the last star's chime: on top of them it was hard to hear.
    const praise = perfect ? "Perfect!" : PRAISE[Math.floor(Math.random() * PRAISE.length)];
    const cancelPraise = speakLater(praise, 600 + stars * STAR_DELAY_MS + 500, { rate: 0.8, pitch: 1.35 });

    const fire = (particles: number, spread: number, originY: number) =>
      confetti({
        particleCount: particles,
        spread,
        startVelocity: 45,
        origin: { y: originY },
        colors: ["#58cc02", "#ffc93c", "#ff7aa8", "#8f7bff", "#4fb3ff"],
      });
    fire(80 + stars * 40, 70, 0.6);
    if (stars >= 2) setTimeout(() => fire(60, 100, 0.7), 250);
    if (stars === 3) setTimeout(() => fire(120, 120, 0.5), 500);
    // 100%: confetti cannons from both sides once the stars are in.
    const sides = perfect
      ? [0, 1].map((x) =>
          setTimeout(
            () =>
              confetti({
                particleCount: 90,
                angle: x ? 120 : 60,
                spread: 60,
                startVelocity: 60,
                origin: { x, y: 0.75 },
                colors: ["#58cc02", "#ffc93c", "#ff7aa8", "#4fb3ff", "#ffb020"],
              }),
            600 + 3 * STAR_DELAY_MS + 150,
          ),
        )
      : [];

    return () => {
      cancelPraise();
      [...starTimers, ...sides].forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const title = !passed
    ? "Quase lá!"
    : perfect
      ? "Perfeito!"
      : stars === 3
      ? "Incrível!"
      : stars === 2
        ? "Muito bem!"
        : "Você passou!";

  const message = !passed
    ? "Seu brotinho precisa de mais um pouquinho de água. Tente de novo!"
    : perfect
      ? `Você acertou todas! +${xpGained} XP`
      : `Você alimentou seu broto com inglês novo. +${xpGained} XP`;

  const world = worldOf(phase.level);
  const level = levels.find((l) => l.id === phase.level)!;

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-between overflow-hidden px-5 pt-5 pb-8 text-center" style={accentVars(world)}>
      <Scene world={world} hills={false} />

      <div className="relative z-10 w-full flex flex-col items-center">
        <span className="rounded-full bg-card px-4 py-1 text-[14px] font-extrabold" style={{ color: world.accentInk, boxShadow: "0 4px 0 #1f2a441f" }}>
          Fase {phaseNumber(phase.id)} · {phase.title}
        </span>

        <h1 className="sticker mt-3 text-[56px] leading-none" style={{ color: passed ? "var(--sprout-ink)" : world.accentInk }}>{title}</h1>

        {/* stars, the middle one bigger and higher */}
        <div className="mt-4 flex items-end justify-center gap-1">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={s <= stars ? "animate-pop" : ""}
              style={{
                animationDelay: `${600 + s * STAR_DELAY_MS}ms`,
                animationFillMode: "both",
                marginBottom: s === 2 ? 12 : 0,
                rotate: s === 1 ? "-12deg" : s === 3 ? "12deg" : undefined,
              }}
            >
              <Star
                className={s === 2 ? "size-20" : "size-16"}
                strokeWidth={1.8}
                strokeLinejoin="round"
                style={
                  s <= stars
                    ? { color: "#f29a00", fill: "#ffd23c", filter: "drop-shadow(0 4px 0 #d98700)" }
                    : { color: "#c3d3e2", fill: "#ffffffb0" }
                }
              />
            </div>
          ))}
        </div>
      </div>

      {/* The plant that was watered by this lesson, with its gardener. */}
      <div className="relative w-full max-w-md flex-1 min-h-[200px] mt-1" aria-hidden="true">
        {passed && <div className="sunburst absolute left-1/2 bottom-[-20px] size-[460px] -ml-[230px]" />}
        <Ground world={world} />
        <div className={`absolute bottom-0 left-1/2 -ml-[14px] ${passed ? "animate-grow" : ""}`} style={passed ? { animationDelay: "0.35s" } : undefined}>
          <Plant stage={phaseNumber(phase.id)} stages={level.phaseIds.length} kind={level.tree} size={204} dim={!passed} />
        </div>
        <div className="absolute bottom-0 left-1/2 -ml-[164px]">
          <GroundShadow width={108} />
          <Sprout size={150} mood={mood} watering={!passed} className={`relative ${perfect ? "animate-hop" : passed ? "animate-float" : ""}`} />
        </div>
      </div>

      <div className="relative w-full max-w-md mt-4">
        <div className="toy-card px-4 py-3">
          <div className="flex items-center justify-center gap-3">
            <p className="text-[34px] leading-none font-bold tabular-nums" style={{ color: "var(--sprout-ink)", fontFamily: "var(--font-display)" }}>{score}%</p>
            <p className="text-[15px] font-bold leading-snug text-left text-balance">{message}</p>
          </div>
          {perfect && (
            <div className="mt-2.5 flex flex-wrap justify-center gap-2" data-testid="result-words">
              {words.map((w, i) => (
                <button
                  key={w.id}
                  onClick={() => speak(w.en)}
                  aria-label={`Ouvir ${w.en}`}
                  className="relative rounded-2xl p-1 btn-3d btn-3d-soft animate-pop"
                  style={{ background: "#f1f8ff", animationDelay: `${600 + 3 * STAR_DELAY_MS + i * 90}ms`, animationFillMode: "both" }}
                >
                  <span className={words.length > 10 ? "text-[26px]" : "text-3xl"}><Emoji char={w.emoji} label={w.en} /></span>
                  <span
                    className="absolute -top-1.5 -right-1.5 size-5 rounded-full text-[11px] font-extrabold flex items-center justify-center"
                    style={{ background: "var(--sprout)", color: "var(--primary-foreground)" }}
                    aria-hidden="true"
                  >
                    ✓
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-5 space-y-3.5">
          {passed ? (
            <MainButton onClick={onHome}>Continuar a jornada</MainButton>
          ) : (
            <MainButton onClick={onRetry}>
              <RotateCcw className="size-5" strokeWidth={3} />
              Tentar de novo
            </MainButton>
          )}
          <SecondButton onClick={onHome}>
            <Home className="size-5" strokeWidth={2.6} />
            Mapa de fases
          </SecondButton>
        </div>
      </div>
    </div>
  );
}
