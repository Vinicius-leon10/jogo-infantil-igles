import { useState } from "react";
import type { ChildProfileInput } from "@/hooks/useChildProfile";
import { worlds } from "@/data/worlds";
import { ProfileFields, type ProfileDraft } from "./ProfileFields";
import { Scene } from "./Scene";
import { Sprout } from "./Sprout";
import { Bubble, MainButton } from "./ui";

type Props = {
  onSave: (input: ChildProfileInput) => Promise<unknown>;
};

export function ChildSetupScreen({ onSave }: Props) {
  const [draft, setDraft] = useState<ProfileDraft>({ name: "", age: 5, sex: null, can_read: null });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { age, sex, can_read } = draft;
  const name = draft.name.trim();
  const valid = name.length >= 1 && name.length <= 30 && sex !== null && can_read !== null && age >= 1 && age <= 18;

  const handleSubmit = async () => {
    if (!valid || sex === null || can_read === null) return;
    setSaving(true);
    setError(null);
    try {
      await onSave({ name, age, sex, can_read });
    } catch {
      setError("Não conseguimos salvar. Tente novamente.");
      setSaving(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <Scene world={worlds[0]} height="300px" />
      <div className="relative mx-auto w-full max-w-md px-4 pt-5 pb-8 flex-1 flex flex-col">
        <div className="flex items-center gap-4 mb-5 pl-1">
          <Sprout size={104} mood="excited" wave className="shrink-0" />
          <Bubble className="flex-1">
            <h1 className="text-xl font-bold leading-tight">Oi! Eu sou o Sprout.</h1>
            <p className="text-[15px] font-semibold text-muted-foreground leading-snug">Quem vai brincar comigo?</p>
          </Bubble>
        </div>

        <div className="toy-card p-5">
          <ProfileFields value={draft} onChange={setDraft} />
          {error && <p className="mt-4 text-sm text-destructive font-semibold">{error}</p>}
        </div>

        <div className="mt-6">
          <MainButton onClick={handleSubmit} disabled={!valid || saving}>
            {saving ? "Salvando..." : "Começar a aventura 🚀"}
          </MainButton>
        </div>
      </div>
    </div>
  );
}
