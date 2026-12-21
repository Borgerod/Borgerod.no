"use client";
import modes from "@/data/modes.json";
import { setMode, useMode } from "@/lib/Providers";
import ChipButton from "../base.components/ChipButton";

/* Development only (rendered by layout.tsx): steps through the modes in src/data/modes.json. */
export default function ModeSwitch() {
  const mode = useMode();
  const next =
    modes.modes[(modes.modes.indexOf(mode) + 1) % modes.modes.length];

  return (
    <ChipButton
      id="mode-switch dev-mode-switch"
      onClick={() => setMode(next.id)}
      className="fixed right-4 bottom-4 z-50 bg-white!"
    >
      {mode.id}
    </ChipButton>
  );
}
