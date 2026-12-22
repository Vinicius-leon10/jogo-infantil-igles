import { ArrowLeft, ArrowRight, Mic, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { Word } from "@/data/content";
import { useTTS } from "@/hooks/useTTS";
import { matchesWord, useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { worldOf } from "@/data/worlds";
import { Emoji } from "./Emoji";
import { Scene } from "./Scene";
import { MainButton, RoundButton, StepBar, accentVars } from "./ui";

type Props = {
  /** Level being played: gives the screen its world. */
  level: number;
  words: Word[];
  onDone: () => void;
  onBack: () => void;
};

type Feedback =
  | { kind: "ok"; heard: string }
  | { kind: "near"; heard: string }
  | { kind: "no-speech" }
  | { kind: "denied" }
  | { kind: "mic" }
  | { kind: "error" }
  | null;

export function LearnScreen({ level, words, onDone, onBack }: Props) {
  const [idx, setIdx] = useState(0);
  const { speak, speakLater, speaking } = useTTS();
  const { supported: micSupported, listening, start, stop } = useSpeechRecognition();
  const [feedback, setFeedback] = useState<Feedback>(null);
  const world = worldOf(level);
  const word = words[idx];
  const isLast = idx === words.length - 1;
  const progress = ((idx + 1) / words.length) * 100;

  useEffect(() => {
    setFeedback(null);
    return speakLater(word.en, 350);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  const handleMic = () => {
    if (listening) {
      stop();
      return;
    }
    setFeedback(null);
    start(
      (heard) => {
        const alts = heard.split(" | ");
        const ok = alts.some((a) => matchesWord(a, word.en));
        setFeedback({ kind: ok ? "ok" : "near", heard: alts[0] ?? "" });
        if (ok) {
          speakLater(word.en, 200);
        }
      },
      (err) => {
        if (err === "not-allowed") setFeedback({ kind: "denied" });
        else if (err === "no-speech") setFeedback({ kind: "no-speech" });
        else if (err === "audio-capture") setFeedback({ kind: "mic" });
        else setFeedback({ kind: "error" });
      },
    );
  };

  return (
    <div className="relative min-h-screen flex flex-col" style={accentVars(world)}>
      <Scene world={world} height="42%" />
      <StepBar onBack={onBack} value={progress} step={idx + 1} total={words.length} />

      <div className="relative flex-1 flex flex-col items-center justify-center px-5 text-center">
        <div key={word.id} className="toy-card w-full max-w-sm px-5 pt-5 pb-6 short:pt-3.5 short:pb-4 animate-pop">
          <div
            className="relative mx-auto aspect-square w-full max-w-[250px] max-h-[34svh] short:max-h-[27svh] rounded-[1.8rem] overflow-hidden flex items-center justify-center"
            style={{ background: `radial-gradient(circle at 50% 42%, #ffffff 0%, ${world.sky[1]} 60%, ${world.sky[0]} 135%)` }}
          >
            <div className="sunburst absolute -inset-1/4" aria-hidden="true" />
            <span className="relative" style={{ fontSize: "min(148px, 18svh)", lineHeight: 1 }}>
              <Emoji char={word.emoji} label={word.en} />
            </span>
          </div>

          <h2 className="mt-4 text-[56px] leading-none font-bold">{word.en}</h2>
          <p className="mt-2 text-xl font-bold" style={{ color: world.accentInk }}>{word.pt}</p>
        </div>

        <div className="mt-6 short:mt-4 flex items-end justify-center gap-7">
          <div className="flex flex-col items-center gap-2.5">
            <button
              onClick={() => speak(word.en)}
              className={`size-[5.2rem] rounded-full flex items-center justify-center text-white border-4 border-white btn-3d btn-3d-blue ${speaking ? "animate-pulse" : ""}`}
              style={{ background: "linear-gradient(180deg, #7cc8ff, #3ba4f5)" }}
              aria-label="Ouvir"
            >
              <Volume2 className="size-9" strokeWidth={2.6} />
            </button>
            <Label>{micSupported ? "Ouvir" : "Toque para ouvir"}</Label>
          </div>

          {micSupported && (
            <div className="flex flex-col items-center gap-2.5">
              <button
                onClick={handleMic}
                className={`size-[5.2rem] rounded-full flex items-center justify-center text-white border-4 border-white btn-3d btn-3d-coral ${listening ? "animate-pulse" : ""}`}
                style={{ background: listening ? "var(--destructive)" : "linear-gradient(180deg, #ff9fae, #ff6b7d)" }}
                aria-label="Falar"
              >
                <Mic className="size-9" strokeWidth={2.6} />
              </button>
              <Label>{listening ? "Ouvindo…" : "Falar"}</Label>
            </div>
          )}
        </div>

        {feedback && (() => {
          const ok = feedback.kind === "ok";
          const messages: Record<typeof feedback.kind, string> = {
            ok: "Perfeito! 🌟",
            near: "Quase! Tente de novo 💪",
            "no-speech": "Não ouvi nada 🤫 Fale mais alto!",
            denied: "Libere o microfone nas permissões 🎤",
            mic: "Microfone indisponível 😕",
            error: "Tente de novo 🎤",
          };
          const heard = "heard" in feedback ? feedback.heard : "";
          return (
            <div
              className="mt-4 px-5 py-2.5 rounded-2xl animate-pop"
              style={{
                background: ok
                  ? "color-mix(in oklab, var(--sprout) 25%, var(--card))"
                  : "color-mix(in oklab, var(--destructive) 20%, var(--card))",
                boxShadow: ok
                  ? "0 0 0 3px var(--sprout)"
                  : "0 0 0 3px var(--destructive)",
              }}
            >
              <p className="text-base font-bold">{messages[feedback.kind]}</p>
              {heard && (
                <p className="text-[13px] text-muted-foreground mt-1">
                  Ouvi: "{heard}"
                </p>
              )}
            </div>
          );
        })()}
      </div>

      <div className="relative w-full max-w-md mx-auto px-5 pb-9 pt-4 short:pb-6 flex items-center gap-3">
        {idx > 0 && (
          <RoundButton onClick={() => setIdx(idx - 1)} aria-label="Palavra anterior" className="!size-14">
            <ArrowLeft className="size-6" strokeWidth={3} />
          </RoundButton>
        )}
        <MainButton onClick={() => (isLast ? onDone() : setIdx(idx + 1))} className="flex-1">
          {isLast ? "Fazer o quiz" : "Próxima"}
          <ArrowRight className="size-6" strokeWidth={3} />
        </MainButton>
      </div>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-card px-3 py-0.5 text-[14px] font-extrabold" aria-hidden="true">
      {children}
    </span>
  );
}
