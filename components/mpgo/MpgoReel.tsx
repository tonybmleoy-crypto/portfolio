"use client";

import Image from "next/image";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { typograph } from "@/lib/typography";
import { Critter } from "./AgentPipeline";

/**
 * MPGO reel: cards of the kit on a wheel that turns one card at a time; the
 * card that lands on top lifts.
 *
 * Everything is laid out in a 656 x 437 design box and sized in cqw, so it
 * scales with the column without measuring anything in JS.
 */

const BOX_W = 656;
const u = (n: number) => `${((n / BOX_W) * 100).toFixed(3)}cqw`;

const SLOTS = 20; // cards around the whole wheel
const STEP = 360 / SLOTS; // degrees between cards
const R = 520; // wheel radius, design px
const CX = BOX_W / 2;
const CY = 176 + R; // the top card's centre sits at y 176
const CARD_W = 150;
const CARD_H = 200;
const TICK = 1700; // ms between turns
// In the mix variant a card that reaches the top flips this far ahead. With eleven
// cards in view (five each side plus the top) every visible face is unique.
const AHEAD = 11;

type Face = { key: string; node?: ReactNode };

// Only the kit itself: screens and components, exported from Figma at 3x.
const KIT: Face[] = [
  { key: "state-connect" },
  { key: "buttons" },
  { key: "state-error" },
  { key: "tag" },
  { key: "state-empty" },
  { key: "cells" },
  { key: "state-offline" },
  { key: "option" },
  { key: "state-done" },
  { key: "icons" },
  { key: "state-notfound" },
  { key: "timer" },
  { key: "state-noaccess" },
];

const card = "absolute inset-0 overflow-hidden rounded-[1.6cqw] shadow-card";
const big = (n: string) => (
  <span className="font-medium leading-none tracking-[-0.04em]" style={{ fontSize: u(46) }}>
    {n}
  </span>
);
const small = (t: string) => (
  <span className="font-medium" style={{ fontSize: u(13), lineHeight: u(17) }}>
    {typograph(t, "ru")}
  </span>
);
const fact = (key: string, tone: string, top: string, bottom: ReactNode): Face => ({
  key,
  node: (
    <div className={`${card} flex flex-col justify-between ${tone}`} style={{ padding: u(14) }}>
      {small(top)}
      {bottom}
    </div>
  ),
});
const phrase = (t: string, size: number) => (
  <span className="font-medium leading-tight tracking-[-0.02em]" style={{ fontSize: u(size) }}>
    {typograph(t, "ru")}
  </span>
);

// The home card: kit screens mixed with the case's facts, the first cut of the reel.
const MIX: Face[] = [
  { key: "state-connect" },
  fact("f-icons", "bg-surface text-foreground", "Инстансов иконок сохранили оверрайды", big("1159")),
  { key: "state-error" },
  {
    key: "f-claude",
    node: (
      <div className={`${card} flex flex-col items-center justify-center bg-[color:var(--background)] text-foreground`} style={{ gap: u(12) }}>
        <div style={{ transform: "scale(2.2)" }}>
          <Critter running={false} still />
        </div>
        {small("Claude Code")}
      </div>
    ),
  },
  { key: "state-empty" },
  fact("f-filters", "bg-[color:var(--accent-blue)] text-[color:var(--on-accent)]", "Инстанса фильтров пересобрали без потерь", big("224")),
  { key: "state-offline" },
  fact(
    "f-sizes",
    "bg-surface text-foreground",
    "Одна ячейка, свойство Size",
    <div className="flex flex-col" style={{ gap: u(6) }}>
      {(
        [
          ["S", 48],
          ["M", 64],
          ["L", 80],
        ] as const
      ).map(([sz, h]) => (
        <div
          key={sz}
          className="flex items-center justify-between rounded-[0.9cqw] bg-[color:var(--fill-quiet)] text-muted"
          style={{ height: u(h / 2.4), paddingInline: u(8), fontSize: u(11) }}
        >
          <span>{sz}</span>
          <span className="tabular-nums">{h}</span>
        </div>
      ))}
    </div>,
  ),
  { key: "state-done" },
  fact("f-orange", "bg-[color:var(--progress)] text-[color:var(--on-accent)]", "Было синим, как всё остальное", phrase("Ошибка теперь оранжевая", 24)),
  { key: "state-notfound" },
  fact("f-days", "bg-foreground text-[color:var(--background)]", "На весь рефакторинг кита", big("4 дня")),
  { key: "state-noaccess" },
  fact("f-rule", "bg-[color:var(--tag-result-bg)] text-[color:var(--tag-result)]", "Правило в playbook", phrase("«Палитру не расширяем»", 22)),
];

const mod = (a: number, n: number) => ((a % n) + n) % n;

function FaceView({ face }: { face: Face }) {
  if (face.node) return face.node;
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[1.6cqw] bg-[color:var(--shot-paper)] shadow-card">
      {/* Inner margin, so the component doesn't touch the card's edges */}
      <div className="absolute" style={{ inset: u(14) }}>
        <Image src={`/images/mpgo/reel/${face.key}.png`} alt="" fill sizes="320px" quality={90} loading="eager" className="object-contain" />
      </div>
    </div>
  );
}

/** The home card's live cover: the first cut, with facts and flips. */
export function MpgoReelMix() {
  return <MpgoReel variant="mix" />;
}

/**
 * variant "kit": components only; the cards stay put on the wheel and new ones
 * come in out of sight. variant "mix": the top card flips to a fresh face.
 */
export function MpgoReel({ label, variant = "kit" }: { label?: string; variant?: "kit" | "mix" }) {
  const faces = variant === "mix" ? MIX : KIT;
  const flip = variant === "mix";
  const L = faces.length;
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root, { amount: 0.3 });
  const [s, setS] = useState(0);

  useEffect(() => {
    if (reduce || !inView) return;
    const t = setTimeout(() => setS((n) => n + 1), TICK);
    return () => clearTimeout(t);
  }, [s, reduce, inView]);

  return (
    <div
      ref={root}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className="relative aspect-[3/2] w-full overflow-hidden bg-[color:var(--background)] [container-type:inline-size]"
    >
      {/* Warm the cache, so a face that flips in is already loaded */}
      <div className="hidden">
        {faces.filter((f) => !f.node).map((f) => (
          <Image key={f.key} src={`/images/mpgo/reel/${f.key}.png`} alt="" width={320} height={427} sizes="320px" quality={90} loading="eager" />
        ))}
      </div>

      {/* The disc the cards ride on */}
      <div
        aria-hidden
        className="absolute rounded-full bg-[color:var(--fill-quiet)]"
        style={{ left: u(CX - (R - 150)), top: u(CY - (R - 150)), width: u(2 * (R - 150)), height: u(2 * (R - 150)) }}
      />

      <motion.div
        aria-hidden
        className="absolute"
        style={{ left: u(CX), top: u(CY), width: 0, height: 0 }}
        initial={false}
        animate={{ rotate: -s * STEP }}
        transition={reduce ? { duration: 0 } : { duration: 0.85, ease: [0.65, 0, 0.25, 1] }}
      >
        {Array.from({ length: SLOTS }, (_, k) => {
          // Signed position from the top: 0 on top, negative to the left.
          const p = mod(k - s + SLOTS / 2, SLOTS) - SLOTS / 2;
          const c = s + p;
          const face = faces[mod(flip && p <= 0 ? c + AHEAD : c, L)];
          const top = p === 0;
          return (
            <div
              key={k}
              className="absolute"
              style={{
                left: u(-CARD_W / 2),
                top: u(-CARD_H / 2),
                width: u(CARD_W),
                height: u(CARD_H),
                transform: `rotate(${k * STEP}deg) translateY(${u(-R)})`,
              }}
            >
              <motion.div
                className="relative size-full [perspective:900px]"
                initial={false}
                animate={top ? { y: -18, scale: 1.08 } : { y: 0, scale: 1 }}
                transition={reduce ? { duration: 0 } : { duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: top ? 0.45 : 0 }}
              >
                {flip ? (
                  // The old face turns away, then the new one turns in: one flip.
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={face.key}
                      className="absolute inset-0 [backface-visibility:hidden]"
                      initial={reduce ? false : { rotateY: 90 }}
                      animate={{ rotateY: 0, transition: { duration: 0.2, ease: [0, 0, 0.2, 1], delay: top ? 0.7 : 0.2 } }}
                      exit={reduce ? undefined : { rotateY: -90, transition: { duration: 0.2, ease: [0.4, 0, 1, 1], delay: top ? 0.5 : 0 } }}
                    >
                      <FaceView face={face} />
                    </motion.div>
                  </AnimatePresence>
                ) : (
                  <FaceView face={face} />
                )}
              </motion.div>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
