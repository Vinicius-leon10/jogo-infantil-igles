import { Check, Volume2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { oneOfEachWord, type Word } from "@/data/content";
import { useTTS } from "@/hooks/useTTS";
import { Sprout } from "./Sprout";
import { worldOf } from "@/data/worlds";
import { Emoji } from "./Emoji";
import { Scene } from "./Scene";
import { Bubble, MainButton, StepBar, accentVars } from "./ui";
import { playCorrect, playWrong } from "@/lib/sound";
import { scoreFor } from "@/lib/scoring";

type Props = {
  /** Level being played: gives the screen its world. */
  level: number;
  pool: Word[];
  questions: Word[];
  onFinish: (score: number, wrongIds: string[], correctIds: string[]) => void;
  onBack: () => void;
  canRead?: boolean;
};

type Q = {
  word: Word;
  options: Word[];
  mode: "audio" | "emoji" | "translate";
};

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

// Soft colour of each option, so a child who can't read can also say "the pink one".
const TINTS = ["#ffe6ef", "#fff3cc", "#e1f2ff", "#ebe5ff"];
const CHEERS = ["Isso mesmo!", "Muito bem!", "Arrasou!", "Que legal!"];

export function QuizScreen({ level, pool, questions, onFinish, onBack, canRead = true }: Props) {
  const { speak, speakLater, stop } = useTTS();
  // Delayed "say the word" after a right answer; must never leak into the next question.
  const sayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const readyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // "Continuar" waits for the right word to be said, so tapping it never cuts the word off.
  const [ready, setReady] = useState(false);
  const cancelSay = () => {
    if (sayTimer.current) clearTimeout(sayTimer.current);
    if (readyTimer.current) clearTimeout(readyTimer.current);
    sayTimer.current = readyTimer.current = null;
    stop();
  };
  useEffect(() => cancelSay, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [shake, setShake] = useState(false);
  const [mood, setMood] = useState<"happy" | "excited" | "love" | "wink">("happy");
  const wrongIdsRef = useRef<string[]>([]);
  const correctIdsRef = useRef<string[]>([]);

  const qs: Q[] = useMemo(() => {
    return questions.map((w, i) => {
      const distractors = oneOfEachWord(shuffle(pool.filter((p) => p.en !== w.en))).slice(0, 3);
      const options = shuffle([w, ...distractors]);
      const mode: Q["mode"] = canRead
        ? i % 3 === 0
          ? "audio"
          : i % 3 === 1
            ? "emoji"
            : "translate"
        : "audio";
      return { word: w, options, mode };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const idxRef = useRef(idx);
  idxRef.current = idx;

  const q = qs[idx];
  const isLast = idx === qs.length - 1;
  const progress = ((idx + (picked ? 1 : 0)) / qs.length) * 100;

  useEffect(() => {
    if (q?.mode === "audio") {
      return speakLater(q.word.en, 400);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  const handlePick = (optionId: string) => {
    if (picked) return;
    setPicked(optionId);
    const ok = optionId === q.word.id;
    if (ok) {
      setCorrect((c) => c + 1);
      correctIdsRef.current.push(q.word.id);
      setMood("excited");
      playCorrect();
      const word = q.word.en;
      const question = idx;
      const showContinue = () => question === idxRef.current && setReady(true);
      sayTimer.current = setTimeout(() => speak(word, { onDone: showContinue }), 550);
      readyTimer.current = setTimeout(showContinue, 2500); // in case the phone never reports the end
    } else {
      wrongIdsRef.current.push(q.word.id);
      setReady(true);
      setMood("wink");
      playWrong();
      setShake(true);
      setTimeout(() => setShake(false), 350);
    }
  };

  const handleNext = () => {
    cancelSay();
    setReady(false);
    setPicked(null);
    setMood("happy");
    if (isLast) {
      const score = scoreFor(correct, qs.length);
      onFinish(score, wrongIdsRef.current, correctIdsRef.current);
    } else {
      setIdx(idx + 1);
    }
  };

  if (!q) return null;

  const world = worldOf(level);
  const right = picked === q.word.id;

  return (
    <div
      className={`relative min-h-screen flex flex-col ${shake ? "animate-shake" : ""}`}
      style={accentVars(world)}
      data-testid="quiz"
      data-answer={q.word.id}
      data-mode={q.mode}
    >
      <Scene world={world} height="34%" />
      <StepBar onBack={onBack} value={progress} step={idx + 1} total={qs.length} />

      <div className="relative flex-1 flex flex-col items-center justify-center w-full max-w-md mx-auto px-5">
        {/* The sprout asks the question */}
        <div className="flex items-center gap-3 self-start">
          <Sprout
            size={84}
            mood={mood}
            className={`shrink-0 ${picked ? (mood === "excited" ? "animate-hop" : "animate-shake") : "animate-float"}`}
          />
          <Bubble>
            <p className="text-xl font-bold leading-tight" style={{ fontFamily: "var(--font-display)" }}>
              {q.mode === "audio" ? "Ouça e escolha" : q.mode === "emoji" ? "Qual a palavra?" : "Qual o significado?"}
            </p>
          </Bubble>
        </div>

        <div className="my-4 short:my-2.5 flex items-center justify-center" style={{ minHeight: "min(132px, 15svh)" }}>
          {q.mode === "audio" && (
            <button
              onClick={() => speak(q.word.en)}
              className="size-[7.2rem] short:size-[5.4rem] rounded-full flex items-center justify-center text-white border-[5px] border-white btn-3d btn-3d-blue"
              style={{ background: "linear-gradient(180deg, #7cc8ff, #3ba4f5)" }}
              aria-label="Ouvir novamente"
            >
              <Volume2 className="size-14 short:size-11" strokeWidth={2.5} />
            </button>
          )}

          {q.mode === "emoji" && (
            <div className="toy-card px-5 py-3 animate-pop" style={{ fontSize: "min(104px, 14svh)", lineHeight: 1 }}>
              <Emoji char={q.word.emoji} />
            </div>
          )}

          {q.mode === "translate" && (
            <div className="toy-card px-8 py-4 short:py-2 text-center animate-pop">
              <p className="text-[14px] font-bold text-muted-foreground">Em português:</p>
              <h2 className="text-[42px] short:text-[32px] leading-tight font-bold" style={{ color: world.accentInk }}>{q.word.pt}</h2>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3.5 w-full">
          {q.options.map((opt, i) => {
            const isPicked = picked === opt.id;
            const isCorrect = opt.id === q.word.id;
            const showResult = picked !== null;
            const mark = showResult && isCorrect ? "right" : showResult && isPicked ? "wrong" : null;

            return (
              <button
                key={opt.id}
                data-word={opt.id}
                onClick={() => handlePick(opt.id)}
                disabled={!!picked}
                className={`relative rounded-[1.7rem] border-4 px-2 py-2.5 text-center transition-all btn-3d btn-3d-soft ${mark === "right" ? "animate-pop" : ""}`}
                style={{
                  background: mark === "right" ? "#dcf7c4" : mark === "wrong" ? "#ffd9d9" : showResult ? "#eef3f8" : TINTS[i % TINTS.length],
                  borderColor: mark === "right" ? "var(--sprout)" : mark === "wrong" ? "var(--destructive)" : "#fff",
                  color: showResult && !mark ? "#8a99ae" : undefined,
                  ...(mark === "right" && { "--edge": "var(--edge-green)" }),
                  ...(mark === "wrong" && { "--edge": "var(--edge-coral)" }),
                } as React.CSSProperties}
              >
                {q.mode === "emoji" ? (
                  <div className="text-2xl font-bold py-4" style={{ fontFamily: "var(--font-display)" }}>{opt.en}</div>
                ) : canRead ? (
                  <>
                    <div style={{ fontSize: "min(62px, 7.6svh)", lineHeight: 1.1, opacity: showResult && !mark ? 0.4 : 1 }}><Emoji char={opt.emoji} /></div>
                    <div className="text-xl font-bold leading-tight" style={{ fontFamily: "var(--font-display)" }}>{opt.en}</div>
                  </>
                ) : (
                  <div className="py-1" style={{ fontSize: "min(84px, 11svh)", lineHeight: 1.1, opacity: showResult && !mark ? 0.4 : 1 }}><Emoji char={opt.emoji} /></div>
                )}
                {mark && (
                  <span
                    className="absolute -top-3 -right-2 size-9 rounded-full flex items-center justify-center border-[3px] border-white"
                    style={{ background: mark === "right" ? "var(--sprout)" : "var(--destructive)" }}
                  >
                    {mark === "right" ? (
                      <Check className="size-5" strokeWidth={4} style={{ color: "var(--primary-foreground)" }} />
                    ) : (
                      <X className="size-5 text-white" strokeWidth={4} />
                    )}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative w-full max-w-md mx-auto px-5 pb-8 pt-3 min-h-[148px] short:pb-5 short:pt-2 short:min-h-[128px]">
        {picked && (
          <p className="sticker text-center text-[28px] short:text-[23px] leading-tight mb-2 short:mb-1 animate-pop" style={{ color: right ? "var(--sprout-ink)" : "#d63a4a" }}>
            {right ? CHEERS[idx % CHEERS.length] : `Quase! É ${q.word.en}`}
          </p>
        )}
        {picked && ready && (
          <MainButton onClick={handleNext} className="animate-pop">
            {isLast ? "Ver resultado" : "Continuar"}
          </MainButton>
        )}
      </div>
    </div>
  );
}
