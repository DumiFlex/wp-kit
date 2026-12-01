<script setup lang="ts">
import UsageCard from "@kit/UsageCard.vue";

const context = {
  used: 27346, window: 200000, about: true,
  parts: [
    { label: "Instructions", tokens: 4210, tone: "accent" as const },
    { label: "Tools", tokens: 7840, tone: "teal" as const },
    { label: "Library summary", tokens: 3120, tone: "amber" as const },
    { label: "Messages", tokens: 12176, tone: "info" as const },
  ],
};
</script>

<template>
  <div class="wp-kit__stack wp-kit__stack--wide" style="max-width: 320px">
    <p class="wp-kit__caption">A cloud model, every section</p>
    <UsageCard
      :context="context"
      :tokens="{ read: 26965, cached: 22410, written: 381, calls: 2 }"
      :time="{ totalMs: 41200, modelMs: 33800, toolsMs: 6900, firstTokenMs: 1900, tokensPerSecond: 48 }"
    />
    <p class="wp-kit__caption">A local server with no cache count</p>
    <UsageCard :context="{ used: 31800, window: 262144 }" :tokens="{ read: 31204, written: 612, thinking: 410, calls: 3 }" :time="{ totalMs: 66500, modelMs: 58200, toolsMs: 3100, tokensPerSecond: 21 }" />
  </div>
</template>
