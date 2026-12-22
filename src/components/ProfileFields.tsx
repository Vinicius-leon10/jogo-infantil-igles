/** The child's details, shared by the first-run setup and the parents' area. */
export type ProfileDraft = { name: string; age: number; sex: "boy" | "girl" | null; can_read: boolean | null };

type Props = {
  value: ProfileDraft;
  onChange: (next: ProfileDraft) => void;
};

export function ProfileFields({ value, onChange }: Props) {
  const set = (part: Partial<ProfileDraft>) => onChange({ ...value, ...part });
  return (
    <div className="space-y-5">
      <Field label="Nome da criança">
        <input
          type="text"
          value={value.name}
          onChange={(e) => set({ name: e.target.value })}
          maxLength={30}
          placeholder="Ex.: Lia"
          aria-label="Nome da criança"
          className="w-full rounded-2xl px-4 py-3.5 text-lg font-bold outline-none border-[3px] border-transparent focus:border-[color:var(--sprout)]"
          style={{ caretColor: "var(--sprout)", background: "#f1f6fc" }}
        />
      </Field>

      <Field label="Idade" extra={`${value.age} ${value.age === 1 ? "ano" : "anos"}`}>
        <input
          type="range"
          min={1}
          max={12}
          value={value.age}
          onChange={(e) => set({ age: Number(e.target.value) })}
          aria-label="Idade"
          className="chunky-range"
          style={{ "--fill": `${((value.age - 1) / 11) * 100}%` } as React.CSSProperties}
        />
      </Field>

      <Field label="Quem é o brotinho?">
        <div className="grid grid-cols-2 gap-3">
          <Choice active={value.sex === "boy"} onClick={() => set({ sex: "boy" })} emoji="👦" label="Menino" tint="#dff1ff" />
          <Choice active={value.sex === "girl"} onClick={() => set({ sex: "girl" })} emoji="👧" label="Menina" tint="#ffe4ee" />
        </div>
      </Field>

      <Field label="Já sabe ler?">
        <div className="grid grid-cols-2 gap-3">
          <Choice active={value.can_read === true} onClick={() => set({ can_read: true })} emoji="📖" label="Sim, já leio" tint="#fff0c9" />
          <Choice active={value.can_read === false} onClick={() => set({ can_read: false })} emoji="🎧" label="Ainda não" tint="#eee6ff" />
        </div>
        <p className="text-[13px] text-muted-foreground mt-3">Se ainda não lê, os exercícios mostram só imagem e som.</p>
      </Field>
    </div>
  );
}

function Field({ label, extra, children }: { label: string; extra?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <span className="font-bold" style={{ fontFamily: "var(--font-display)" }}>{label}</span>
        {extra && <span className="font-extrabold" style={{ color: "var(--sprout-ink)" }}>{extra}</span>}
      </div>
      {children}
    </div>
  );
}

function Choice({ active, onClick, emoji, label, tint }: { active: boolean; onClick: () => void; emoji: string; label: string; tint: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="relative rounded-3xl p-3 text-center btn-3d btn-3d-soft"
      style={{
        background: tint,
        boxShadow: active ? "0 0 0 4px var(--sprout), 0 6px 0 4px var(--edge-green)" : undefined,
      }}
    >
      <span className="block text-4xl leading-tight">{emoji}</span>
      <span className="block text-[15px] font-bold">{label}</span>
      {active && (
        <span
          className="absolute -top-2.5 -right-2 size-8 rounded-full flex items-center justify-center text-base font-extrabold border-[3px] border-white animate-pop"
          style={{ background: "var(--sprout)", color: "var(--primary-foreground)" }}
          aria-hidden="true"
        >
          ✓
        </span>
      )}
    </button>
  );
}
