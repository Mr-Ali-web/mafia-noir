"use client";

import { CHARACTERS, type CharacterId } from "@/lib/game/characters";
import { CharacterPortrait } from "@/components/character-portrait";

export function CharacterPicker({
  value,
  onChange,
  label = "Personaj tanlash",
  compact = false,
}: {
  value: CharacterId;
  onChange: (id: CharacterId) => void;
  label?: string;
  compact?: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid grid-cols-3 gap-2 sm:grid-cols-6"
    >
      {CHARACTERS.map((character) => {
        const active = character.id === value;
        return (
          <button
            key={character.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(character.id)}
            className={`flex flex-col items-center gap-2 rounded-xl border p-2 transition-colors ${
              active
                ? "border-[rgba(255,77,109,0.7)] bg-[rgba(255,77,109,0.1)]"
                : "border-[rgba(245,240,232,0.1)] bg-[rgba(245,240,232,0.02)] hover:border-[rgba(245,240,232,0.28)]"
            }`}
          >
            <CharacterPortrait character={character.id} size={compact ? 34 : 40} muted={!active} />
            <span className="w-full truncate text-center text-[10.5px] leading-tight text-muted">
              {character.shortName}
            </span>
          </button>
        );
      })}
    </div>
  );
}
