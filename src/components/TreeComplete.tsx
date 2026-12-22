import { useEffect } from "react";
import confetti from "canvas-confetti";
import { motion } from "framer-motion";
import { useTTS } from "@/hooks/useTTS";
import { playComplete } from "@/lib/sound";
import { Plant } from "./Plant";
import { getLearnWords, phases, type Level } from "@/data/content";
import { worldOf } from "@/data/worlds";
import { WordFigure } from "./Emoji";
import { Ground, Scene } from "./Scene";
import { Sprout } from "./Sprout";
import { GroundShadow, MainButton, SecondButton, accentVars } from "./ui";

type Props = {
  level: Level;
  nextLevel?: Level;
  onNextLevel: () => void;
  onMap: () => void;
};

/** Shown once, when the last phase of a level is passed: the level's tree is complete. */
export function TreeComplete({ level, nextLevel, onNextLevel, onMap }: Props) {
  const { speakLater } = useTTS();

  useEffect(() => {
    playComplete(true);
    const cancel = speakLater("You did it!", 600, { rate: 0.8, pitch: 1.35 });
    const fire = (n: number, spread: number, y: number) =>
      confetti({ particleCount: n, spread, startVelocity: 45, origin: { y }, colors: ["#22c55e", "#f59e0b", "#ec4899", "#e53935", "#fff"] });
    fire(120, 80, 0.6);
    const t = setTimeout(() => fire(140, 120, 0.5), 450);
    return () => {
      cancel();
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const world = worldOf(level);
  // Everyone the child met in this level comes to the party.
  const friends = phases.filter((p) => p.level === level.id).flatMap(getLearnWords);

  return (
    <div className="relative min-h-screen flex flex-col items-center overflow-hidden px-5 pt-7 pb-8 text-center" style={accentVars(world)} data-testid="tree-complete">
      <Scene world={world} hills={false} />

      <div className="relative z-10">
        <p className="mx-auto w-fit rounded-full bg-card px-4 py-1 text-[14px] font-extrabold" style={{ color: world.accentInk, boxShadow: "0 4px 0 #1f2a441f" }}>
          {level.title} concluído
        </p>
        <h1 className="sticker mt-3 text-[40px] leading-[1.05] text-balance" style={{ color: world.accentInk }}>
          Você completou {level.treeArticle} {level.treeName}! 🎉
        </h1>
      </div>

      <div className="relative flex-1 w-full max-w-md min-h-[384px] mt-2">
        <div className="sunburst absolute left-1/2 top-[-60px] size-[480px] -ml-[240px]" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-[86px]"><Ground world={world} /></div>
        <motion.div
          className="absolute left-1/2 bottom-[112px] -ml-[150px]"
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 140, damping: 12 }}
          style={{ transformOrigin: "50% 92%" }}
        >
          <Plant stage={level.phaseIds.length} stages={level.phaseIds.length} kind={level.tree} size={300} face />
        </motion.div>
        <div className="absolute left-0 bottom-[106px]" aria-hidden="true">
          <GroundShadow width={76} />
          <Sprout size={104} mood="love" className="relative animate-hop" />
        </div>
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-center gap-y-0" aria-hidden="true">
          {friends.map((w, i) => (
            <motion.div
              key={w.id}
              className="relative"
              initial={{ y: 40, scale: 0 }}
              animate={{ y: 0, scale: 1 }}
              transition={{ delay: 0.5 + i * 0.07, type: "spring", stiffness: 240, damping: 13 }}
            >
              <WordFigure id={w.id} size={friends.length > 12 ? 48 : 54} className="bob" style={{ animationDelay: `${-i * 0.6}s` }} />
            </motion.div>
          ))}
        </div>
      </div>

      <div className="relative w-full max-w-md space-y-3.5 mt-5">
        {nextLevel && <MainButton onClick={onNextLevel}>Ir para o {nextLevel.title} →</MainButton>}
        <SecondButton onClick={onMap}>Ver {level.treeArticle === "a" ? "minha" : "meu"} {level.treeName}</SecondButton>
      </div>
    </div>
  );
}
