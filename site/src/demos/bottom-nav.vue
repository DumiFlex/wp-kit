<script setup lang="ts">
import { ref } from "vue";
import BottomNav, { type BottomNavItem } from "@kit/BottomNav.vue";

const here = ref("browse");
const items: BottomNavItem[] = [
  { id: "browse", label: "Browse", icon: "th-large" },
  { id: "library", label: "Library", icon: "bookmark" },
  { id: "share", label: "Share", icon: "plus" },
  { id: "news", label: "News", icon: "bell", count: 2 },
];
</script>

<template>
  <div class="wp-kit-phone">
    <p>The page scrolls above the bar.</p>
    <BottomNav label="Demo places" :items="items" :current="here" @select="here = $event" />
  </div>
</template>

<style scoped>
.wp-kit-phone {
  display: flex; flex-direction: column; justify-content: space-between; width: 340px; max-width: 100%; height: 180px; overflow: auto;
  border: 1px solid var(--wp-border); border-radius: var(--wp-radius-lg); background: var(--wp-bg);
}
.wp-kit-phone p { margin: 0; padding: 16px; font-size: 13px; color: var(--wp-text-muted); }
</style>
