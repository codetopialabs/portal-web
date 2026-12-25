// Makes the moving copy of each drawing in public/illustrations: from
// growing.svg it makes growing-moving.svg, and so on. One part of each drawing
// moves and the rest stays still. Run it again after changing a drawing:
//
//   node scripts/animate-illustrations.mjs
import { readFileSync, writeFileSync } from "node:fs";

const FOLDER = new URL("../public/illustrations/", import.meta.url);
const POINT = /(-?[\d.]+),(-?[\d.]+)/g;
const INK = "#09090B";
const EASE = "0.45 0 0.55 1";

const read = (name) => readFileSync(new URL(`${name}.svg`, FOLDER), "utf8");
const write = (name, svg) => writeFileSync(new URL(`${name}-moving.svg`, FOLDER), svg);
const addOnTop = (svg, extra) => svg.replace(/<\/svg>\s*$/, `${extra}</svg>`);

/** Rewrites every path. `offset` is how far the group it is in was moved. */
function eachPath(svg, change) {
  const groups = [...svg.matchAll(/<g [^>]*transform="translate\(([-\d.]+), ?([-\d.]+)\)"/g)];
  return svg.replace(/<path d="([^"]*)"([^>]*)>(<\/path>)?/g, (whole, d, rest, _end, index) => {
    const group = groups.filter((one) => one.index < index).at(-1);
    const offset = group ? [Number(group[1]), Number(group[2])] : [0, 0];
    return change({ whole, d, rest: rest.replace(/\/$/, ""), offset });
  });
}

// ── Bending: for a part that is joined to the rest ──

const smooth = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

function nearest([x, y], [ax, ay], [bx, by]) {
  const [dx, dy] = [bx - ax, by - ay];
  const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return { t, distance: Math.hypot(x - ax - t * dx, y - ay - t * dy) };
}

/**
 * Bends parts of a drawing by moving its points, more towards each part's tip
 * and not at all near the lines in `still`, so every line stays joined.
 *
 * A part has a `base` where it is joined, a `tip`, a `width`, how far the tip
 * goes (`bend`, in the drawing's units), how much later than the others it
 * starts (`late`, in turns) and how much its tip trails (`trail`).
 */
function bendParts(svg, { parts, still, seconds, flutter = 0, frames = 8 }) {
  function move(point, time) {
    let [x, y, total] = [0, 0, 0];
    for (const { base, tip, bend, width, late, trail = 0.12 } of parts) {
      const { t, distance } = nearest(point, base, tip);
      const weight = Math.exp(-((distance / width) ** 2));
      const [dx, dy] = [tip[0] - base[0], tip[1] - base[1]];
      const length = Math.hypot(dx, dy);
      const turn = 2 * Math.PI * (time - late - trail * t);
      const push = bend * t ** 1.5 * (Math.sin(turn) + flutter * Math.sin(2 * turn + 1));
      x += weight * push * (-dy / length);
      y += weight * push * (dx / length);
      total += weight;
    }
    let free = 1;
    for (const line of still)
      for (let i = 1; i < line.length; i++)
        free = Math.min(free, smooth(8, 60, nearest(point, line[i - 1], line[i]).distance));
    const share = free / Math.max(total, 1);
    return [point[0] + x * share, point[1] + y * share];
  }

  return eachPath(svg, ({ whole, d, rest, offset: [ox, oy] }) => {
    const at = (place) =>
      d.replace(POINT, (_, x, y) => {
        const [px, py] = place([Number(x) + ox, Number(y) + oy]);
        return `${Math.round(px - ox)},${Math.round(py - oy)}`;
      });
    const still = at((point) => point);
    const steps = Array.from({ length: frames }, (_, i) => at((point) => move(point, i / frames)));
    if (steps.every((step) => step === still)) return whole;
    return `<path d="${steps[0]}"${rest}><animate attributeName="d" dur="${seconds}s" repeatCount="indefinite" values="${[...steps, steps[0]].join(";")}"/></path>`;
  });
}

// ── The plant: wind blows through its leaves ──

write(
  "growing",
  bendParts(read("growing"), {
    seconds: 4.2,
    flutter: 0.3,
    parts: [
      { base: [575, 235], tip: [440, 28], bend: 30, width: 55, late: 0 },
      { base: [597, 240], tip: [707, 8], bend: 34, width: 75, late: 0.1 },
      { base: [690, 225], tip: [920, 88], bend: 38, width: 60, late: 0.22 },
      { base: [650, 270], tip: [833, 360], bend: 26, width: 55, late: 0.3 },
      { base: [530, 290], tip: [380, 392], bend: 20, width: 50, late: 0.05 },
    ],
    still: [
      // Hair, face and neck.
      [
        [340, 95],
        [420, 100],
        [440, 135],
        [472, 200],
        [450, 235],
        [472, 268],
      ],
      // Shoulder, pot and hand.
      [
        [340, 285],
        [425, 312],
      ],
      [
        [545, 325],
        [655, 325],
      ],
      [
        [515, 365],
        [525, 450],
      ],
      [
        [690, 345],
        [735, 350],
        [735, 400],
      ],
    ],
  })
);

// ── The walker: the arms swing and the lifted foot follows ──

write(
  "wrong-way",
  bendParts(read("wrong-way"), {
    seconds: 2.4,
    parts: [
      { base: [640, 178], tip: [870, 190], bend: 24, width: 75, late: 0, trail: 0.06 },
      { base: [430, 290], tip: [205, 330], bend: 26, width: 90, late: 0.5, trail: 0.06 },
      { base: [235, 530], tip: [165, 650], bend: 16, width: 60, late: 0.25, trail: 0 },
    ],
    still: [
      // The sleeve, then the back and the trousers.
      [
        [545, 145],
        [618, 150],
        [632, 205],
      ],
      [
        [412, 140],
        [410, 225],
        [465, 250],
        [480, 400],
        [420, 480],
        [260, 510],
      ],
    ],
  })
);

// ── The papers in the air flutter, each at its own pace ──

const PAPERS = [
  { box: [203, 3, 318, 145], turn: 10, drift: [6, 14], seconds: 3.1 },
  { box: [150, 138, 240, 226], turn: 18, drift: [-7, 13], seconds: 2.5 },
  { box: [390, 106, 440, 158], turn: 24, drift: [7, 11], seconds: 2.1 },
  { box: [22, 274, 150, 396], turn: 9, drift: [-7, 13], seconds: 3.4 },
  { box: [52, 470, 162, 604], turn: 12, drift: [6, 14], seconds: 2.8 },
  { box: [700, 14, 850, 162], turn: 9, drift: [7, -13], seconds: 3.3 },
  { box: [755, 370, 996, 592], turn: 8, drift: [8, 13], seconds: 3.7 },
];

{
  const moving = PAPERS.map(() => "");
  const rest = eachPath(read("oops"), ({ whole, d, rest: attributes, offset: [ox, oy] }) => {
    const still = [];
    // A path can hold several shapes. Each paper's own go with that paper.
    for (const shape of d.split(/(?=M)/).filter((one) => one.trim())) {
      const points = [...shape.matchAll(POINT)].map((m) => [Number(m[1]) + ox, Number(m[2]) + oy]);
      const paper = PAPERS.findIndex(({ box: [left, top, right, bottom] }) =>
        points.every(([x, y]) => x >= left && x <= right && y >= top && y <= bottom)
      );
      if (paper < 0) still.push(shape);
      else
        moving[paper] += shape.replace(
          POINT,
          (_, x, y) => `${+(+x + ox).toFixed(1)},${+(+y + oy).toFixed(1)}`
        );
    }
    if (still.length === 0) return "";
    return still.join("") === d ? whole : `<path d="${still.join("")}"${attributes}></path>`;
  });
  const papers = PAPERS.map(
    ({ box: [left, top, right, bottom], turn, drift: [x, y], seconds }, i) => {
      const middle = `${(left + right) / 2} ${(top + bottom) / 2}`;
      const loop = `repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="${EASE};${EASE}"`;
      return (
        `<g><animateTransform attributeName="transform" type="translate" dur="${seconds * 1.3}s" values="${-x} ${-y};${x} ${y};${-x} ${-y}" ${loop}/>` +
        `<g><animateTransform attributeName="transform" type="rotate" dur="${seconds}s" values="${-turn} ${middle};${turn} ${middle};${-turn} ${middle}" ${loop}/>` +
        `<path fill="${INK}" fill-rule="evenodd" d="${moving[i]}"/></g></g>`
      );
    }
  ).join("");
  write("oops", addOnTop(rest, papers));
}

// ── The reader: a page of the book turns, and later the next one ──

{
  const STEPS = 12;
  // The page is held at the spine. Its outer corner goes over from right to
  // left, and the middle of the sheet hangs behind, as soft paper does.
  const page = (step) => {
    const angle = (Math.PI * step) / STEPS;
    const [x, y] = [617 + 56 * Math.cos(angle), 226 - 72 * Math.sin(angle)];
    const lift = Math.sin(angle);
    const curve = (startY, behind) => {
      const middle = [(617 + x) / 2, (startY + y) / 2];
      return `${(middle[0] + behind * lift * lift).toFixed(1)},${(middle[1] + behind * lift * Math.cos(angle)).toFixed(1)}`;
    };
    return `M617,232 Q${curve(232, -10)} ${x.toFixed(1)},${y.toFixed(1)} Q${curve(256, 62)} 619,262 Z`;
  };
  const pages = Array.from({ length: STEPS + 1 }, (_, step) => page(step));
  const TURN = 0.24;
  const times = pages.map((_, step) => {
    const t = step / STEPS;
    return (TURN * (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2)).toFixed(4);
  });
  // Only what sticks out above the cover can be seen.
  const above = "M520,90 H720 V208 L672,207 L640,217 L617,233 L598,221 L565,211 L520,211 Z";
  write(
    "waiting",
    addOnTop(
      read("waiting"),
      `<clipPath id="above-cover"><path d="${above}"/></clipPath><g clip-path="url(#above-cover)">` +
        `<path d="${pages.at(-1)}" fill="#FFFFFF" stroke="${INK}" stroke-width="7" stroke-linejoin="round">` +
        `<animate attributeName="d" dur="3.8s" repeatCount="indefinite" keyTimes="${times.join(";")};1" values="${pages.join(";")};${pages.at(-1)}"/></path></g>`
    )
  );
}

// ── The empty box: all that comes out is a moth ──

{
  const flap = (side) =>
    `<g><animateTransform attributeName="transform" type="scale" dur="0.26s" repeatCount="indefinite" values="1 1;0.25 1.08;1 1"/>` +
    `<g transform="scale(${side} 1)"><path d="M2,2 C10,-30 44,-38 46,-18 C47,-4 26,6 4,6 Z"/><path d="M3,5 C22,6 36,16 28,27 C20,35 6,22 2,9 Z"/></g></g>`;
  const moth =
    `<g fill="#FFFFFF" stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" transform="scale(1.3)">${flap(1)}${flap(-1)}` +
    `<path d="M0,-10 V18" stroke-width="10"/><path d="M-1,-12 C-4,-22 -9,-25 -13,-26 M1,-12 C4,-22 9,-25 13,-26" fill="none" stroke-width="4"/></g>`;
  const flight =
    "M620,560 C605,480 560,440 600,390 C640,345 715,400 705,325 C695,265 745,225 790,265 C830,300 865,235 835,185 C805,130 870,120 1000,-10";
  // The front of the box hides it until it is out.
  const outside =
    "M95,-60 H1060 V440 H760 L740,436 L660,472 L577,500 L520,478 L450,446 L395,402 H95 Z";
  write(
    "empty-box",
    addOnTop(
      read("empty-box"),
      `<clipPath id="outside-box"><path d="${outside}"/></clipPath><g clip-path="url(#outside-box)"><g transform="translate(620 560)">` +
        `<animateMotion dur="7s" repeatCount="indefinite" calcMode="linear" keyTimes="0;0.1;0.7;1" keyPoints="0;0;1;1" path="${flight.replace(/(-?\d+),(-?\d+)/g, (_, x, y) => `${x - 620},${y - 560}`)}"/>${moth}</g></g>`
    )
  );
}
