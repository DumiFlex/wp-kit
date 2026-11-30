<script setup lang="ts">
import LevelMark from "@kit/LevelMark.vue";
</script>

<template>
  <div class="wp-kit__row" style="gap: 16px; color: var(--wp-accent-text)">
    <LevelMark kind="auto" :size="22" />
    <LevelMark kind="off" :size="22" />
    <LevelMark :strength="0" :size="22" />
    <LevelMark :strength="0.3" :size="22" />
    <LevelMark :strength="0.5" :size="22" />
    <LevelMark :strength="0.9" :size="22" />
    <LevelMark :strength="1" glow :size="22" />
  </div>
</template>
