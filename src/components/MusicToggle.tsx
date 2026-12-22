import { Music, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import { isMusicEnabled, onMusicEnabledChange, setMusicEnabled } from "@/lib/sound";

function useMusicEnabled() {
  const [on, setOn] = useState(isMusicEnabled);
  useEffect(() => onMusicEnabledChange(setOn), []);
  return on;
}

/** Round on/off button for the background music, always within reach at the top of the menus. */
export function MusicButton() {
  const on = useMusicEnabled();
  return (
    <button
      onClick={() => setMusicEnabled(!on)}
      role="switch"
      aria-checked={on}
      aria-label="Música de fundo"
      className={`size-11 shrink-0 rounded-full flex items-center justify-center btn-3d ${on ? "" : "btn-3d-soft bg-card"}`}
      style={on ? { background: "linear-gradient(180deg, var(--sprout-glow), var(--sprout))" } : undefined}
    >
      {on ? (
        <Music className="size-5" strokeWidth={3} style={{ color: "var(--primary-foreground)" }} />
      ) : (
        <VolumeX className="size-5 text-muted-foreground" strokeWidth={2.5} />
      )}
    </button>
  );
}
