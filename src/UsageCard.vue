<script setup lang="ts">
/**
 * UsageCard: what an AI answer cost and how full the chat's context is, for
 * a popover under the answer or on a context meter. Three sections, each
 * shown only when its numbers are given:
 *
 *   Context      how much of the model's window is used, a bar split by
 *                what fills it (instructions, tools, library, messages) and
 *                what is free
 *   This answer  tokens read (and how many came from the cache), written
 *                (and how many of those were thinking), model calls
 *   Time         the whole answer, the model, the tools, the first token,
 *                the speed
 *
 *   <UsageCard
 *     :context="{ used: 27346, window: 200000, about: true, parts: [
 *       { label: 'Instructions', tokens: 4210, tone: 'accent' }, … ] }"
 *     :tokens="{ read: 26965, cached: 22410, written: 381, calls: 2 }"
 *     :time="{ totalMs: 41200, modelMs: 33800, toolsMs: 6900, firstTokenMs: 1900, tokensPerSecond: 48 }"
 *   />
 *
 * Display only: it takes numbers and emits nothing. Numbers the server
 * estimated get a "~".
 */
import { computed } from "vue";
import { tokensShort } from "./usage-format";

export type UsageTone = "accent" | "teal" | "amber" | "info" | "muted";

export interface UsagePart {
  label: string;
  tokens: number;
  tone?: UsageTone | undefined;
}

export interface UsageContext {
  used: number;
  window: number;
  /** The count is an estimate (no count from the server). */
  estimated?: boolean | undefined;
  /** The window is a cloud model's usual size, not one the server said. */
  about?: boolean | undefined;
  /** What fills the used part; drawn in this order. */
  parts?: UsagePart[] | undefined;
}

export interface UsageTokens {
  read?: number | undefined;
  cached?: number | undefined;
  written?: number | undefined;
  /** Of `written`, the reasoning. */
  thinking?: number | undefined;
  calls?: number | undefined;
}

export interface UsageTime {
  totalMs?: number | undefined;
  modelMs?: number | undefined;
  toolsMs?: number | undefined;
  firstTokenMs?: number | undefined;
  tokensPerSecond?: number | undefined;
}

const props = defineProps<{
  context?: UsageContext | null | undefined;
  tokens?: UsageTokens | null | undefined;
  time?: UsageTime | null | undefined;
  /** Heading of the tokens section ("This answer"). */
  tokensLabel?: string | undefined;
}>();

const num = (n: number): string => Math.round(n).toLocaleString("en-US");
const isNum = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n >= 0;
const secs = (ms: number): string => (ms < 10_000 ? `${(ms / 1000).toFixed(1)} s`
  : ms < 60_000 ? `${Math.round(ms / 1000)} s`
    : `${Math.floor(ms / 60_000)} min ${Math.round((ms % 60_000) / 1000)} s`);

const ctx = computed(() => {
  const c = props.context;
  if (!c || !isNum(c.used) || !isNum(c.window) || c.window <= 0) return null;
  const tilde = c.estimated || c.about ? "~" : "";
  const parts = (c.parts ?? []).filter((p) => isNum(p.tokens) && p.tokens > 0).map((p) => ({
    label: p.label,
    tone: p.tone ?? "muted",
    value: `~${tokensShort(p.tokens)}`,
    width: `${Math.min(100, (p.tokens / c.window) * 100)}%`,
  }));
  const used = Math.min(c.used, c.window);
  return {
    pct: `${Math.round((used / c.window) * 100)}%`,
    of: `${tilde}${tokensShort(c.used)} of ${tokensShort(c.window)}${c.about ? " (usual size)" : ""}`,
    parts,
    // With no breakdown the bar is one fill.
    fill: parts.length ? "" : `${Math.max(1, (used / c.window) * 100)}%`,
    free: `${tilde}${tokensShort(Math.max(0, c.window - c.used))}`,
  };
});

const tok = computed(() => {
  const t = props.tokens;
  if (!t || !(isNum(t.read) || isNum(t.written))) return null;
  const share = isNum(t.read) && t.read > 0 && isNum(t.cached) && t.cached > 0
    ? `${num(t.cached)} · ${Math.round((t.cached / t.read) * 100)}%` : "";
  return {
    calls: isNum(t.calls) && t.calls > 0 ? `${t.calls} model call${t.calls === 1 ? "" : "s"}` : "",
    read: isNum(t.read) ? num(t.read) : "",
    cached: share,
    written: isNum(t.written) ? num(t.written) : "",
    thinking: isNum(t.thinking) && t.thinking > 0 ? num(t.thinking) : "",
  };
});

const tim = computed(() => {
  const t = props.time;
  if (!t) return null;
  const rows: Array<{ label: string; value: string }> = [];
  if (isNum(t.modelMs)) rows.push({ label: "Model", value: secs(t.modelMs) });
  if (isNum(t.toolsMs)) rows.push({ label: "Tools", value: secs(t.toolsMs) });
  if (isNum(t.firstTokenMs)) rows.push({ label: "First token", value: secs(t.firstTokenMs) });
  if (isNum(t.tokensPerSecond) && t.tokensPerSecond > 0) {
    rows.push({ label: "Speed", value: `${t.tokensPerSecond < 10 ? t.tokensPerSecond.toFixed(1) : Math.round(t.tokensPerSecond)} tokens/s` });
  }
  if (!rows.length && !isNum(t.totalMs)) return null;
  return { total: isNum(t.totalMs) ? secs(t.totalMs) : "", rows };
});
</script>

<template>
  <div class="wp-usage-card">
    <section v-if="ctx" class="wp-usage-card__sec" data-test="usage-context">
      <header class="wp-usage-card__head"><span>Context</span><span>{{ ctx.of }}</span></header>
      <p class="wp-usage-card__big"><strong>{{ ctx.pct }}</strong> of the context used</p>
      <div
        class="wp-usage-card__bar"
        role="meter"
        aria-label="Context used"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="parseInt(ctx.pct, 10)"
      >
        <span v-if="ctx.fill" class="wp-usage-card__seg" data-tone="accent" :style="{ width: ctx.fill }" />
        <span v-for="p in ctx.parts" :key="p.label" class="wp-usage-card__seg" :data-tone="p.tone" :style="{ width: p.width }" />
      </div>
      <dl v-if="ctx.parts.length" class="wp-usage-card__rows">
        <div v-for="p in ctx.parts" :key="p.label" class="wp-usage-card__row">
          <dt><span class="wp-usage-card__key" :data-tone="p.tone" aria-hidden="true" />{{ p.label }}</dt>
          <dd>{{ p.value }}</dd>
        </div>
        <div class="wp-usage-card__row wp-usage-card__row--dim">
          <dt><span class="wp-usage-card__key wp-usage-card__key--free" aria-hidden="true" />Free</dt>
          <dd>{{ ctx.free }}</dd>
        </div>
      </dl>
    </section>

    <section v-if="tok" class="wp-usage-card__sec" data-test="usage-tokens">
      <header class="wp-usage-card__head"><span>{{ tokensLabel ?? "This answer" }}</span><span>{{ tok.calls }}</span></header>
      <dl class="wp-usage-card__rows">
        <div v-if="tok.read" class="wp-usage-card__row"><dt>Read</dt><dd>{{ tok.read }}</dd></div>
        <div v-if="tok.cached" class="wp-usage-card__row wp-usage-card__row--sub"><dt>from the cache</dt><dd>{{ tok.cached }}</dd></div>
        <div v-if="tok.written" class="wp-usage-card__row"><dt>Written</dt><dd>{{ tok.written }}</dd></div>
        <div v-if="tok.thinking" class="wp-usage-card__row wp-usage-card__row--sub"><dt>of it thinking</dt><dd>{{ tok.thinking }}</dd></div>
      </dl>
    </section>

    <section v-if="tim" class="wp-usage-card__sec" data-test="usage-time">
      <header class="wp-usage-card__head"><span>Time</span><span>{{ tim.total }}</span></header>
      <dl v-if="tim.rows.length" class="wp-usage-card__rows">
        <div v-for="r in tim.rows" :key="r.label" class="wp-usage-card__row"><dt>{{ r.label }}</dt><dd>{{ r.value }}</dd></div>
      </dl>
    </section>
  </div>
</template>

<style scoped>
.wp-usage-card { display: flex; flex-direction: column; gap: var(--wp-space-3); min-width: 0; font-family: var(--wp-font-sans); font-size: var(--wp-text-sm); color: var(--wp-text); }
.wp-usage-card__sec { display: flex; flex-direction: column; gap: 6px; }
.wp-usage-card__sec + .wp-usage-card__sec { padding-top: var(--wp-space-3); border-top: 1px solid var(--wp-border); }
.wp-usage-card__head { display: flex; align-items: baseline; justify-content: space-between; gap: var(--wp-space-2); font-size: var(--wp-text-xs); color: var(--wp-text-dim); }
.wp-usage-card__head > span:first-child { font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; }
.wp-usage-card__big { margin: 0; color: var(--wp-text-muted); }
.wp-usage-card__big strong { margin-right: 4px; font-size: 20px; font-weight: 600; color: var(--wp-text); }
.wp-usage-card__bar { display: flex; height: 6px; overflow: hidden; border-radius: var(--wp-radius-cap, 999px); background: var(--wp-bg-4); }
.wp-usage-card__seg { min-width: 2px; height: 100%; }
.wp-usage-card__rows { display: flex; flex-direction: column; gap: 4px; margin: 0; }
.wp-usage-card__row { display: flex; align-items: center; justify-content: space-between; gap: var(--wp-space-3); }
.wp-usage-card__row dt { display: inline-flex; align-items: center; gap: 7px; min-width: 0; color: var(--wp-text-muted); }
.wp-usage-card__row dd { margin: 0; font-variant-numeric: tabular-nums; white-space: nowrap; }
.wp-usage-card__row--sub dt { padding-left: 14px; color: var(--wp-text-dim); }
.wp-usage-card__row--sub dd, .wp-usage-card__row--dim dd, .wp-usage-card__row--dim dt { color: var(--wp-text-dim); }
.wp-usage-card__key { flex: none; width: 8px; height: 8px; border-radius: min(2px, var(--wp-radius-cap, 999px)); }
.wp-usage-card__key--free { box-sizing: border-box; border: 1px solid var(--wp-border-strong); }
.wp-usage-card [data-tone="accent"] { background: var(--wp-accent); }
.wp-usage-card [data-tone="teal"] { background: var(--wp-teal); }
.wp-usage-card [data-tone="amber"] { background: var(--wp-amber); }
.wp-usage-card [data-tone="info"] { background: var(--wp-info); }
.wp-usage-card [data-tone="muted"] { background: var(--wp-text-dim); }
</style>
