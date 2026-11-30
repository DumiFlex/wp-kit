<script setup lang="ts">
/**
 * LevelMark: a small mark for how hard something works, drawn as a tiny
 * neural net (two points in, three in the middle, two out). Every level is
 * the same size; a stronger level wires up more links between the layers:
 * one path straight through for the lightest, every point wired to the next
 * layer for the strongest (`strength` 0..1). `off` is the points alone,
 * `auto` the one path dashed (the model decides). The AI's thinking level
 * uses it, in the chat's chip and in LevelStrip. Works on the canvas and in
 * the manager.
 *
 *   <LevelMark kind="level" :strength="0.5" />
 *
 * When the level changes its links draw in one after another, and while
 * `active` small sparks run along them toward the outputs. `still`, or
 * reduced motion, keeps it still.
 */
import { computed } from "vue";

const props = withDefaults(defineProps<{
  kind?: "auto" | "off" | "level" | undefined;
  /** 0 (the lightest level) to 1 (the strongest). */
  strength?: number | undefined;
  /** Sparks run along the links (the chosen level). */
  active?: boolean | undefined;
  /** Width and height in px. */
  size?: number | undefined;
  /** No draw-in and no sparks. */
  still?: boolean | undefined;
}>(), { kind: "level", strength: 0.5, size: 16 });

const links = computed(() => netLinks(props.kind, props.strength));
const used = computed(() => new Set(links.value.flatMap(([a, b]) => [a, b])));
/** Changes when the links do, so they draw in again. */
const drawKey = computed(() => `${props.kind}:${links.value.length}`);
</script>

<script lang="ts">
/** The seven points: two in, three in the middle, two out (24 × 24 box). */
export const NET_POINTS: ReadonlyArray<readonly [number, number]> = [
  [4, 8], [4, 16], [12, 4.5], [12, 12], [12, 19.5], [20, 8], [20, 16],
];
/** Every link, in the order levels add them: one path straight through
 *  first, then the rest between neighbouring layers. */
export const NET_ORDER: ReadonlyArray<readonly [number, number]> = [
  [0, 3], [3, 5], [1, 3], [3, 6], [0, 2], [2, 5], [1, 4], [4, 6], [0, 4], [1, 2], [2, 6], [4, 5],
];

/** The links a level draws: none for off, the straight path for auto and
 *  the lightest level, all twelve for the strongest. */
export function netLinks(kind: "auto" | "off" | "level" | undefined, strength = 0.5): Array<readonly [number, number]> {
  if (kind === "off") return [];
  if (kind === "auto") return NET_ORDER.slice(0, 2);
  const s = Math.max(0, Math.min(1, Number.isFinite(strength) ? strength : 0.5));
  return NET_ORDER.slice(0, 2 + Math.round(s * (NET_ORDER.length - 2)));
}
</script>

<template>
  <svg
    class="wp-level-mark"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    aria-hidden="true"
    :data-kind="kind"
    :data-active="active || undefined"
    :data-still="still || undefined"
  >
    <g :key="drawKey">
      <line
        v-for="([a, b], i) in links"
        :key="`l${i}`"
        class="wp-level-mark__link"
        :x1="NET_POINTS[a]?.[0]" :y1="NET_POINTS[a]?.[1]"
        :x2="NET_POINTS[b]?.[0]" :y2="NET_POINTS[b]?.[1]"
        pathLength="20"
        :stroke-dasharray="kind === 'auto' ? '2.4 2.4' : '20'"
        :style="{ animationDelay: `${i * 60}ms` }"
      />
      <template v-if="active && kind === 'level'">
        <line
          v-for="([a, b], i) in links"
          :key="`s${i}`"
          class="wp-level-mark__spark"
          :x1="NET_POINTS[a]?.[0]" :y1="NET_POINTS[a]?.[1]"
          :x2="NET_POINTS[b]?.[0]" :y2="NET_POINTS[b]?.[1]"
          pathLength="20"
          stroke-dasharray="3 37"
          :style="{ animationDelay: `${400 + ((i * 5) % links.length) * 210}ms` }"
        />
      </template>
    </g>
    <circle
      v-for="(p, i) in NET_POINTS"
      :key="`p${i}`"
      class="wp-level-mark__point"
      :data-on="used.has(i) || undefined"
      :cx="p[0]"
      :cy="p[1]"
      r="2"
    />
  </svg>
</template>

<style scoped>
.wp-level-mark { flex: none; overflow: visible; color: inherit; }
.wp-level-mark__point { fill: currentColor; opacity: 0.45; transition: opacity var(--wp-motion-hover); }
.wp-level-mark__point[data-on] { opacity: 1; }
.wp-level-mark__link { fill: none; stroke: currentColor; stroke-width: 1.3; stroke-linecap: round; animation: wp-level-draw 340ms ease-out backwards; }
.wp-level-mark[data-kind="auto"] .wp-level-mark__link { animation: none; opacity: 0.8; }
.wp-level-mark__spark { fill: none; stroke: var(--wp-level-spark, var(--wp-text)); stroke-width: 1.7; stroke-linecap: round; opacity: 0; animation: wp-level-spark 1.5s ease-in-out infinite; }
.wp-level-mark[data-still] .wp-level-mark__link { animation: none; }
.wp-level-mark[data-still] .wp-level-mark__spark { display: none; }
/* Stroke offsets only: no transform, so the mark never gets its own layer
   and stays sharp. */
@keyframes wp-level-draw { from { stroke-dashoffset: 20; } to { stroke-dashoffset: 0; } }
@keyframes wp-level-spark {
  0% { stroke-dashoffset: 3; opacity: 0; }
  12%, 88% { opacity: 1; }
  100% { stroke-dashoffset: -20; opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .wp-level-mark__link { animation: none; }
  .wp-level-mark__spark { display: none; }
}
</style>
