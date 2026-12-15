"use client";

import { useTransition } from "react";
import { moveCharacter } from "./actions";

export function MoveButtons({ id, name, first, last }: { id: string; name: string; first: boolean; last: boolean }) {
  const [pending, start] = useTransition();
  const move = (direction: "up" | "down") => !pending && start(async () => void (await moveCharacter(id, direction)));
  const cls = "grid h-9 w-9 place-items-center rounded-full border-2 border-ink/10 hover:border-ink disabled:opacity-30 disabled:hover:border-ink/10";
  return (
    <div className="flex flex-col gap-1 sm:flex-row" aria-busy={pending}>
      <button type="button" className={cls} disabled={first} aria-disabled={pending} onClick={() => move("up")} aria-label={`Move ${name} up`}>↑</button>
      <button type="button" className={cls} disabled={last} aria-disabled={pending} onClick={() => move("down")} aria-label={`Move ${name} down`}>↓</button>
    </div>
  );
}
