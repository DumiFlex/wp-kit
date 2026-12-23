<script setup lang="ts">
/**
 * The main places of a page as a bar along the bottom of a phone screen: an
 * icon over a label, the current place lit. Three to five items.
 *
 *   <BottomNav label="Main" :as="RouterLink" :items="places" :current="here" @select="act" />
 *
 * An item with a `link` renders the `as` component (an `<a>` by default) with
 * those props; one without is a button that emits `select` with its id.
 *
 * It sticks to the bottom of the screen and keeps clear of the phone's home
 * bar. Put it last in the page, after the content, and show it only at phone
 * widths.
 */
import type { Component } from "vue";
import Badge from "./Badge.vue";
import Icon from "./Icon.vue";

export interface BottomNavItem {
  id: string;
  label: string;
  /** PrimeIcons name, as for Icon. */
  icon: string;
  /** Props of the link, e.g. `{ to: "/browse" }` or `{ href: "/browse" }`. */
  link?: Record<string, unknown> | undefined;
  /** A small count on the icon (unread notifications); 0 shows nothing. */
  count?: number | undefined;
}

withDefaults(defineProps<{
  items: BottomNavItem[];
  /** The item the visitor is on. */
  current?: string | undefined;
  /** What the bar is, for screen readers. */
  label: string;
  /** Element or component for links, e.g. the app's RouterLink. */
  as?: string | Component | undefined;
}>(), { current: undefined, as: "a" });

const emit = defineEmits<{ (e: "select", id: string): void }>();
</script>

<template>
  <nav class="wp-bottom-nav" :aria-label="label">
    <component
      :is="it.link ? as : 'button'"
      v-for="it in items"
      :key="it.id"
      v-bind="it.link ?? { type: 'button', onClick: () => emit('select', it.id) }"
      class="wp-bottom-nav__item"
      :data-active="it.id === current || undefined"
      :aria-current="it.id === current ? 'page' : undefined"
    >
      <Badge v-if="it.count" :count="it.count"><Icon :name="it.icon" :size="18" /></Badge>
      <Icon v-else :name="it.icon" :size="18" />
      <span class="wp-bottom-nav__label">{{ it.label }}</span>
    </component>
  </nav>
</template>

<style scoped>
.wp-bottom-nav {
  position: sticky; bottom: 0; z-index: 30; display: flex; width: 100%;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  background: var(--wp-bg-1); border-top: 1px solid var(--wp-border);
}
.wp-bottom-nav__item {
  display: flex; flex: 1; flex-direction: column; align-items: center; justify-content: center; gap: 5px;
  min-width: 0; height: 56px; margin: 0; padding: 0 4px; border: 0; background: none;
  color: var(--wp-text-muted); font: 500 var(--wp-text-xs)/1 var(--wp-font-sans); text-decoration: none; cursor: pointer;
  transition: color var(--wp-motion-hover);
}
.wp-bottom-nav__item:hover { color: var(--wp-text); }
.wp-bottom-nav__item[data-active] { color: var(--wp-accent-text); }
.wp-bottom-nav__item:focus-visible { outline: none; box-shadow: inset 0 0 0 2px var(--wp-border-focus); }
.wp-bottom-nav__label { max-width: 100%; overflow: hidden; line-height: 1.2; white-space: nowrap; text-overflow: ellipsis; }
</style>
