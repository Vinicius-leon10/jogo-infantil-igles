import { useEffect, useMemo, useState } from "react";
import { X, History, UserCog, ShieldCheck, Star, Volume2 } from "lucide-react";
import { categories, getWord, levels, oneOfEachWord, phases, phaseNumber, type Word } from "@/data/content";
import { learnedWords, worldOf } from "@/data/worlds";
import { useProgress } from "@/hooks/useProgress";
import type { ChildProfile, ChildProfileInput } from "@/hooks/useChildProfile";
import { Emoji } from "./Emoji";
import { Plant } from "./Plant";
import { ProfileFields, type ProfileDraft } from "./ProfileFields";
import { usePageColors } from "./Scene";
import { Sprout } from "./Sprout";
import { MainButton, RoundButton } from "./ui";
import { stopAllSpeech, ttsStatus, useTTS } from "@/hooks/useTTS";
import {
  playVoiceClip,
  setVoiceTakeChoice,
  voiceClipFor,
  voiceClipStatus,
  voiceTakeChoice,
  voiceTakeNote,
  voiceTakes,
} from "@/lib/sound";

/** Calm page for the grown-ups. */
const PAPER = "#eef7ff";

type Tab = "history" | "edit" | "speech";

type Props = {
  profile: ChildProfile;
  onSave: (input: ChildProfileInput) => Promise<unknown>;
  onClose: () => void;
};

export function ParentArea({ profile, onSave, onClose }: Props) {
  // The test version skips the math question so the owner gets straight in.
  const [unlocked, setUnlocked] = useState(__APP_ENV__ === "teste");
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState(false);
  const [tab, setTab] = useState<Tab>("history");
  usePageColors(PAPER, PAPER);

  // Simple parental gate: solve a small math problem
  const challenge = useMemo(() => {
    const a = Math.floor(Math.random() * 6) + 4; // 4..9
    const b = Math.floor(Math.random() * 6) + 4;
    return { a, b, answer: a + b };
  }, []);

  const tryUnlock = () => {
    if (parseInt(pin, 10) === challenge.answer) {
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      style={{ top: "var(--safe-top)", paddingBottom: "var(--safe-bottom)", background: PAPER }}
    >
      <header className="sticky top-0 z-10" style={{ top: 0, background: `linear-gradient(180deg, ${PAPER} 80%, transparent)` }}>
        <div className="mx-auto max-w-md px-4 py-3 flex items-center gap-3">
          <span className="size-11 shrink-0 rounded-2xl flex items-center justify-center" style={{ background: "#dcf7c4" }}>
            <ShieldCheck className="size-6" strokeWidth={2.6} style={{ color: "var(--sprout-ink)" }} />
          </span>
          <h1 className="flex-1 text-[22px] font-bold">Área dos Pais</h1>
          <RoundButton onClick={onClose} aria-label="Fechar">
            <X className="size-6" strokeWidth={3} />
          </RoundButton>
        </div>
      </header>

      <div className="mx-auto max-w-md px-4 pt-2 pb-10">
        {!unlocked ? (
          <div className="toy-card p-6">
            <h2 className="text-xl font-bold mb-2">Confirma que você é adulto</h2>
            <p className="text-sm text-muted-foreground mb-5">
              Quanto é <strong>{challenge.a} + {challenge.b}</strong>?
            </p>
            <input
              type="number"
              inputMode="numeric"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setPinError(false);
              }}
              onKeyDown={(e) => e.key === "Enter" && tryUnlock()}
              placeholder="Resposta"
              aria-label="Resposta"
              className="w-full rounded-2xl px-4 py-3.5 text-lg font-bold outline-none border-[3px] border-transparent focus:border-[color:var(--sprout)] mb-4"
              style={{ background: "#f1f6fc" }}
              autoFocus
            />
            {pinError && (
              <p className="text-sm text-destructive font-semibold mb-3">Resposta errada, tente de novo.</p>
            )}
            <MainButton onClick={tryUnlock}>Entrar</MainButton>
          </div>
        ) : (
          <>
            <div className="flex gap-1.5 mb-5 rounded-3xl bg-card p-1.5" style={{ boxShadow: "0 5px 0 #1f2a4414" }}>
              <TabButton active={tab === "history"} onClick={() => setTab("history")} icon={<History className="size-4" />}>
                Histórico
              </TabButton>
              <TabButton active={tab === "edit"} onClick={() => setTab("edit")} icon={<UserCog className="size-4" />}>
                Cadastro
              </TabButton>
              <TabButton active={tab === "speech"} onClick={() => setTab("speech")} icon={<Volume2 className="size-4" />}>
                Falas
              </TabButton>
            </div>

            {tab === "history" && <HistoryPanel name={profile.name} />}
            {tab === "edit" && <EditPanel profile={profile} onSave={onSave} />}
            {tab === "speech" && (
              <>
                <SoundCheck />
                {__APP_ENV__ === "teste" && <VoicePicker />}
                {__APP_ENV__ === "teste" && <AllWords />}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className="flex-1 rounded-[1.2rem] py-2.5 font-bold text-[15px] flex items-center justify-center gap-1.5 transition-colors"
      style={active ? { background: "var(--sprout)", color: "var(--primary-foreground)" } : { color: "var(--muted-foreground)" }}
    >
      {icon}
      {children}
    </button>
  );
}

function formatDuration(ms?: number): string {
  if (!ms || ms <= 0) return "—";
  const totalSec = Math.round(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  if (min === 0) return `${sec}s`;
  return `${min}m ${sec.toString().padStart(2, "0")}s`;
}

function HistoryPanel({ name }: { name: string }) {
  const { progress } = useProgress();
  const passed = (id: number) => !!progress.phases[id]?.completed;
  const completed = phases.filter((p) => progress.phases[p.id]);
  const totalStars = completed.reduce((sum, p) => sum + (progress.phases[p.id]?.stars ?? 0), 0);
  const totalTimeMs = completed.reduce((sum, p) => sum + (progress.phases[p.id]?.totalDurationMs ?? 0), 0);
  const known = learnedWords(passed);
  const knownCount = oneOfEachWord(known).length;
  const toPractice = Object.entries(progress.wrongWords)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => getWord(id))
    .filter((w): w is Word => !!w)
    .slice(0, 6);

  return (
    <div className="space-y-4">
      {/* What a parent wants to know first: what the child has learned. */}
      <section className="toy-card overflow-hidden">
        <div className="flex items-center gap-3 px-4 pt-4 pb-3" style={{ background: "linear-gradient(180deg, #c5ecff, #e9f8ff)" }}>
          <Sprout size={92} mood={known.length ? "love" : "happy"} className="shrink-0" />
          <div className="min-w-0">
            <p className="text-[15px] font-bold break-words">{name} já aprendeu</p>
            <p className="text-[34px] font-bold leading-none" style={{ fontFamily: "var(--font-display)", color: "var(--sprout-ink)" }}>
              {knownCount} {knownCount === 1 ? "palavra" : "palavras"}
            </p>
            <p className="text-[15px] font-bold">em inglês</p>
          </div>
        </div>
        {known.length > 0 ? (
          <ul className="grid grid-cols-5 gap-x-1 gap-y-2 p-4">
            {known.map((w) => (
              <li key={w.id} className="text-center">
                <span className="text-[34px] leading-none"><Emoji char={w.emoji} /></span>
                <span className="block text-[12px] font-bold truncate">{w.en}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-4 text-[15px] text-muted-foreground">As palavras aparecem aqui assim que a primeira fase for concluída.</p>
        )}
      </section>

      <div className="grid grid-cols-3 gap-3">
        <Stat label={progress.streak === 1 ? "dia seguido" : "dias seguidos"} value={`${progress.streak}`} tint="#ffe9dd" />
        <Stat label="estrelas" value={`${totalStars}`} tint="#fff3cc" />
        <Stat label="de prática" value={formatDuration(totalTimeMs)} tint="#e1f2ff" />
      </div>

      {toPractice.length > 0 && (
        <section className="toy-card p-4">
          <h3 className="text-lg font-bold">Para treinar mais</h3>
          <p className="text-[14px] text-muted-foreground mb-3">As palavras em que {name} mais errou. Que tal falar juntos em casa?</p>
          <ul className="grid grid-cols-3 gap-2">
            {toPractice.map((w) => (
              <li key={w.id} className="rounded-2xl p-2 text-center" style={{ background: "#fff0f2" }}>
                <span className="text-4xl"><Emoji char={w.emoji} /></span>
                <span className="block font-bold leading-tight">{w.en}</span>
                <span className="block text-[12px] text-muted-foreground">{w.pt}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="toy-card p-4">
        <h3 className="text-lg font-bold mb-2">Níveis</h3>
        <ul className="space-y-3">
          {levels.map((l) => {
            const world = worldOf(l);
            const done = l.phaseIds.filter(passed).length;
            return (
              <li key={l.id} className="flex items-center gap-3">
                <span className="size-14 shrink-0 rounded-2xl flex items-end justify-center overflow-hidden" style={{ background: world.sky[1] }}>
                  <Plant stage={Math.max(1, done)} stages={l.phaseIds.length} kind={l.tree} size={54} />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-bold truncate">{l.id}. {l.subtitle}</span>
                    <span className="text-[14px] font-bold text-muted-foreground tabular-nums">{done}/{l.phaseIds.length}</span>
                  </div>
                  <div className="mt-1 h-3 rounded-full overflow-hidden" style={{ background: "var(--muted)" }}>
                    <div className="h-full rounded-full" style={{ width: `${(done / l.phaseIds.length) * 100}%`, background: world.accent }} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="toy-card p-4">
        <h3 className="text-lg font-bold mb-1">Fases jogadas</h3>
        {completed.length === 0 ? (
          <p className="text-[15px] text-muted-foreground">Nenhuma fase concluída ainda.</p>
        ) : (
          <ul className="space-y-2">
            {completed.map((p) => {
              const r = progress.phases[p.id]!;
              return (
                <li key={p.id} className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0">
                  <div className="text-2xl"><Emoji char={p.emoji} /></div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-muted-foreground">Nível {p.level} · Fase {phaseNumber(p.id)}</div>
                    <div className="font-bold truncate">{p.title}</div>
                    <div className="text-[12px] text-muted-foreground mt-0.5">
                      Último: {formatDuration(r.lastDurationMs)}
                      {r.bestDurationMs ? ` · Melhor: ${formatDuration(r.bestDurationMs)}` : ""}
                      {r.attempts ? ` · ${r.attempts}x` : ""}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex gap-0.5 justify-end mb-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className="size-3.5"
                          style={{
                            color: s <= r.stars ? "var(--amber)" : "var(--muted)",
                            fill: s <= r.stars ? "currentColor" : "none",
                          }}
                        />
                      ))}
                    </div>
                    <div className="text-xs text-muted-foreground">{r.bestScore}%</div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, tint }: { label: string; value: string; tint: string }) {
  return (
    <div className="rounded-3xl px-2 py-3 text-center" style={{ background: tint }}>
      <div className="text-[22px] font-bold leading-tight whitespace-nowrap" style={{ fontFamily: "var(--font-display)" }}>{value}</div>
      <div className="text-[13px] font-bold text-muted-foreground leading-tight">{label}</div>
    </div>
  );
}

function EditPanel({
  profile,
  onSave,
}: {
  profile: ChildProfile;
  onSave: (input: ChildProfileInput) => Promise<unknown>;
}) {
  const [draft, setDraft] = useState<ProfileDraft>({
    name: profile.name,
    age: profile.age,
    sex: profile.sex,
    can_read: profile.can_read,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const name = draft.name.trim();
  const valid = name.length >= 1 && name.length <= 30;

  const submit = async () => {
    const { age, sex, can_read } = draft;
    if (!valid || sex === null || can_read === null) return;
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await onSave({ name, age, sex, can_read });
      setSaved(true);
    } catch {
      setError("Não conseguimos salvar. Tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="toy-card p-5">
      <ProfileFields
        value={draft}
        onChange={(next) => {
          setDraft(next);
          setSaved(false);
        }}
      />
      {error && <p className="mt-4 text-[15px] text-destructive font-semibold">{error}</p>}
      {saved && <p className="mt-4 text-[15px] font-bold" style={{ color: "var(--sprout-ink)" }}>Salvo! ✅</p>}
      <div className="mt-5">
        <MainButton onClick={submit} disabled={!valid || saving} style={{ boxShadow: "0 0 0 1px #1f2a4414, 0 6px 0 var(--edge-green)" }}>
          {saving ? "Salvando..." : "Salvar alterações"}
        </MainButton>
      </div>
    </div>
  );
}

/** Test version only: every word that has a recording, to hear each one without playing the phases. */

/**
 * Test version only: new recordings (scripts/make-voices.mjs --takes) next to the current one.
 * The owner listens, picks one per word (kept on this phone, and the app uses it right away),
 * and sends the summary so the pick can be made permanent.
 */
function VoicePicker() {
  const takes = voiceTakes();
  const words = categories.flatMap((c) => c.words).filter((w) => takes[w.id]);
  const [choice, setChoice] = useState(() => Object.fromEntries(words.map((w) => [w.id, voiceTakeChoice(w.id)])));
  const [playing, setPlaying] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  if (!words.length)
    return (
      <div className="mt-6 toy-card p-4" data-testid="voice-picker">
        <h3 className="font-bold text-lg mb-1">Escolher vozes</h3>
        <p className="text-xs text-muted-foreground">
          Nenhuma voz em avaliação agora. Quando quiser trocar o áudio de uma palavra, peça versões novas no Claude.
        </p>
      </div>
    );

  const play = (id: string, take: string | null) => {
    const key = `${id}-${take ?? "atual"}`;
    stopAllSpeech();
    setPlaying(key);
    void playVoiceClip(id, () => setPlaying((p) => (p === key ? null : p)), take).then(
      (ok) => ok || setPlaying((p) => (p === key ? null : p)),
    );
  };
  const pick = (id: string, take: string | null) => {
    setVoiceTakeChoice(id, take);
    setChoice((c) => ({ ...c, [id]: take }));
  };
  const summary = words.map((w) => `${w.en}: ${choice[w.id]?.toUpperCase() ?? "atual"}`).join(", ");
  const label = (take: string | null) => (take ? take.toUpperCase() : "Atual");

  return (
    <div className="mt-6 toy-card p-4" data-testid="voice-picker">
      <h3 className="font-bold text-lg mb-1">Escolher vozes</h3>
      <p className="text-xs text-muted-foreground mb-3">
        Toque para ouvir o áudio atual e as gravações novas. Marque a que ficou melhor: o app de teste passa a usar
        essa na hora. Depois me mande o resumo lá embaixo.
      </p>
      <div className="space-y-3">
        {words.map((w) => {
          const options = [null, ...takes[w.id]];
          return (
            <div key={w.id} data-word={w.id} data-testid="voice-word" className="rounded-2xl bg-background p-3">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl"><Emoji char={w.emoji} label={w.en} /></span>
                <span className="font-bold">{w.en}</span>
                <span className="text-xs text-muted-foreground">{w.pt}</span>
              </div>
              <p className="text-[11px] text-muted-foreground mb-2">
                {takes[w.id]
                  .filter((t) => voiceTakeNote(w.id, t))
                  .map((t) => `${t.toUpperCase()}: ${voiceTakeNote(w.id, t)}`)
                  .join(" · ")}
              </p>
              <div className="grid grid-cols-4 gap-2">
                {options.map((t) => {
                  const key = `${w.id}-${t ?? "atual"}`;
                  const chosen = (choice[w.id] ?? null) === t;
                  return (
                    <div key={key} className="flex flex-col items-center gap-1.5">
                      <button
                        onClick={() => play(w.id, t)}
                        aria-label={`${w.en}, versão ${label(t)}`}
                        className="w-full rounded-2xl py-2.5 text-sm font-extrabold bg-card btn-3d btn-3d-soft"
                        style={playing === key ? { boxShadow: "0 0 0 2px var(--sprout), 0 6px 0 var(--edge-soft)" } : undefined}
                      >
                        ▶ {label(t)}
                      </button>
                      <label className="flex items-center gap-1 text-[11px] font-semibold cursor-pointer">
                        <input
                          type="radio"
                          name={`voice-${w.id}`}
                          checked={chosen}
                          onChange={() => pick(w.id, t)}
                          aria-label={`Usar ${label(t)}`}
                          className="accent-[var(--sprout)]"
                        />
                        usar
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-3 rounded-2xl bg-background p-3">
        <div className="text-xs font-bold mb-1">Resumo para me mandar</div>
        <p className="text-sm select-all break-words" data-testid="voice-summary">{summary}</p>
        <button
          onClick={() =>
            navigator.clipboard?.writeText(summary).then(
              () => setCopied(true),
              () => setCopied(false),
            )
          }
          className="mt-2 w-full rounded-2xl py-2.5 text-sm font-bold btn-3d btn-3d-soft bg-card"
        >
          {copied ? "Copiado ✓" : "Copiar resumo"}
        </button>
      </div>
    </div>
  );
}

function AllWords() {
  const { speak } = useTTS();
  const [playing, setPlaying] = useState<string | null>(null);
  const words = categories.flatMap((c) => c.words).filter((w) => voiceClipFor(w.en));
  return (
    <div className="mt-6 toy-card p-4">
      <h3 className="font-bold text-lg mb-1">Ouvir todas as palavras</h3>
      <p className="text-xs text-muted-foreground mb-3">Toque numa figura para ouvir o áudio gravado.</p>
      <div className="grid grid-cols-3 gap-2" data-testid="all-words">
        {words.map((w) => (
          <button
            key={w.id}
            onClick={() => {
              setPlaying(w.id);
              speak(w.en, { onDone: () => setPlaying((p) => (p === w.id ? null : p)) });
            }}
            aria-label={`Ouvir ${w.en}`}
            className="rounded-2xl p-2 text-center btn-3d btn-3d-soft bg-background"
            style={playing === w.id ? { boxShadow: "0 0 0 2px var(--sprout), 0 6px 0 var(--edge-soft)" } : undefined}
          >
            <div className="text-4xl"><Emoji char={w.emoji} label={w.en} /></div>
            <div className="text-sm font-bold">{w.en}</div>
            <div className="text-[10px] text-muted-foreground">{w.pt}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

/** "Testar voz": speaks a sentence and shows what the phone reported, to diagnose silent audio. */
function SoundCheck() {
  const { speak } = useTTS();
  const [status, setStatus] = useState(ttsStatus);
  const [clip, setClip] = useState(voiceClipStatus);
  useEffect(() => {
    const t = setInterval(() => {
      setStatus(ttsStatus());
      setClip(voiceClipStatus());
    }, 500);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="toy-card p-4" data-testid="sound-check">
      <h3 className="font-bold text-lg mb-3">Teste de som</h3>
      <button
        onClick={() => speak("Hello! Dog, cat, one, two, three.")}
        className="w-full rounded-2xl py-3 font-bold btn-3d"
        style={{ background: "var(--sprout)", color: "var(--primary-foreground)" }}
      >
        🔊 Testar voz
      </button>
      <button
        onClick={() => speak("Dog")}
        className="mt-3.5 mb-5 w-full rounded-2xl py-3 font-bold btn-3d btn-3d-soft bg-background"
      >
        🐶 Testar áudio gravado
      </button>
      <dl className="mt-3 text-[13px] grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        <dt className="text-muted-foreground">Áudios gravados</dt>
        <dd>{clip.count}</dd>
        <dt className="text-muted-foreground">Último áudio</dt>
        <dd className="break-words" data-testid="clip-status">{clip.lastEvent}</dd>
        <dt className="text-muted-foreground">Som do app</dt>
        <dd>{clip.audio}</dd>
        <dt className="text-muted-foreground">Voz no aparelho</dt>
        <dd>{status.supported ? "sim" : "não"}</dd>
        <dt className="text-muted-foreground">Vozes em inglês</dt>
        <dd>{status.englishVoices}</dd>
        <dt className="text-muted-foreground">Voz escolhida</dt>
        <dd className="truncate">{status.voice}</dd>
        <dt className="text-muted-foreground">Última fala</dt>
        <dd className="break-words">{status.lastEvent}</dd>
      </dl>
      {status.names.length > 0 && (
        <details className="mt-3 text-xs">
          <summary className="font-semibold cursor-pointer">Vozes em inglês que o aparelho liberou para o app</summary>
          <ul className="mt-2 space-y-0.5 text-muted-foreground" data-testid="voice-list">
            {status.names.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
