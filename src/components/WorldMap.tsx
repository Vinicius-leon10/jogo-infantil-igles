import { ChevronRight, Lock, Star } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { phases as allPhases, levels } from "@/data/content";
import { worldOf } from "@/data/worlds";
import { useProgress } from "@/hooks/useProgress";
import { WordFigure } from "./Emoji";
import { Plant } from "./Plant";
import { MapDecor, MapScenery, WIDE_DROP } from "./Scene";
import { Sprout } from "./Sprout";
import { BackButton, GroundShadow, MainButton, TopBar, accentVars } from "./ui";

type Props = {
  levelId: number;
  onSelectPhase: (id: number) => void;
  onBackToLevels: () => void;
  onSelectLevel?: (id: number) => void;
};

// Horizontal position of each phase's plant (fraction of the free width), repeating up the map.
const ZIGZAG = [0.15, 0.5, 0.85, 0.5];

const PLANT = 128;
const SPROUT = 78;

export function WorldMap({ levelId, onSelectPhase, onBackToLevels, onSelectLevel }: Props) {
  const { progress, isUnlocked } = useProgress();
  const level = levels.find((l) => l.id === levelId) ?? levels[0];
  const world = worldOf(level);
  const phases = allPhases.filter((p) => p.level === level.id);
  const stages = phases.length;
  const lastPhase = phases[phases.length - 1];
  const treeDone = !!progress.phases[lastPhase.id]?.completed;
  const nextLevel = levels.find((l) => l.id === level.id + 1);

  const currentPhase = (() => {
    for (const p of phases) {
      if (isUnlocked(p.id) && !progress.phases[p.id]?.completed) return p.id;
    }
    return lastPhase.id;
  })();

  const containerRef = useRef<HTMLDivElement>(null);
  const phaseRefs = useRef<Record<number, HTMLLIElement | null>>({});
  const plotRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const [trail, setTrail] = useState<{ d: string; w: number; h: number } | null>(null);
  const [sprout, setSprout] = useState<{ top: number; left: number } | null>(null);
  const [walking, setWalking] = useState(false);
  const prevPhase = useRef<number>(currentPhase);
  const didInitialScroll = useRef(false);

  // Dirt trail winding through the plants (bottom to top) and the mascot next to the current one.
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const measure = () => {
      const c = container.getBoundingClientRect();
      const pts = phases
        .map((p) => plotRefs.current[p.id]?.getBoundingClientRect())
        .filter((r): r is DOMRect => !!r)
        .map((r) => [r.left - c.left + r.width / 2, r.top - c.top + r.height * 0.9] as const);
      if (pts.length) {
        let d = `M${pts[0][0]} ${c.height}L${pts[0][0]} ${pts[0][1]}`;
        for (let i = 1; i < pts.length; i++) {
          const [x0, y0] = pts[i - 1];
          const [x1, y1] = pts[i];
          const dy = (y0 - y1) / 2;
          d += `C${x0} ${y0 - dy} ${x1} ${y1 + dy} ${x1} ${y1}`;
        }
        setTrail({ d, w: c.width, h: c.height });
      }
      const plot = plotRefs.current[currentPhase]?.getBoundingClientRect();
      if (plot) setSprout({ top: plot.top - c.top + 26, left: Math.min(c.width - SPROUT, plot.right - c.left - 26) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    if (prevPhase.current !== currentPhase) {
      setWalking(true);
      prevPhase.current = currentPhase;
      const t = setTimeout(() => setWalking(false), 1200);
      return () => {
        clearTimeout(t);
        ro.disconnect();
      };
    }
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPhase, progress.phases, level.id]);

  // Start centred on the current phase (phase 1 is at the bottom).
  useEffect(() => {
    if (didInitialScroll.current) return;
    let cancelled = false;
    // Wait for the screen transition (~280 ms) so the final position is measured.
    const t = setTimeout(() => {
      if (cancelled) return;
      const el = phaseRefs.current[currentPhase];
      if (!el) return;
      didInitialScroll.current = true;
      const rect = el.getBoundingClientRect();
      const target = rect.top + window.scrollY - window.innerHeight / 2 + rect.height / 2;
      window.scrollTo({ top: Math.max(0, target), behavior: "smooth" });
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [currentPhase]);

  return (
    <div className="relative min-h-screen pb-10" style={accentVars(world)}>
      <MapScenery world={world} skyHeight={250} />
      <TopBar left={<BackButton onClick={onBackToLevels} label="Voltar aos níveis" />} title={level.title} subtitle={world.topic} />

      <div className="relative mx-auto max-w-md px-5">
        {/* The level's tree, waiting at the top of the trail: asleep until every phase is done. */}
        <section className="text-center mb-2" style={{ paddingTop: WIDE_DROP }} data-testid="tree-goal">
          <div className={treeDone ? "bob" : ""}>
            <Plant stage={stages} stages={stages} kind={level.tree} size={252} dim={!treeDone} face className="mx-auto" />
          </div>
          {treeDone && (
            <div className="toy-card relative mx-auto max-w-xs px-5 pt-4 pb-5 -mt-1 mb-6">
              <h2 className="text-[22px] font-bold leading-tight text-balance">
                {level.treeArticle === "a" ? "Sua" : "Seu"} {level.treeName} está {level.treeArticle === "a" ? "completa" : "completo"}! 🎉
              </h2>
              {nextLevel && onSelectLevel && (
                <MainButton onClick={() => onSelectLevel(nextLevel.id)} className="mt-3 !py-3 !text-lg">
                  Ir para o {nextLevel.title} <ChevronRight className="size-5" strokeWidth={3} />
                </MainButton>
              )}
            </div>
          )}
        </section>

        <div className="relative" ref={containerRef}>
          {trail && (
            <svg className="absolute inset-0 pointer-events-none" width={trail.w} height={trail.h} aria-hidden="true" style={{ overflow: "visible" }}>
              <path d={trail.d} stroke="#00000018" strokeWidth="46" fill="none" strokeLinecap="round" transform="translate(0 5)" />
              <path d={trail.d} stroke="#e2b877" strokeWidth="44" fill="none" strokeLinecap="round" />
              <path d={trail.d} stroke="#fbe3b2" strokeWidth="34" fill="none" strokeLinecap="round" />
              <path d={trail.d} stroke="#e9c78c" strokeWidth="9" fill="none" strokeLinecap="round" strokeDasharray="1 30" />
              <path d={trail.d} stroke="#fff6df" strokeWidth="6" fill="none" strokeLinecap="round" strokeDasharray="1 43" transform="translate(9 0)" />
            </svg>
          )}

          {sprout && (
            <div
              className="pointer-events-none absolute z-20"
              style={{
                top: sprout.top,
                left: sprout.left,
                width: SPROUT,
                height: SPROUT,
                transition: "top 1.1s cubic-bezier(.6,.2,.2,1), left 1.1s cubic-bezier(.6,.2,.2,1)",
              }}
              aria-hidden="true"
            >
              <GroundShadow width={54} />
              <div className={walking ? "relative" : "relative animate-hop"} style={walking ? { animation: "float 0.45s ease-in-out infinite" } : undefined}>
                <Sprout size={SPROUT} mood="excited" wave={!walking} />
              </div>
            </div>
          )}

          {/* Last phase on top, phase 1 at the bottom: the child climbs as the plant grows.
              No text: each phase is just its plant, a chunky 3D button; the current one beckons. */}
          <ul className="space-y-1 relative" data-testid="phase-map">
            {[...phases].reverse().map((phase) => {
              const idx = phases.indexOf(phase);
              const unlocked = isUnlocked(phase.id);
              const result = progress.phases[phase.id];
              const isCurrent = phase.id === currentPhase && !treeDone; // nothing left to do once the tree is complete
              const spot = ZIGZAG[idx % ZIGZAG.length];
              // The scenery goes on the empty side; in the middle rows it alternates.
              const decorLeft = spot > 0.5 || (spot === 0.5 && idx % 4 === 1);
              // A finished phase brings one of its words to live in the garden.
              const friend = result?.completed && phase.id !== currentPhase ? phase.learnWordIds[0] : undefined;

              return (
                <li
                  key={phase.id}
                  ref={(el) => {
                    phaseRefs.current[phase.id] = el;
                  }}
                  // Zigzag up the meadow: left, middle, right, middle…
                  className="relative"
                  style={{ paddingLeft: `calc((100% - ${PLANT}px) * ${spot})` }}
                >
                  <div
                    className="absolute pointer-events-none"
                    style={{ width: spot === 0.5 ? 104 : 128, height: spot === 0.5 ? 104 : 128, bottom: spot === 0.5 ? 26 : 8, [decorLeft ? "left" : "right"]: spot === 0.5 ? -14 : -6 }}
                  >
                    <MapDecor world={world} index={idx} />
                  </div>
                  {friend && (
                    <div
                      className="absolute pointer-events-none z-10"
                      style={{ width: 62, bottom: -2, left: `calc((100% - ${PLANT}px) * ${spot} + ${decorLeft && spot > 0.5 ? -46 : PLANT - 20}px)` }}
                      data-friend={friend}
                    >
                      <GroundShadow width={42} />
                      <WordFigure id={friend} size={62} className="relative bob" style={{ animationDelay: `${-idx * 0.7}s` }} />
                    </div>
                  )}
                  <button
                    onClick={() => unlocked && onSelectPhase(phase.id)}
                    disabled={!unlocked}
                    data-phase={phase.id}
                    data-current={isCurrent || undefined}
                    aria-label={phase.title}
                    className={`relative block phase-sprout ${unlocked ? "cursor-pointer" : "cursor-not-allowed"}`}
                  >
                    <div
                      ref={(el) => {
                        plotRefs.current[phase.id] = el;
                      }}
                      className={isCurrent ? "animate-beckon" : undefined}
                    >
                      <Plant stage={idx + 1} stages={stages} kind={level.tree} size={PLANT} dim={!unlocked} />
                    </div>
                    {!unlocked && (
                      <span
                        className="absolute left-1/2 bottom-0 -translate-x-1/2 size-8 rounded-full bg-card flex items-center justify-center"
                        style={{ boxShadow: "0 3px 0 #1f2a4422" }}
                        aria-hidden="true"
                      >
                        <Lock className="size-4" strokeWidth={3} style={{ color: "#7d97aa" }} />
                      </span>
                    )}
                    {result?.completed && (
                      <span className="absolute left-1/2 -bottom-1 -translate-x-1/2 flex rounded-full bg-card px-1.5 py-0.5" style={{ boxShadow: "0 3px 0 #1f2a4422" }} aria-hidden="true">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className="size-[17px]"
                            strokeWidth={2.5}
                            style={n <= result.stars ? { fill: "var(--accent)", color: "var(--amber)" } : { fill: "#e6edf7", color: "#d2ddea" }}
                          />
                        ))}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="h-6" />
      </div>
    </div>
  );
}
