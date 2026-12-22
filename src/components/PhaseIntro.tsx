import { Play } from "lucide-react";
import { getLearnWords, levels, phaseNumber, type Phase } from "@/data/content";
import { worldOf } from "@/data/worlds";
import { WordFigure } from "./Emoji";
import { Plant } from "./Plant";
import { Ground, Scene } from "./Scene";
import { Sprout } from "./Sprout";
import { BackButton, GroundShadow, MainButton, accentVars } from "./ui";

type Props = {
  phase: Phase;
  wordCount: number;
  onStart: () => void;
  onBack: () => void;
};

export function PhaseIntro({ phase, wordCount, onStart, onBack }: Props) {
  const world = worldOf(phase.level);
  const level = levels.find((l) => l.id === phase.level)!;
  const words = getLearnWords(phase);
  const stages = level.phaseIds.length;
  // One word gets a big picture; the five of a first phase share the row.
  const size = words.length <= 2 ? 112 : words.length <= 5 ? 72 : 46;

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden" style={accentVars(world)}>
      <Scene world={world} hills={false} />
      <header className="relative px-4 py-3">
        <BackButton onClick={onBack} />
      </header>

      <div className="relative flex-1 flex flex-col items-center px-5 text-center">
        <span className="rounded-full bg-card px-4 py-1 text-[15px] font-extrabold" style={{ color: world.accentInk, boxShadow: "0 4px 0 #1f2a441f" }}>
          Fase {phaseNumber(phase.id)}
          {phase.type === "review" ? " · Revisão" : phase.type === "grand" ? " · Final" : ""}
        </span>
        <h1 className="sticker mt-2 text-[52px] leading-none" style={{ color: world.accentInk }}>
          {phase.title}
        </h1>

        <div className="toy-card relative z-10 mt-5 w-full max-w-md px-3 pt-4 pb-3.5 animate-pop">
          <div className="flex flex-wrap items-center justify-center gap-x-0.5 gap-y-1">
            {words.map((w, i) => (
              <WordFigure key={w.id} id={w.id} size={size} className="bob" style={{ animationDelay: `${-i * 0.8}s`, maxWidth: "19%", minWidth: words.length <= 2 ? size : undefined }} />
            ))}
          </div>
          <p className="mt-2 text-lg font-bold text-balance" style={{ fontFamily: "var(--font-display)" }}>
            {phase.subtitle}
          </p>
          <p className="mt-0.5 text-[14px] font-semibold text-muted-foreground">
            {wordCount} palavras · acerte {phase.requiredScore}% para passar
          </p>
        </div>

        {/* This phase's plant, thirsty: the lesson is what waters it. */}
        <div className="relative flex-1 min-h-[190px] w-full max-w-md" aria-hidden="true">
          <Ground world={world} />
          <div className="absolute bottom-0 left-1/2" style={{ marginLeft: -2 }}>
            <Plant stage={phaseNumber(phase.id)} stages={stages} kind={level.tree} size={196} />
          </div>
          <div className="absolute bottom-0 left-1/2" style={{ marginLeft: -172 }}>
            <GroundShadow width={110} />
            <Sprout size={154} mood="excited" watering className="relative" />
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="water-drop absolute w-2 h-3.5 rounded-full"
                style={{ left: 176 + i * 10, top: 92 + (i % 2) * 5, background: "#4fb3ff", border: "2px solid #ffffffb0", animationDelay: `${i * 0.28}s` }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="relative px-5 pb-9 pt-5">
        <MainButton onClick={onStart}>
          <Play className="size-6 fill-current" />
          Começar a brotar
        </MainButton>
      </div>
    </div>
  );
}
