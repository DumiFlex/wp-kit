<script setup lang="ts">
/**
 * What leads to what, as a map: boxes in columns from left to right, joined
 * by lines that say how. For a plan's items and the rules between them, or
 * a chain of dependencies. It lays itself out (`flow-map.ts`), fills the
 * width it is given and scrolls when it needs more.
 *
 *   <FlowMap v-model:selected="key" :nodes="nodes" :edges="edges" aria-label="Plan map" />
 *
 * A box is a button: a click selects it (again: nothing is selected), and
 * its lines stand out while the rest fade. A line's label is a button too
 * and emits `edge`. Each box names its lines for screen readers. It reads
 * only the shared tokens, so it works on a page and on the canvas.
 */
import { computed, onBeforeUnmount, onMounted, ref, useId } from "vue";
import Icon from "./Icon.vue";
import { layoutFlow, type FlowEdge, type FlowNode } from "./flow-map";

const props = withDefaults(defineProps<{
  nodes: readonly FlowNode[];
  edges: readonly FlowEdge[];
  /** The selected box's id, "" for none. */
  selected?: string | undefined;
  size?: "sm" | "md" | undefined;
  /** The least room between two columns, in px: raise it for long labels. */
  gap?: number | undefined;
  /** Tallest the map gets before it scrolls (any CSS length). */
  maxHeight?: string | undefined;
  ariaLabel?: string | undefined;
}>(), { selected: "", size: "md", gap: 150 });

const emit = defineEmits<{
  (e: "update:selected", id: string): void;
  (e: "edge", id: string): void;
}>();

const uid = useId();
const root = ref<HTMLElement | null>(null);
const width = ref(0);
let watcher: ResizeObserver | null = null;

onMounted(() => {
  const el = root.value;
  if (!el) return;
  width.value = el.clientWidth;
  if (typeof ResizeObserver === "undefined") return;
  watcher = new ResizeObserver(() => { width.value = el.clientWidth; });
  watcher.observe(el);
});
onBeforeUnmount(() => watcher?.disconnect());

const box = computed(() => (props.size === "sm" ? { w: 140, h: 44 } : { w: 172, h: 54 }));
const map = computed(() => layoutFlow(props.nodes, props.edges, {
  width: width.value, nodeWidth: box.value.w, nodeHeight: box.value.h, gapX: props.gap, gapY: props.size === "sm" ? 18 : 26,
}));
const byNode = computed(() => new Map(props.nodes.map((n) => [n.id, n])));
const byEdge = computed(() => new Map(props.edges.map((e) => [e.id, e])));

const over = ref("");
/** The box whose lines stand out: the one pointed at, else the selected one. */
const focus = computed(() => over.value || (byNode.value.has(props.selected) ? props.selected : ""));

const near = computed(() => new Set([focus.value, ...props.edges.flatMap((e) =>
  (e.from === focus.value ? [e.to] : e.to === focus.value ? [e.from] : []))]));

function edgeOn(id: string): boolean {
  const e = byEdge.value.get(id);
  return !!focus.value && (e?.from === focus.value || e?.to === focus.value);
}

/** A box's lines in words. */
function says(id: string): string {
  return props.edges.flatMap((e) => {
    const other = byNode.value.get(e.from === id ? e.to : e.from)?.label;
    if (!other || (e.from !== id && e.to !== id)) return [];
    return [`${e.from === id ? "to" : "from"} ${other}${e.label ? `: ${e.label}` : ""}`];
  }).join("; ");
}

function pick(id: string): void {
  emit("update:selected", id === props.selected ? "" : id);
}
</script>

<template>
  <div ref="root" class="wp-flow" role="group" :aria-label="ariaLabel" :data-size="size" :data-focus="focus ? 'true' : undefined" :style="{ maxHeight }">
    <div class="wp-flow__area" :style="{ width: `${map.width}px`, height: `${map.height}px` }">
      <svg class="wp-flow__lines" :width="map.width" :height="map.height" aria-hidden="true">
        <defs>
          <marker :id="`${uid}-tip`" viewBox="0 0 8 8" refX="7.5" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
            <path d="M0 0.5L8 4L0 7.5z" fill="context-stroke" />
          </marker>
        </defs>
        <path
          v-for="e in map.edges"
          :key="e.id"
          class="wp-flow__line"
          :d="e.path"
          :data-on="edgeOn(e.id) || undefined"
          :marker-end="`url(#${uid}-tip)`"
          :style="{ stroke: byEdge.get(e.id)?.color }"
        />
      </svg>
      <button
        v-for="n in map.nodes"
        :key="n.id"
        type="button"
        class="wp-flow__node"
        :aria-pressed="n.id === selected"
        :aria-describedby="says(n.id) ? `${uid}-${n.id}` : undefined"
        :data-node="n.id"
        :data-near="near.has(n.id) || undefined"
        :data-muted="byNode.get(n.id)?.muted || undefined"
        :title="byNode.get(n.id)?.description"
        :style="{ left: `${n.x}px`, top: `${n.y}px`, width: `${box.w}px`, height: `${box.h}px`, borderLeftColor: byNode.get(n.id)?.color }"
        @click="pick(n.id)"
        @mouseenter="over = n.id"
        @mouseleave="over = ''"
        @focus="over = n.id"
        @blur="over = ''"
      >
        <span class="wp-flow__label">
          <Icon v-if="byNode.get(n.id)?.icon" :name="byNode.get(n.id)?.icon ?? ''" :style="{ color: byNode.get(n.id)?.color }" />
          <span class="wp-flow__name">{{ byNode.get(n.id)?.label }}</span>
        </span>
        <span v-if="byNode.get(n.id)?.description" class="wp-flow__desc">{{ byNode.get(n.id)?.description }}</span>
        <span v-if="says(n.id)" :id="`${uid}-${n.id}`" class="wp-flow__says">{{ says(n.id) }}</span>
      </button>
      <template v-for="e in map.edges" :key="e.id">
        <button
          v-if="byEdge.get(e.id)?.label"
          type="button"
          class="wp-flow__tag"
          :data-edge="e.id"
          :data-on="edgeOn(e.id) || undefined"
          :title="byEdge.get(e.id)?.title ?? byEdge.get(e.id)?.label"
          :style="{ left: `${e.labelX}px`, top: `${e.labelY}px`, borderColor: byEdge.get(e.id)?.color }"
          @click="emit('edge', e.id)"
        >{{ byEdge.get(e.id)?.label }}</button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.wp-flow {
  overflow: auto; border: 1px solid var(--wp-border); border-radius: min(8px, var(--wp-radius-cap, 999px));
  background: radial-gradient(var(--wp-border) 1px, transparent 1px) 0 0 / 18px 18px, var(--wp-bg);
}
.wp-flow__area { position: relative; min-width: 100%; }
.wp-flow__lines { position: absolute; inset: 0; pointer-events: none; }
.wp-flow__line { fill: none; stroke: var(--wp-text-dim); stroke-width: 1.6; opacity: 0.75; transition: opacity var(--wp-motion-hover, 0.15s); }
.wp-flow__line[data-on] { stroke-width: 2.4; opacity: 1; }
.wp-flow[data-focus] .wp-flow__line:not([data-on]) { opacity: 0.2; }
.wp-flow__node {
  position: absolute; box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; gap: 1px;
  padding: 4px 10px; text-align: left; font: inherit; color: var(--wp-text); cursor: pointer; background: var(--wp-bg-2);
  border: 1px solid var(--wp-border-strong); border-left: 3px solid var(--wp-text-dim); border-radius: min(8px, var(--wp-radius-cap, 999px));
  transition: opacity var(--wp-motion-hover, 0.15s), background var(--wp-motion-hover, 0.15s);
}
.wp-flow__node:hover { background: var(--wp-bg-3); }
.wp-flow__node:focus-visible, .wp-flow__tag:focus-visible { outline: none; box-shadow: var(--wp-focus-ring); }
.wp-flow__node[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--wp-accent-400); }
.wp-flow__node[data-muted] { opacity: 0.5; }
.wp-flow[data-focus] .wp-flow__node:not([data-near]) { opacity: 0.45; }
.wp-flow__label { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 13px; font-weight: 600; line-height: 1.35; }
.wp-flow__name, .wp-flow__desc { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wp-flow__desc { font-size: 11px; line-height: 1.4; color: var(--wp-text-muted); }
.wp-flow[data-size="sm"] .wp-flow__label { font-size: 12px; }
.wp-flow__says { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.wp-flow__tag {
  position: absolute; transform: translate(-50%, -50%); box-sizing: border-box; height: 22px; padding: 0 9px; max-width: 220px;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: inherit; font-size: 11px; line-height: 20px; color: var(--wp-text);
  background: var(--wp-bg-2); border: 1px solid var(--wp-border-strong); border-radius: min(10px, var(--wp-radius-cap, 999px)); cursor: pointer;
  transition: opacity var(--wp-motion-hover, 0.15s);
}
.wp-flow__tag:hover, .wp-flow__tag[data-on] { background: var(--wp-bg-3); z-index: 1; }
.wp-flow[data-focus] .wp-flow__tag:not([data-on]) { opacity: 0.3; }
@media (prefers-reduced-motion: reduce) { .wp-flow__line, .wp-flow__node, .wp-flow__tag { transition: none; } }
</style>
