<script setup lang="ts">
import LevelMark from "@kit/LevelMark.vue";
</script>

<template>
  <div class="wp-kit__row" style="gap: 16px; color: var(--wp-accent-text)">
    <LevelMark kind="auto" :size="24" />
    <LevelMark kind="off" :size="24" />
    <LevelMark :strength="0" :size="24" />
    <LevelMark :strength="0.25" :size="24" />
    <LevelMark :strength="0.5" :size="24" />
    <LevelMark :strength="0.75" :size="24" />
    <LevelMark :strength="1" active :size="24" />
  </div>
</template>
