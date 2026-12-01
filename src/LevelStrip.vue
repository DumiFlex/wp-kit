<script setup lang="ts" generic="T extends string">
/**
 * LevelStrip: one of a few graded levels (how hard the AI thinks: Auto,
 * Off, Low … Max), each a cell with its LevelMark and a short name. The
 * highlight springs across to the chosen cell, whose mark draws its links
 * in and runs sparks along them; every cell is the same size and nothing
 * glows, the marks alone say how strong a level is. A line under the strip
 * says what the chosen level means. Works with 2 to 8 levels: past six the
 * marks shrink a little so the names still fit. `size="sm"` is the compact
 * strip for a small popover (16 px marks, tighter cells). Works on the
 * canvas and in the manager.
 *
 *   <LevelStrip v-model="level" :levels="[
 *     { value: 'off', label: 'Off', kind: 'off', hint: 'Answers straight away.' },
 *     { value: 'low', label: 'Low', strength: 0, hint: 'A quick think first.' },
 *     { value: 'high', label: 'High', strength: 1, hint: 'Takes its time.' },
 *   ]" aria-label="Thinking" />
 *
 * A radio group (APG) like Segmented: one Tab stop, the arrows move and
 * choose, Home/End jump to the ends. No motion with reduced motion on.
 */
import { computed, nextTick, ref } from "vue";
import LevelMark from "./LevelMark.vue";

export interface LevelOption<V extends string = string> {
  value: V;
  label: string;
  /** What the cell shows when the label is long ("Med" for Medium). */
  short?: string | undefined;
  /** What the level means, shown under the strip while it is chosen. */
  hint?: string | undefined;
  kind?: "auto" | "off" | "level" | undefined;
  /** 0 (lightest) to 1 (strongest), for a `level`. */
  strength?: number | undefined;
  disabled?: boolean | undefined;
}

const props = withDefaults(defineProps<{
  modelValue: T;
  levels: LevelOption<T>[];
  disabled?: boolean | undefined;
  /** Show the chosen level's hint under the strip. */
  showHint?: boolean | undefined;
  ariaLabel?: string | undefined;
  /** `data-test` of each cell is `<testPrefix>-<value>`. */
  testPrefix?: string | undefined;
  /** `sm`: compact cells for a small popover. */
  size?: "sm" | "md" | undefined;
}>(), { showHint: true, size: "md" });

const emit = defineEmits<{ (e: "update:modelValue", v: T): void }>();
const rootEl = ref<HTMLElement | null>(null);

const at = computed(() => Math.max(0, props.levels.findIndex((l) => l.value === props.modelValue)));
const current = computed(() => props.levels[at.value]);
/** "none" while Auto or Off is chosen (a neutral highlight), else "level". */
const tier = computed(() => {
  const c = current.value;
  return !c || c.kind === "auto" || c.kind === "off" ? "none" : "level";
});
const markSize = computed(() => {
  const many = props.levels.length > 6;
  if (props.size === "sm") return many ? 14 : 16;
  return many ? 20 : 24;
});

function pick(v: T): void {
  if (props.disabled) return;
  if (v !== props.modelValue) emit("update:modelValue", v);
}

function onKeydown(ev: KeyboardEvent): void {
  if (props.disabled) return;
  const live = props.levels.filter((o) => !o.disabled);
  if (!live.length) return;
  const i = live.findIndex((o) => o.value === props.modelValue);
  let next: number;
  switch (ev.key) {
    case "ArrowRight": case "ArrowDown": next = (i + 1) % live.length; break;
    case "ArrowLeft": case "ArrowUp": next = i < 0 ? live.length - 1 : (i - 1 + live.length) % live.length; break;
    case "Home": next = 0; break;
    case "End": next = live.length - 1; break;
    default: return;
  }
  ev.preventDefault();
  const target = live[next];
  if (!target) return;
  pick(target.value);
  void nextTick(() => {
    const k = props.levels.findIndex((o) => o.value === target.value);
    rootEl.value?.querySelectorAll<HTMLElement>("[role=radio]")[k]?.focus();
  });
}

function tabStop(v: T): boolean {
  const live = props.levels.filter((o) => !o.disabled);
  const stop = live.find((o) => o.value === props.modelValue) ?? live[0];
  return stop?.value === v;
}
</script>

<template>
  <div class="wp-level-strip" :data-tier="tier" :data-size="size" :aria-disabled="disabled || undefined">
    <div
      ref="rootEl"
      class="wp-level-strip__track"
      role="radiogroup"
      :aria-label="ariaLabel"
      :style="{ '--wp-ls-n': levels.length, '--wp-ls-i': at }"
    >
      <span class="wp-level-strip__glide" aria-hidden="true" />
      <button
        v-for="l in levels"
        :key="l.value"
        type="button"
        role="radio"
        class="wp-level-strip__cell"
        :aria-checked="l.value === modelValue"
        :aria-label="l.label"
        :title="l.short && l.short !== l.label ? l.label : undefined"
        :data-on="l.value === modelValue || undefined"
        :data-test="testPrefix ? `${testPrefix}-${l.value}` : undefined"
        :tabindex="tabStop(l.value) && !disabled ? 0 : -1"
        :disabled="disabled || l.disabled"
        @click="pick(l.value)"
        @keydown="onKeydown"
      >
        <LevelMark
          :kind="l.kind ?? 'level'"
          :strength="l.strength ?? 0.5"
          :size="markSize"
          :active="l.value === modelValue"
          :still="disabled"
        />
        <span class="wp-level-strip__name">{{ l.short ?? l.label }}</span>
      </button>
    </div>
    <p v-if="showHint && current" :key="current.value" class="wp-level-strip__say" aria-live="polite">
      <span class="wp-level-strip__say-name">{{ current.label }}</span>
      <span v-if="current.hint" class="wp-level-strip__say-hint">{{ current.hint }}</span>
    </p>
  </div>
</template>

<style scoped>
.wp-level-strip { display: flex; flex-direction: column; gap: var(--wp-space-3); min-width: 0; font-family: var(--wp-font-sans); }
.wp-level-strip__track {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--wp-ls-n), minmax(0, 1fr));
  padding: 3px;
  border: 1px solid var(--wp-border);
  border-radius: min(8px, var(--wp-radius-cap, 999px));
  background: var(--wp-bg-2);
}
/* The highlight: springs to the chosen cell with a small overshoot. */
.wp-level-strip__glide {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: calc(3px + var(--wp-ls-i) * (100% - 6px) / var(--wp-ls-n));
  width: calc((100% - 6px) / var(--wp-ls-n));
  border-radius: min(6px, var(--wp-radius-cap, 999px));
  background: var(--wp-bg-4);
  box-shadow: inset 0 0 0 1px var(--wp-border-strong);
  transition: left 320ms cubic-bezier(0.2, 0.9, 0.3, 1.25), background 220ms ease, box-shadow 220ms ease;
}
.wp-level-strip[data-tier="level"] .wp-level-strip__glide { background: color-mix(in srgb, var(--wp-accent) 16%, transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--wp-accent) 45%, transparent); }
.wp-level-strip__cell {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  min-width: 0;
  margin: 0;
  padding: 7px 2px 5px;
  border: 0;
  border-radius: min(6px, var(--wp-radius-cap, 999px));
  background: transparent;
  color: var(--wp-text-muted);
  font: 600 var(--wp-text-xs)/1.2 var(--wp-font-sans);
  cursor: pointer;
  transition: color 180ms ease;
}
.wp-level-strip__cell:hover:not(:disabled):not([data-on]) { color: var(--wp-text); }
.wp-level-strip__cell[data-on] { color: var(--wp-text); }
.wp-level-strip[data-tier="level"] .wp-level-strip__cell[data-on] { color: var(--wp-accent-text); }
.wp-level-strip__cell:focus-visible { outline: 2px solid var(--wp-border-focus); outline-offset: 1px; }
.wp-level-strip__cell:disabled { opacity: 0.45; cursor: not-allowed; }
.wp-level-strip__name { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wp-level-strip__say { display: flex; flex-direction: column; gap: 2px; margin: 0; padding: 0 var(--wp-space-2); animation: wp-level-say 220ms ease-out; }
.wp-level-strip__say-name { font-size: var(--wp-text-sm); font-weight: 600; color: var(--wp-accent-text); }
.wp-level-strip[data-tier="none"] .wp-level-strip__say-name { color: var(--wp-text-muted); }
.wp-level-strip__say-hint { font-size: var(--wp-text-sm); line-height: 1.35; color: var(--wp-text-muted); }
.wp-level-strip[data-size="sm"] { gap: var(--wp-space-2); }
.wp-level-strip[data-size="sm"] .wp-level-strip__track { padding: 2px; }
.wp-level-strip[data-size="sm"] .wp-level-strip__glide { top: 2px; bottom: 2px; left: calc(2px + var(--wp-ls-i) * (100% - 4px) / var(--wp-ls-n)); width: calc((100% - 4px) / var(--wp-ls-n)); }
.wp-level-strip[data-size="sm"] .wp-level-strip__cell { gap: 2px; padding: 4px 1px 3px; font-size: 10px; }
.wp-level-strip[data-size="sm"] .wp-level-strip__say { flex-direction: row; flex-wrap: wrap; gap: 0 6px; padding: 0 var(--wp-space-1); }
.wp-level-strip[data-size="sm"] .wp-level-strip__say-name,
.wp-level-strip[data-size="sm"] .wp-level-strip__say-hint { font-size: var(--wp-text-xs); }
@keyframes wp-level-say { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) {
  .wp-level-strip__glide, .wp-level-strip__cell { transition: none; }
  .wp-level-strip__say { animation: none; }
}
</style>
