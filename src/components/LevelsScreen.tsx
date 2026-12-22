import { Lock, Menu, BookOpen, Star } from "lucide-react";
import { motion } from "framer-motion";
import { isLevelUnlocked, levels, phases, type Level } from "@/data/content";
import { skyColorsFor, worldFriends, worldOf, worlds } from "@/data/worlds";
import { useProgress } from "@/hooks/useProgress";
import { WordFigure } from "./Emoji";
import { Plant } from "./Plant";
import { Landscape, MapScenery, WIDE_DROP } from "./Scene";
import { Cloud } from "./SceneryParts";
import { Sprout } from "./Sprout";
import { Bubble, GroundShadow, RoundButton, TopBar } from "./ui";

type Props = {
  childName?: string;
  onSelectLevel: (id: number) => void;
  onOpenParents?: () => void;
  onOpenStories?: () => void;
};

export function LevelsScreen({ childName, onSelectLevel, onOpenParents, onOpenStories }: Props) {
  const { progress } = useProgress();
  const completed = (id: number) => !!progress.phases[id]?.completed;

  return (
    <div className="relative min-h-screen pb-16">
      <MapScenery world={worlds[0]} skyHeight={210} decor={false} />
      <TopBar
        left={
          <>
            <RoundButton onClick={onOpenParents} aria-label="Área dos pais">
              <Menu className="size-6" strokeWidth={3} />
            </RoundButton>
            {onOpenStories && (
              <RoundButton onClick={onOpenStories} aria-label="Histórias">
                <BookOpen className="size-5 text-primary" />
              </RoundButton>
            )}
          </>
        }
      />

      <div className="relative mx-auto max-w-md px-4">
        <div className="flex items-center gap-4 pb-5 pl-1" style={{ paddingTop: `calc(8px + ${WIDE_DROP})` }}>
          <div className="relative shrink-0">
            <GroundShadow width={90} />
            <Sprout size={128} mood="excited" wave className="relative" />
          </div>
          <Bubble className="flex-1 mb-6">
            <p className="text-[15px] font-bold text-muted-foreground truncate">Oi{childName ? `, ${childName}` : ""}!</p>
            <h2 className="text-[22px] font-bold leading-tight text-balance">Escolha seu nível</h2>
          </Bubble>
        </div>

        <ul className="space-y-6">
          {levels.map((level, idx) => (
            <motion.li
              key={level.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08, type: "spring", stiffness: 170, damping: 18 }}
            >
              <WorldCard
                level={level}
                previous={levels[idx - 1]}
                unlocked={isLevelUnlocked(level.id, completed)}
                done={level.phaseIds.filter(completed).length}
                stars={level.phaseIds.reduce((sum, id) => sum + (progress.phases[id]?.stars ?? 0), 0)}
                onSelect={() => onSelectLevel(level.id)}
              />
            </motion.li>
          ))}
        </ul>

        <p className="mt-8 mx-auto w-fit rounded-full bg-card/85 px-4 py-1.5 text-center text-[13px] font-semibold">
          {phases.length} fases no total · novos níveis em breve
          {/* The build version only shows on the test site, to check that a phone picked up a new build. */}
          {__APP_ENV__ === "teste" && ` · versão ${__APP_VERSION__} (teste)`}
        </p>
      </div>
    </div>
  );
}

/** A level as a picture postcard of its world, with its tree grown as far as the child has got. */
function WorldCard({
  level,
  previous,
  unlocked,
  done,
  stars,
  onSelect,
}: {
  level: Level;
  previous?: Level;
  unlocked: boolean;
  done: number;
  stars: number;
  onSelect: () => void;
}) {
  const world = worldOf(level);
  const total = level.phaseIds.length;
  return (
    <button
      onClick={() => unlocked && onSelect()}
      disabled={!unlocked}
      className={`block w-full rounded-[2rem] bg-card p-1.5 text-left btn-3d btn-3d-soft ${unlocked ? "" : "cursor-not-allowed"}`}
      style={{ "--edge": unlocked ? world.accentEdge : "#9db3c6" } as React.CSSProperties}
    >
      <div className="relative h-[168px] overflow-hidden rounded-[1.65rem]" style={{ background: skyColorsFor(world) }} aria-hidden="true">
        <Cloud className="absolute drift" style={{ width: 84, left: "22%", top: 12 }} />
        <Cloud className="absolute drift" style={{ width: 56, left: "60%", top: 34, animationDelay: "-8s", opacity: 0.85 }} />
        <Landscape world={world} className="absolute inset-x-0 bottom-0 w-full" style={{ height: 300, marginBottom: -34 }} />
        <div className="absolute isolate left-3 bottom-1.5 flex items-end">
          {worldFriends(world).map((w, i) => (
            <div key={w.id} className="relative" style={{ marginLeft: i ? -10 : 0, marginBottom: i % 2 ? 12 : 0, zIndex: i % 2 ? 0 : 1 }}>
              <GroundShadow width="68%" />
              <WordFigure id={w.id} size={70} className="relative" />
            </div>
          ))}
        </div>
        <div className="absolute right-1 bottom-0">
          <Plant stage={Math.max(1, done)} stages={total} kind={level.tree} size={156} />
        </div>
        {!unlocked && (
          <div className="absolute inset-0 flex items-center justify-center" style={{ background: "#5d7f9c8c" }}>
            <span className="size-16 rounded-full bg-card flex items-center justify-center" style={{ boxShadow: "0 5px 0 #1f2a4433" }}>
              <Lock className="size-8" strokeWidth={2.8} style={{ color: "#5d7f9c" }} />
            </span>
          </div>
        )}
      </div>

      <div className="px-3.5 pt-3 pb-2.5">
        <div className="flex items-center gap-3">
          <span
            className="size-12 shrink-0 rounded-2xl flex items-center justify-center text-2xl font-bold"
            style={{
              fontFamily: "var(--font-display)",
              background: unlocked ? `linear-gradient(180deg, ${world.accentLight}, ${world.accent})` : "#c6d4e0",
              boxShadow: `0 4px 0 ${unlocked ? world.accentEdge : "#9db3c6"}`,
            }}
            aria-hidden="true"
          >
            {level.id}
          </span>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-[22px] leading-tight">{level.title}</h3>
            <p className="text-[15px] font-bold leading-tight truncate" style={{ color: unlocked ? world.accentInk : "var(--muted-foreground)" }}>
              {level.subtitle}
            </p>
          </div>
          {unlocked && stars > 0 && (
            <span className="flex items-center gap-1 text-[15px] font-extrabold tabular-nums" style={{ color: "var(--amber-ink)" }}>
              <Star className="size-5" style={{ fill: "var(--accent)", color: "var(--amber)" }} strokeWidth={2.5} />
              {stars}
            </span>
          )}
        </div>
        {!unlocked && previous ? (
          <p className="mt-2.5 text-[14px] font-bold text-muted-foreground">
            Complete {previous.treeArticle} {previous.treeName} do {previous.title} 🌳
          </p>
        ) : (
          <div className="mt-3 flex items-center gap-1" role="img" aria-label={`${done} de ${total} fases`}>
            {level.phaseIds.map((id, i) => (
              <span
                key={id}
                className="h-3.5 flex-1 rounded-full"
                style={i < done ? { background: `linear-gradient(180deg, ${world.accentLight}, ${world.accent})` } : { background: "var(--muted)" }}
              />
            ))}
          </div>
        )}
      </div>
    </button>
  );
}
