/**
 * BRUTALISM as pixels: the waveform from the identity kit (Ton-Portfolio,
 * 04-Identity), drawn on the same kind of grid as the koi behind the page.
 *
 * Each digit is one column: how many cells it reaches above and below the
 * middle row. Heights come from the recording itself, so they belong to this
 * track only. The orange patches are part of the drawing, not the position.
 */
const HEIGHTS =
  "00000000022222222222121212122221211132323222222323232221212123321122221000000011441112211222112110000000";
const ACCENTS = [[14, 18], [39, 44], [71, 77]]; // [from, to) columns
const ROWS = 9;
const CELL = 8;

type Column = { height: number; accent: boolean };

const full: Column[] = [...HEIGHTS].map((digit, i) => ({
  height: Number(digit),
  accent: ACCENTS.some(([from, to]) => i >= from && i < to),
}));

/** Phones: half the columns, each the louder of its pair, so cells stay readable. */
const half: Column[] = full
  .filter((_, i) => i % 2 === 0)
  .map((column, i) => ({ ...column, height: Math.max(column.height, full[i * 2 + 1]?.height ?? 0) }));

/** One path per look: colour by accent, the outermost cells fainter. */
function cells(columns: Column[], accent: boolean, faint: boolean) {
  let d = "";
  columns.forEach((column, x) => {
    if (column.accent !== accent) return;
    for (let y = -column.height; y <= column.height; y++) {
      const outer = column.height > 1 && Math.abs(y) === column.height;
      if (outer === faint) d += `M${x * CELL} ${(y + (ROWS - 1) / 2) * CELL}h7v7h-7z`;
    }
  });
  return d;
}

function layers(columns: Column[]) {
  return {
    width: columns.length * CELL - 1,
    ink: cells(columns, false, false),
    inkFaint: cells(columns, false, true),
    accent: cells(columns, true, false),
    accentFaint: cells(columns, true, true),
  };
}

const VARIANTS = [
  { ...layers(full), className: "hidden sm:block" },
  { ...layers(half), className: "sm:hidden" },
];

/** Takes the text colour; the player stacks two, rest and played. */
export function TrackWave() {
  return VARIANTS.map((wave) => (
    <svg
      key={wave.width}
      viewBox={`0 0 ${wave.width} ${ROWS * CELL - 1}`}
      aria-hidden
      className={`h-auto w-full ${wave.className}`}
    >
      <path d={wave.ink} fill="currentColor" />
      <path d={wave.inkFaint} fill="currentColor" opacity={0.55} />
      <path d={wave.accent} fill="var(--progress)" />
      <path d={wave.accentFaint} fill="var(--progress)" opacity={0.55} />
    </svg>
  ));
}
