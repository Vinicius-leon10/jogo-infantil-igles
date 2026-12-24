import { useEffect, useMemo, useRef, useState } from "react";
import { oneOfEachWord, type Word } from "@/data/content";
import { useTTS } from "@/hooks/useTTS";
import { Sprout } from "./Sprout";
import { worldOf } from "@/data/worlds";
import { Emoji } from "./Emoji";
import { Scene } from "./Scene";
import { BackButton, MainButton, SecondButton, accentVars } from "./ui";
import { playCorrect } from "@/lib/sound";

type Props = {
  /** Level being played: gives the screen its world. */
  level: number;
  words: Word[]; // 4–6 words ideal
  onDone: () => void;
  onBack: () => void;
};

type Card = {
  key: string;
  word: Word;
  face: "emoji" | "label";
};

function shuffle<T>(a: T[]): T[] {
  return [...a].sort(() => Math.random() - 0.5);
}

export function MemoryGame({ level, words, onDone, onBack }: Props) {
  const { speak, speakLater } = useTTS();
  const pairs = useMemo(() => oneOfEachWord(words).slice(0, 6), [words]);

  const initialCards: Card[] = useMemo(
    () =>
      shuffle(
        pairs.flatMap((w) => [
          { key: `${w.id}-e`, word: w, face: "emoji" as const },
          { key: `${w.id}-l`, word: w, face: "label" as const },
        ]),
      ),
    [pairs],
  );

  const [cards, setCards] = useState(initialCards);
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const cancelPairWord = useRef<(() => void) | null>(null);
  useEffect(() => () => cancelPairWord.current?.(), []);
  const [moves, setMoves] = useState(0);
  const allMatched = matched.size === pairs.length;

  useEffect(() => {
    if (flipped.length !== 2) return;
    const [a, b] = flipped.map((k) => cards.find((c) => c.key === k)!);
    if (a.word.id === b.word.id) {
      setTimeout(() => {
        setMatched((m) => new Set(m).add(a.word.id));
        setFlipped([]);
        playCorrect();
        cancelPairWord.current = speakLater(a.word.en, 300);
      }, 350);
    } else {
      setTimeout(() => setFlipped([]), 800);
    }
    setMoves((m) => m + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flipped]);

  const handleFlip = (k: string) => {
    // A newly flipped card speaks its own word; drop any pending "pair found" word.
    cancelPairWord.current?.();
    cancelPairWord.current = null;
    if (flipped.length >= 2) return;
    if (flipped.includes(k)) return;
    const card = cards.find((c) => c.key === k)!;
    if (matched.has(card.word.id)) return;
    speak(card.word.en);
    setFlipped((f) => [...f, k]);
  };

  const world = worldOf(level);
  return (
    <div className="relative min-h-screen flex flex-col" style={accentVars(world)}>
      <Scene world={world} height="40%" />
      <header className="relative mx-auto w-full max-w-md px-4 py-3 flex items-center gap-3">
        <BackButton onClick={onBack} />
        <div className="flex-1 text-center">
          <div className="inline-block rounded-2xl bg-card px-5 py-1.5" style={{ boxShadow: "0 4px 0 #1f2a441f" }}>
            <h1 className="text-lg font-bold leading-tight">Jogo da Memória</h1>
            <p className="text-[13px] font-bold text-muted-foreground tabular-nums">
              {matched.size}/{pairs.length} pares · {moves} jogadas
            </p>
          </div>
        </div>
        <div className="size-11" />
      </header>

      <div className="relative flex-1 flex flex-col items-center justify-center px-4">
        <div className="grid grid-cols-3 gap-3 w-full max-w-md" style={{ perspective: 900 }}>
          {cards.map((c) => {
            const isMatched = matched.has(c.word.id);
            const isFlipped = flipped.includes(c.key) || isMatched;
            return (
              <button
                key={c.key}
                data-word={c.word.id}
                onClick={() => handleFlip(c.key)}
                className="aspect-square rounded-[1.6rem] border-4 border-white flex items-center justify-center text-center font-bold btn-3d"
                style={{
                  background: isMatched ? "#dcf7c4" : isFlipped ? "#fff" : `linear-gradient(180deg, ${world.accentLight}, ${world.accent})`,
                  borderColor: isMatched ? "var(--sprout)" : "#fff",
                  "--edge": isMatched ? "var(--edge-green)" : isFlipped ? "var(--edge-soft)" : world.accentEdge,
                } as React.CSSProperties}
              >
                {isFlipped ? (
                  <span key="face" className="flip-in" style={{ fontSize: "min(66px, 9svh)", lineHeight: 1 }}><Emoji char={c.word.emoji} label={c.word.en} /></span>
                ) : (
                  <CardBack />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative px-5 pb-9 pt-4">
        {allMatched ? (
          <div className="flex flex-col items-center gap-2 animate-pop">
            <Sprout size={104} mood="love" className="animate-hop" />
            <p className="sticker text-3xl mb-2" style={{ color: "var(--sprout-ink)" }}>Mandou bem!</p>
            <MainButton onClick={onDone}>Continuar</MainButton>
          </div>
        ) : (
          <SecondButton onClick={onDone}>Pular mini-jogo</SecondButton>
        )}
      </div>
    </div>
  );
}

/** Back of the cards: the sprout's two leaves. */
function CardBack() {
  return (
    <svg viewBox="0 0 60 60" className="w-3/5" aria-hidden="true">
      <path d="M30 50 V30" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M30 34 C14 36 6 24 8 13 C22 11 31 20 30 34Z" fill="#fff" />
      <path d="M30 34 C29 18 40 8 53 11 C54 25 44 35 30 34Z" fill="#fff" opacity="0.85" />
    </svg>
  );
}
