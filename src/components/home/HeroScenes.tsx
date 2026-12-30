"use client";

import Image from "next/image";
import { useState } from "react";
import { HeroBlinks } from "./HeroBlinks";
import { PugArm } from "./PugArm";

// All the pictures are the same size, so the characters line up with every scene.
const SHAPE = { width: 2738, height: 1207, sizes: "100vw", quality: 92, alt: "" } as const;
const LAYER = "absolute inset-0 h-full w-full";

/**
 * The characters stay still while the street, beach and moon fade into each other behind them.
 * The street is always there at the bottom; the beach and moon fade in over it (`hero-beach` and
 * `hero-moon` in globals.css hold the timing). It waits for both to load, so it never fades to a
 * half-loaded picture. The characters blink now and then (`HeroBlinks`)
 * and the pug waves (`PugArm`). People who ask for reduced
 * motion just see the street, with no blinking or waving.
 */
export function HeroScenes() {
  const [beach, setBeach] = useState(false);
  const [moon, setMoon] = useState(false);
  const [characters, setCharacters] = useState(false);
  const playing = beach && moon;
  return (
    <div className="relative w-full shrink-0">
      <Image {...SHAPE} src="/home/scenes/street-scene.jpg" alt="" priority className="block h-auto w-full" />
      <Image {...SHAPE} src="/home/scenes/beach-scene.jpg" alt="" loading="eager" fetchPriority="low" onLoad={() => setBeach(true)} className={`${LAYER} opacity-0 ${playing ? "hero-beach" : ""}`} />
      <Image {...SHAPE} src="/home/scenes/moon-scene.jpg" alt="" loading="eager" fetchPriority="low" onLoad={() => setMoon(true)} className={`${LAYER} opacity-0 ${playing ? "hero-moon" : ""}`} />
      <Image {...SHAPE} src="/home/scenes/characters-base.png" alt="" priority onLoad={() => setCharacters(true)} className={LAYER} />
      <PugArm />
      {characters && <HeroBlinks />}
    </div>
  );
}
