<script setup lang="ts">
/**
 * LevelMark: a small mark for how hard something works, drawn as the
 * logo's orbit with sparks circling it. `auto` is a ring with an "A",
 * `off` a dashed ring, and a `level` gets one to three sparks that circle
 * faster the stronger it is (`strength` 0..1); `glow` adds a soft halo for
 * the very top levels. The AI's thinking level uses it, in the chat's chip
 * and in LevelStrip. Works on the canvas and in the manager.
 *
 *   <LevelMark kind="level" :strength="0.5" />
 *
 * The sparks stand still with `still` or with reduced motion on.
 */
import { computed } from "vue";

const props = withDefaults(defineProps<{
  kind?: "auto" | "off" | "level" | undefined;
  /** 0 (the lightest level) to 1 (the strongest). */
  strength?: number | undefined;
  /** A soft halo, for the top levels (Extra high, Max). */
  glow?: boolean | undefined;
  /** Width and height in px. */
  size?: number | undefined;
  /** Sparks that don't circle. */
  still?: boolean | undefined;
}>(), { kind: "level", strength: 0.5, size: 16 });

const look = computed<LevelLook>(() => levelLook(props.kind, props.strength, props.glow));
</script>

<script lang="ts">
/** How many sparks a level gets and how fast they circle (0 = still). */
export interface LevelLook { sparks: 0 | 1 | 2 | 3; speed: 0 | 1 | 2 | 3 | 4; small: boolean }

/** The sparks and speed a level gets: the lightest level one small spark,
 *  then one, two, three, and the strongest glowing level the fastest. */
export function levelLook(kind: "auto" | "off" | "level" | undefined, strength = 0.5, glow = false): LevelLook {
  if (kind === "auto" || kind === "off") return { sparks: 0, speed: 0, small: false };
  const s = Math.max(0, Math.min(1, strength));
  if (glow && s >= 0.99) return { sparks: 3, speed: 4, small: false };
  if (s < 0.15) return { sparks: 1, speed: 1, small: true };
  if (s < 0.4) return { sparks: 1, speed: 1, small: false };
  if (s < 0.7) return { sparks: 2, speed: 2, small: false };
  return { sparks: 3, speed: 3, small: false };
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
    :data-glow="glow || undefined"
    :data-still="still || undefined"
  >
    <circle v-if="glow" class="wp-level-mark__halo" cx="12" cy="12" r="10.5" />
    <circle class="wp-level-mark__ring" cx="12" cy="12" r="7" :stroke-dasharray="kind === 'off' ? '3 3' : undefined" />
    <text v-if="kind === 'auto'" class="wp-level-mark__a" x="12" y="15.5" text-anchor="middle">A</text>
    <g class="wp-level-mark__orbit" :data-speed="look.speed">
      <circle v-if="look.sparks >= 1" class="wp-level-mark__spark" cx="12" cy="5" :r="look.small ? 1.6 : 2.2" />
      <circle v-if="look.sparks >= 2" class="wp-level-mark__spark" cx="18.1" cy="15.5" r="2.2" />
      <circle v-if="look.sparks >= 3" class="wp-level-mark__spark" cx="5.9" cy="15.5" r="2.2" />
    </g>
  </svg>
</template>

<style scoped>
.wp-level-mark { flex: none; overflow: visible; color: inherit; }
.wp-level-mark__ring { fill: none; stroke: currentColor; stroke-width: 1.8; opacity: 0.85; }
.wp-level-mark__a { fill: currentColor; font: 700 9px var(--wp-font-sans); }
.wp-level-mark__spark { fill: var(--wp-level-spark, var(--wp-accent-300)); transition: fill var(--wp-motion-hover); }
.wp-level-mark__halo { fill: var(--wp-violet); opacity: 0.35; animation: wp-level-glow 1.6s ease-in-out infinite; }
.wp-level-mark__orbit { transform-origin: 12px 12px; }
.wp-level-mark__orbit[data-speed="1"] { animation: wp-level-orbit 6s linear infinite; }
.wp-level-mark__orbit[data-speed="2"] { animation: wp-level-orbit 3.2s linear infinite; }
.wp-level-mark__orbit[data-speed="3"] { animation: wp-level-orbit 1.6s linear infinite; }
.wp-level-mark__orbit[data-speed="4"] { animation: wp-level-orbit 0.9s linear infinite; }
.wp-level-mark[data-still] .wp-level-mark__orbit,
.wp-level-mark[data-still] .wp-level-mark__halo { animation: none; }
@keyframes wp-level-orbit { to { transform: rotate(360deg); } }
@keyframes wp-level-glow { 0%, 100% { opacity: 0.3; } 50% { opacity: 0.75; } }
@media (prefers-reduced-motion: reduce) {
  .wp-level-mark__orbit, .wp-level-mark__halo { animation: none !important; }
}
</style>
