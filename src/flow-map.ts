/**
 * Where FlowMap puts its boxes and lines: columns from left to right, each
 * box one column past the furthest box that points at it, so lines run
 * forwards. A loop is broken at the line that closes it (that line runs
 * back). Pure: sizes in, places out.
 */

export interface FlowNode {
  id: string;
  label: string;
  /** A second, smaller line. */
  description?: string | undefined;
  /** PrimeIcons name before the label. */
  icon?: string | undefined;
  /** The box's left edge and icon: any CSS colour. */
  color?: string | undefined;
  muted?: boolean | undefined;
}

export interface FlowEdge {
  id: string;
  from: string;
  to: string;
  /** What the line says, in a few words. */
  label?: string | undefined;
  /** The full text, shown on hover. */
  title?: string | undefined;
  color?: string | undefined;
}

export interface FlowSizes {
  /** The room there is; the gaps between columns grow to fill it. */
  width: number;
  nodeWidth: number;
  nodeHeight: number;
  /** The least room between two columns (it holds the labels). */
  gapX: number;
  gapY: number;
}

export interface PlacedNode { id: string; x: number; y: number; column: number }
export interface PlacedEdge {
  id: string;
  path: string;
  /** Middle of the label. */
  labelX: number;
  labelY: number;
}
export interface FlowLayout {
  nodes: PlacedNode[];
  edges: PlacedEdge[];
  width: number;
  height: number;
}

const PAD = 12;
const LABEL_H = 22;
/** Spots along a line a label may take, best first. */
const SPOTS = [0.5, 0.36, 0.64, 0.24, 0.76] as const;
/** Sweeps over the columns that pull linked boxes level. */
const SWEEPS = 4;

/** Rough width of a label at 12px, for keeping labels apart. */
function labelWidth(text: string): number {
  return text.length * 6.4 + 20;
}

/** Lines between two known boxes, not from a box to itself. */
function usable(nodes: readonly FlowNode[], edges: readonly FlowEdge[]): FlowEdge[] {
  const ids = new Set(nodes.map((n) => n.id));
  return edges.filter((e) => e.from !== e.to && ids.has(e.from) && ids.has(e.to));
}

/** Each box's column. Lines that close a loop don't count. */
export function flowColumns(nodes: readonly FlowNode[], edges: readonly FlowEdge[]): Map<string, number> {
  const out = new Map<string, string[]>();
  for (const e of usable(nodes, edges)) out.set(e.from, [...(out.get(e.from) ?? []), e.to]);
  const state = new Map<string, "open" | "done">();
  const order: string[] = [];
  const forward: Array<[string, string]> = [];
  // An explicit stack: a long chain must not overflow the call stack.
  for (const root of nodes) {
    if (state.has(root.id)) continue;
    state.set(root.id, "open");
    const stack = [{ id: root.id, next: 0 }];
    while (stack.length) {
      const top = stack[stack.length - 1];
      if (!top) break;
      const to = out.get(top.id)?.[top.next];
      if (to === undefined) {
        state.set(top.id, "done");
        order.push(top.id);
        stack.pop();
        continue;
      }
      top.next += 1;
      if (state.get(to) === "open") continue;
      forward.push([top.id, to]);
      if (!state.has(to)) {
        state.set(to, "open");
        stack.push({ id: to, next: 0 });
      }
    }
  }
  const after = new Map<string, string[]>();
  for (const [a, b] of forward) after.set(a, [...(after.get(a) ?? []), b]);
  const col = new Map(nodes.map((n) => [n.id, 0]));
  for (const id of order.reverse()) {
    const at = col.get(id) ?? 0;
    for (const to of after.get(id) ?? []) col.set(to, Math.max(col.get(to) ?? 0, at + 1));
  }
  return col;
}

function mean(xs: number[]): number | null {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
}

/** A point on the cubic between two sides, whose handles sit half way. */
function pointAt(t: number, x1: number, y1: number, x2: number, y2: number, bend: number): { x: number; y: number } {
  const u = 1 - t;
  const c1 = x1 + bend;
  const c2 = x2 - bend;
  return {
    x: u * u * u * x1 + 3 * u * u * t * c1 + 3 * u * t * t * c2 + t * t * t * x2,
    y: u * u * u * y1 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y2,
  };
}

export function layoutFlow(nodes: readonly FlowNode[], edges: readonly FlowEdge[], s: FlowSizes): FlowLayout {
  if (!nodes.length) return { nodes: [], edges: [], width: 0, height: 0 };
  const links = usable(nodes, edges);
  const col = flowColumns(nodes, links);
  const count = Math.max(...col.values()) + 1;
  const columns: string[][] = Array.from({ length: count }, () => []);
  for (const n of nodes) columns[col.get(n.id) ?? 0]?.push(n.id);

  // Order each column by where its linked boxes sit, back and forth.
  const place = new Map<string, number>();
  const settle = (ids: string[]): void => ids.forEach((id, i) => place.set(id, i - (ids.length - 1) / 2));
  columns.forEach(settle);
  for (let sweep = 0; sweep < SWEEPS; sweep++) {
    const back = sweep % 2 === 1;
    for (const ids of back ? [...columns].reverse() : columns) {
      const want = new Map(ids.map((id) => [id, mean(links.flatMap((e) =>
        (back ? e.from === id : e.to === id) ? [place.get(back ? e.to : e.from) ?? 0] : [])) ?? place.get(id) ?? 0]));
      ids.sort((a, b) => (want.get(a) ?? 0) - (want.get(b) ?? 0));
      settle(ids);
    }
  }

  const tallest = Math.max(...columns.map((c) => c.length));
  const inner = tallest * s.nodeHeight + (tallest - 1) * s.gapY;
  const gap = count > 1 ? Math.max(s.gapX, (s.width - 2 * PAD - count * s.nodeWidth) / (count - 1)) : 0;
  const at = new Map<string, PlacedNode>();
  columns.forEach((ids, c) => {
    // Shorter columns spread over the full height, so lines have room.
    const free = inner - ids.length * s.nodeHeight;
    const between = ids.length > 1 ? free / (ids.length - 1) : 0;
    ids.forEach((id, i) => at.set(id, {
      id, column: c,
      x: Math.round(PAD + c * (s.nodeWidth + gap)),
      y: Math.round(PAD + (ids.length > 1 ? i * (s.nodeHeight + between) : free / 2)),
    }));
  });

  const taken: Array<{ x: number; y: number; w: number }> = [];
  const placed = links.flatMap((e): PlacedEdge[] => {
    const a = at.get(e.from);
    const b = at.get(e.to);
    if (!a || !b) return [];
    const x1 = a.x + s.nodeWidth;
    const y1 = a.y + s.nodeHeight / 2;
    const x2 = b.x;
    const y2 = b.y + s.nodeHeight / 2;
    const bend = Math.max(36, Math.abs(x2 - x1) / 2);
    const w = labelWidth(e.label ?? "");
    const free = (p: { x: number; y: number }): boolean => taken.every((t) =>
      Math.abs(t.x - p.x) > (t.w + w) / 2 + 4 || Math.abs(t.y - p.y) > LABEL_H + 2);
    const spots = SPOTS.map((t) => pointAt(t, x1, y1, x2, y2, bend));
    const mid = spots[0] ?? { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
    let label = spots.find(free);
    // Every spot is taken: step away from the middle, down then up.
    for (let n = 1; !label && n <= 12; n++) {
      label = [n, -n].map((k) => ({ x: mid.x, y: mid.y + k * (LABEL_H + 4) }))
        .find((p) => p.y > LABEL_H / 2 && free(p));
    }
    const spot = label ?? mid;
    if (e.label) taken.push({ ...spot, w });
    return [{
      id: e.id,
      path: `M${x1} ${y1} C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`,
      labelX: Math.round(spot.x), labelY: Math.round(spot.y),
    }];
  });

  return {
    nodes: nodes.flatMap((n) => at.get(n.id) ?? []),
    edges: placed,
    width: Math.round(2 * PAD + count * s.nodeWidth + (count - 1) * gap),
    height: Math.round(Math.max(inner + 2 * PAD, ...taken.map((t) => t.y + LABEL_H / 2 + PAD))),
  };
}
