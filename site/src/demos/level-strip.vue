<script setup lang="ts">
import { computed, ref } from "vue";
import LevelStrip, { type LevelOption } from "@kit/LevelStrip.vue";

type L = "auto" | "off" | "on" | "minimal" | "low" | "medium" | "high" | "xhigh" | "max";
const ALL: Record<L, LevelOption<L>> = {
  auto: { value: "auto", label: "Auto", kind: "auto", hint: "The model decides." },
  off: { value: "off", label: "Off", kind: "off", hint: "Answers straight away. Fastest." },
  on: { value: "on", label: "On", strength: 0.5, hint: "Thinks before it answers; this model has no levels." },
  minimal: { value: "minimal", label: "Minimal", short: "Min", hint: "A glance before it answers." },
  low: { value: "low", label: "Low", hint: "A quick think before it answers." },
  medium: { value: "medium", label: "Medium", short: "Med", hint: "Thinks it through." },
  high: { value: "high", label: "High", hint: "Takes its time on hard asks." },
  xhigh: { value: "xhigh", label: "Extra high", short: "XHigh", hint: "Thinks at length." },
  max: { value: "max", label: "Max", hint: "Everything it has. Slowest." },
};

/** A model's levels, the thinking ones graded 0..1 in order. */
function levels(keys: L[]): LevelOption<L>[] {
  const graded = keys.filter((k) => ALL[k].kind === undefined && k !== "on");
  return keys.map((k) => {
    const o = ALL[k];
    if (o.kind || k === "on") return o;
    const i = graded.indexOf(k);
    return { ...o, strength: graded.length > 1 ? i / (graded.length - 1) : 1 };
  });
}

const three = computed(() => levels(["auto", "off", "on"]));
const five = computed(() => levels(["auto", "off", "low", "medium", "high"]));
const eight = computed(() => levels(["auto", "off", "minimal", "low", "medium", "high", "xhigh", "max"]));
const a = ref<L>("on");
const b = ref<L>("medium");
const c = ref<L>("max");
</script>

<template>
  <div class="wp-kit__stack wp-kit__stack--wide" style="max-width: 340px">
    <p class="wp-kit__caption">On / off model (3)</p>
    <LevelStrip v-model="a" :levels="three" aria-label="Thinking, three levels" />
    <p class="wp-kit__caption">Five levels</p>
    <LevelStrip v-model="b" :levels="five" aria-label="Thinking, five levels" />
    <p class="wp-kit__caption">Eight levels (Minimal to Max): the marks shrink</p>
    <LevelStrip v-model="c" :levels="eight" aria-label="Thinking, eight levels" />
    <p class="wp-kit__caption">size="sm": compact, for a small popover</p>
    <LevelStrip v-model="b" :levels="five" size="sm" aria-label="Thinking, compact" />
  </div>
</template>
