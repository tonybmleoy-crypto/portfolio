"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Pause, Play } from "iconsax-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { typograph, typographTree } from "@/lib/typography";

/**
 * The MPGO component cycle as a live Claude Code session: a small agent runs
 * along six steps, writes to a terminal, stops at the plan until the designer
 * says «ок», and loops back when the designer corrects it in words.
 * Built from the site's own tokens: blue for what the agent does, orange for
 * the designer's decisions, green for rules, and an accent outline in the
 * colour of the reading-progress ring so the block stands out on the page.
 */


type Who = "agent" | "both";
const STEPS: { title: string; who: Who; desc: string }[] = typographTree([

  { title: "Аудит прода", who: "agent", desc: "Агент считает вставки и ручные подгонки в рабочих файлах десктопа и мобилки." },
  { title: "Сравнение", who: "agent", desc: "Агент сверяет кит с продом: чего не хватает, что не на токенах, что лишнее." },
  { title: "План", who: "both", desc: "Агент пишет варианты, свойства, токены и что будет со вставками. Сборка начинается после моего согласования." },
  { title: "Сборка", who: "agent", desc: "Агент пересобирает компонент на месте: переименовывает и дополняет варианты, вставки сохраняются." },
  { title: "Проверка", who: "both", desc: "Агент снимает скриншоты компонента и всех вставок. Я сверяю их с продом и принимаю." },
  { title: "Правило", who: "agent", desc: "Агент записывает решение и мои правки одной строкой в playbook и перечитывает его перед следующим компонентом." },
], "ru");

type Comp = {
  name: string;
  audit: string;
  diff: string;
  plan: string;
  planFix?: string;
  build: string;
  resultFix?: string;
  rule: string;
};
const COMPONENTS: Comp[] = typographTree([

  { name: "table_cell", audit: "450 текстовых ячеек, 230 статусов, 136 с товаром", diff: "высоты 52, 63, 76 и 80 px заданы руками", plan: "свойство Size: S 48, M 64, L 80", build: "126 вариантов, оверрайды на месте", rule: "высоту строки задаёт Size" },
  { name: "Button", audit: "у Outline и Ghost своя подложка", diff: "нет Pressed, неполная сетка размеров", plan: "8 видов × 5 состояний × 4 размера + вид Filled", planFix: "Filled не нужен, синяя заливка и есть Accent", build: "160 вариантов Button и Icon button", rule: "одна роль, один вид кнопки" },
  { name: "Icons", audit: "36 иконок, цвет залит вручную", diff: "цвет не на токене", plan: "один слой, цвет из токена", build: "цвет перенесён на 1159 инстансов", rule: "флаги и логотипы не перекрашивать" },
  { name: "state_screen", audit: "пустые экраны и ошибки нарисованы в макетах", diff: "компонента в ките нет", plan: "7 типов в двух размерах", build: "иллюстрация, заголовок, подпись, кнопки", resultFix: "у нас ошибка оранжевым", rule: "ошибка в MPGO оранжевая" },
  { name: "Tag", audit: "Tag, status_label и Chips путают", diff: "теги красят мимо палитры", plan: "Soft и Solid, 6 новых цветов", planFix: "палитру не расширяем", build: "5 типов на существующих токенах", rule: "палитра не растёт" },
  { name: "filter_item", audit: "224 инстанса в макетах", diff: "клик выделяет вложенный слой field", plan: "убрать field, дропдаун за край", build: "224 инстанса сохранили подписи", resultFix: "hover светлее, 5 % вместо 12 %", rule: "hover фильтра 5 %" },
], "ru");

type Ev =
  | { kind: "start"; comp: number; step: number }
  | { kind: "agent"; comp: number; step: number; text: string }
  | { kind: "you"; comp: number; step: number; text: string; loop?: "plan" | "result" }
  | { kind: "gate"; comp: number; step: number }
  | { kind: "rule"; comp: number; step: number; text: string };

function script(): Ev[] {
  const out: Ev[] = [];
  COMPONENTS.forEach((c, comp) => {
    out.push({ kind: "start", comp, step: 0 });
    out.push({ kind: "agent", comp, step: 0, text: c.audit });
    out.push({ kind: "agent", comp, step: 1, text: c.diff });
    out.push({ kind: "agent", comp, step: 2, text: `план: ${c.plan}` });
    if (c.planFix) {
      out.push({ kind: "you", comp, step: 2, text: c.planFix, loop: "plan" });
      out.push({ kind: "agent", comp, step: 2, text: "переписал план" });
    }
    out.push({ kind: "gate", comp, step: 2 });
    out.push({ kind: "agent", comp, step: 3, text: c.build });
    out.push({ kind: "agent", comp, step: 4, text: "скриншоты компонента и вставок готовы" });
    if (c.resultFix) {
      out.push({ kind: "you", comp, step: 4, text: c.resultFix, loop: "result" });
      out.push({ kind: "agent", comp, step: 3, text: "пересобираю" });
      out.push({ kind: "agent", comp, step: 4, text: "скриншоты обновил" });
    }
    out.push({ kind: "you", comp, step: 4, text: "принимаю" });
    out.push({ kind: "rule", comp, step: 5, text: c.rule });
  });
  return out;
}

const EVENTS = script();

const DELAY: Record<Ev["kind"], number> = { start: 700, agent: 1400, you: 1500, gate: 3200, rule: 1900 };

/** A tiny pixel agent in Claude orange. Legs swap while it runs. */
export function Critter({ running, still }: { running: boolean; still?: boolean }) {
  const px = (x: number, y: number, w = 1, h = 1, fill = "var(--claude)") => <rect x={x} y={y} width={w} height={h} style={{ fill }} />;
  return (
    <motion.svg
      viewBox="0 0 12 10"
      width={30}
      height={25}
      shapeRendering="crispEdges"
      aria-hidden
      animate={still ? { y: 0 } : running ? { y: [0, -3, 0] } : { y: [0, -1.5, 0] }}
      transition={{ duration: running ? 0.32 : 1.6, repeat: Infinity, ease: "easeInOut" }}
    >
      {px(2, 1, 8, 5)}
      {px(1, 3, 1, 2)}
      {px(10, 3, 1, 2)}
      {px(4, 2, 1, 2, "var(--claude-ink)")}
      {px(7, 2, 1, 2, "var(--claude-ink)")}
      <motion.g animate={running ? { opacity: [1, 0, 1] } : { opacity: 1 }} transition={{ duration: 0.24, repeat: Infinity, ease: "linear" }}>
        {px(2, 6, 1, 2)}
        {px(4, 6, 1, 2)}
        {px(7, 6, 1, 2)}
        {px(9, 6, 1, 2)}
      </motion.g>
      <motion.g animate={running ? { opacity: [0, 1, 0] } : { opacity: 0 }} transition={{ duration: 0.24, repeat: Infinity, ease: "linear" }}>
        {px(3, 6, 1, 2)}
        {px(5, 6, 1, 1)}
        {px(6, 6, 1, 2)}
        {px(8, 6, 1, 1)}
      </motion.g>
    </motion.svg>
  );
}

/** Same look as the case page's tags: blue for the agent, orange for decisions, green for rules. */
function Pill({ kind, children }: { kind: "agent" | "me" | "rule" | "quiet"; children: ReactNode }) {
  const color =
    kind === "agent"
      ? "bg-[color:var(--tag-research-bg)] text-[color:var(--tag-research)]"
      : kind === "me"
        ? "bg-[color:var(--tag-decision-bg)] text-[color:var(--tag-decision)]"
        : kind === "rule"
          ? "bg-[color:var(--tag-result-bg)] text-[color:var(--tag-result)]"
          : "bg-[color:var(--fill-quiet)] text-muted";
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium leading-4 ${color}`}>{children}</span>;
}

const cap = (t: string) => typograph(t.charAt(0).toUpperCase() + t.slice(1), "ru");

type Line = { key: string; who: "agent" | "you" | "sep" | "rule" | "wait"; text: string };

export function AgentPipeline() {
  const events = EVENTS;
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root, { amount: 0.35 });
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  // With reduced motion nothing plays until the reader presses play.
  const [started, setStarted] = useState(false);
  const running = playing && (!reduce || started);
  const [picked, setPicked] = useState<number | null>(null);

  const ev = events[i];
  const comp = COMPONENTS[ev.comp];
  const atGate = ev.kind === "gate";

  // Advance through the script while visible and playing. The gate waits for
  // the reader's approval and gives it on its own after a pause.
  useEffect(() => {
    if (!running || !inView) return;
    const t = setTimeout(() => setI((n) => (n + 1) % events.length), DELAY[ev.kind]);
    return () => clearTimeout(t);
  }, [i, running, inView, ev.kind, events.length]);

  const approve = () => setI((n) => (atGate ? n + 1 : n));

  // The feed: everything said about the current component so far.
  const lines: Line[] = [];
  let rules = 0;
  for (let k = 0; k <= i; k++) {
    const e = events[k];
    if (e.kind === "rule") rules++;
    if (e.comp !== ev.comp) continue;
    if (e.kind === "start") lines.push({ key: `${k}`, who: "sep", text: `Компонент\u00a0${e.comp + 1}\u00a0из\u00a0${COMPONENTS.length}` });
    else if (e.kind === "agent") lines.push({ key: `${k}`, who: "agent", text: cap(e.text) });
    else if (e.kind === "you") lines.push({ key: `${k}`, who: "you", text: cap(e.text) });
    else if (e.kind === "rule") lines.push({ key: `${k}`, who: "rule", text: cap(e.text) });
    else if (e.kind === "gate") lines.push(k === i ? { key: `${k}w`, who: "wait", text: "Жду согласования плана" } : { key: `${k}`, who: "you", text: "Согласовано" });
  }
  const visible = lines.slice(-4);

  const step = ev.step;
  const loop = ev.kind === "you" ? ev.loop : undefined;
  const moving = ev.kind === "agent" || ev.kind === "start";
  const shown = picked ?? step;
  const x = (s: number) => `${((s + 0.5) / STEPS.length) * 100}%`;
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, bounce: 0, duration: 0.5 };

  return (
    <div
      ref={root}
      className="relative overflow-hidden rounded-[20px] bg-[color:var(--background)]"
    >
      {/* Accent outline in the colour of the reading-progress ring */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[20px] p-[1.5px]"
        style={{
          background: "linear-gradient(160deg, var(--progress-from), transparent 45%, transparent 70%, var(--progress-to))",
          WebkitMask: "linear-gradient(var(--mask-ink) 0 0) content-box, linear-gradient(var(--mask-ink) 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />

      <div className="relative p-4 lg:p-6">
        {/* Header */}
        <div className="flex items-center gap-2">
          <Pill kind="quiet">
            Компонент {ev.comp + 1}&nbsp;из&nbsp;{COMPONENTS.length}
          </Pill>
          <span className="min-w-0 flex-1 truncate text-sm font-medium">{comp.name}</span>
          <AnimatePresence initial={false} mode="wait">
            <motion.span
              key={rules}
              initial={reduce ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            >
              <Pill kind="rule">+{rules}&nbsp;в&nbsp;playbook</Pill>
            </motion.span>
          </AnimatePresence>
          <button
            type="button"
            onClick={() => {
              setStarted(true);
              setPlaying(!running);
            }}
            aria-label={running ? "Пауза" : "Запустить"}
            className="grid size-8 shrink-0 place-items-center rounded-full bg-[color:var(--fill-quiet)] text-foreground transition-[background-color,transform] duration-150 hover:bg-[color:var(--fill-quiet-hover)] active:scale-[0.94]"
          >
            {running ? <Pause size={14} color="currentColor" variant="Bold" /> : <Play size={14} color="currentColor" variant="Bold" />}
          </button>
        </div>

        {/* Track */}
        <div className="relative mt-16">
          <svg aria-hidden className="pointer-events-none absolute -top-14 left-0 h-16 w-full overflow-visible" viewBox="0 0 600 64" preserveAspectRatio="none">
            {[
              { id: "plan", d: "M 274 62 C 300 -6, 200 -6, 226 62" },
              { id: "result", d: "M 450 62 C 446 18, 354 18, 350 62" },
            ].map((p) => (
              <motion.path
                key={p.id}
                d={p.d}
                fill="none"
                stroke="var(--progress)"
                strokeWidth={2}
                strokeDasharray="5 5"
                vectorEffect="non-scaling-stroke"
                animate={{ opacity: loop === p.id ? 1 : 0.25 }}
                transition={{ duration: 0.3 }}
              />
            ))}
          </svg>

          <div className="absolute left-[8.33%] right-[8.33%] top-[19px] h-0.5 rounded-full bg-[color:var(--fill-quiet)]" aria-hidden>
            <motion.div
              className="h-full origin-left rounded-full bg-[color:var(--accent-blue)]"
              initial={false}
              animate={{ scaleX: step / (STEPS.length - 1) }}
              transition={spring}
            />
          </div>

          {/* The runner's layer spans the track, so a percentage of its own width
              is a percentage of the track and it moves by transform alone. */}
          <motion.div
            className="pointer-events-none absolute inset-x-0 -top-7 z-10"
            animate={{ x: x(step) }}
            initial={false}
            transition={reduce ? { duration: 0 } : { type: "spring", bounce: 0, duration: 0.7 }}
            aria-hidden
          >
            <div className="-ml-[15px] w-[30px]">
              <Critter running={moving && running && !reduce} still={!!reduce} />
            </div>
          </motion.div>

          <ol className="relative grid grid-cols-6">
            {STEPS.map((s, k) => {
              const active = k === step;
              const done = k < step;
              const waiting = active && (atGate || ev.kind === "you");
              return (
                <li key={s.title} className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => setPicked(k === picked ? null : k)}
                    aria-pressed={picked === k}
                    aria-label={`Шаг ${k + 1}: ${s.title}`}
                    className="group flex flex-col items-center gap-2 outline-none"
                  >
                    <span
                      className={`relative grid size-10 place-items-center rounded-full text-sm font-medium tabular-nums transition-[background-color,color,box-shadow,transform] duration-300 group-active:scale-[0.94] group-focus-visible:ring-2 group-focus-visible:ring-[color:var(--accent-blue)] ${
                        waiting
                          ? "bg-[color:var(--progress)] text-[color:var(--on-accent)] shadow-[0_0_0_4px_color-mix(in_srgb,var(--progress)_18%,transparent)]"
                          : active
                            ? "bg-[color:var(--accent-blue)] text-[color:var(--on-accent)] shadow-[0_0_0_4px_color-mix(in_srgb,var(--accent-blue)_18%,transparent)]"
                            : done
                              ? "bg-[color-mix(in_srgb,var(--accent-blue)_14%,var(--surface))] text-[color:var(--tag-research)]"
                              : "bg-[color:var(--surface)] text-muted shadow-card"
                      }`}
                    >
                      {k + 1}
                      {s.who === "both" && (
                        <span className="absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-2 border-[color:var(--background)] bg-[color:var(--progress)]" aria-hidden />
                      )}
                    </span>
                    <span className={`hidden text-center text-xs leading-4 sm:block ${picked === k || active ? "text-foreground" : "text-muted"}`}>{s.title}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Step card. Every description sits in the same grid cell, so the card
            always has the height of the longest one and the block never jumps. */}
        <div className="mt-5 grid rounded-[20px] bg-surface p-4 shadow-card">
          {STEPS.map((st, k) => (
            <div key={st.title} aria-hidden={k !== shown} className={`col-start-1 row-start-1 ${k === shown ? "" : "invisible"}`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium">
                  {k + 1}. {st.title}
                </span>
                {st.who === "both" ? <Pill kind="me">Агент и&nbsp;я</Pill> : <Pill kind="agent">Делает агент</Pill>}
              </div>
              <p className="mt-2 text-sm leading-5 text-muted">{st.desc}</p>
            </div>
          ))}
        </div>

        {/* Feed */}
        <div
          className="-mx-2 mt-3 flex h-[200px] flex-col justify-end gap-2 overflow-hidden px-2 pb-2"
          style={{ maskImage: "linear-gradient(to bottom, transparent, var(--mask-ink) 32px)" }}
        >
          <AnimatePresence initial={false}>
            {visible.map((l) => (
              <motion.div
                key={l.key}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: 10, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, transition: { duration: 0 } }}
                transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                className={`flex ${l.who === "you" ? "justify-end" : "justify-start"}`}
              >
                {l.who === "sep" && <span className="px-1 text-xs text-muted">{l.text}</span>}
                {l.who === "agent" && (
                  <p className="max-w-[88%] rounded-2xl rounded-bl-md bg-surface px-3.5 py-2 text-sm leading-5 shadow-card">{l.text}</p>
                )}
                {l.who === "rule" && (
                  <p className="max-w-[88%] rounded-2xl rounded-bl-md bg-[color:var(--tag-result-bg)] px-3.5 py-2 text-sm leading-5 text-[color:var(--tag-result)]">
                    В playbook: «{l.text}»
                  </p>
                )}
                {l.who === "you" && (
                  <p className="max-w-[80%] rounded-2xl rounded-br-md bg-[color:var(--tag-decision-bg)] px-3.5 py-2 text-sm font-medium leading-5 text-[color:var(--tag-decision)]">
                    {l.text}
                  </p>
                )}
                {l.who === "wait" && (
                  <div className="flex items-center gap-3 px-1">
                    <span className="text-sm text-muted">{l.text}</span>
                    <button
                      type="button"
                      onClick={approve}
                      className="rounded-full px-4 py-1.5 text-sm font-medium transition-transform duration-150 hover:scale-[1.03] active:scale-[0.96]"
                      style={{ background: "var(--cta-bg)", color: "var(--cta-fg)", boxShadow: "var(--cta-shadow)" }}
                    >
                      Согласовать
                    </button>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Plain-text version for screen readers */}
      <ol className="sr-only">
        {STEPS.map((s, k) => (
          <li key={s.title}>
            {k + 1}. {s.title}. {s.desc}
          </li>
        ))}
      </ol>
    </div>
  );
}
