<script setup lang="ts">
/**
 * Content behind a blur until the person asks for it: an adult picture, the
 * text of an explicit post. While covered, what's inside can't be focused,
 * clicked or read by a screen reader, and one button shows it.
 *
 *   <SensitiveCover v-model:covered="covered" label="Explicit text">
 *     <p>{{ post.description }}</p>
 *   </SensitiveCover>
 *
 * The blur only hides: what's in the slot is still loaded. For a picture put
 * a tiny blurred copy in `preview` and the real one in the default slot, which
 * is then not drawn (so not loaded) until it is shown.
 *
 * `rehide` adds a small Hide button once shown.
 */
import { nextTick, ref } from "vue";
import Button from "./Button.vue";
import Icon from "./Icon.vue";

withDefaults(defineProps<{
  covered: boolean;
  /** What is behind it, e.g. "Suggestive picture". */
  label: string;
  /** The button that shows it. */
  action?: string | undefined;
  /** Offer a Hide button while it is shown. */
  rehide?: boolean | undefined;
}>(), { action: "Show", rehide: false });

const emit = defineEmits<{ (e: "update:covered", v: boolean): void }>();
const contentEl = ref<HTMLElement | null>(null);

async function show(): Promise<void> {
  emit("update:covered", false);
  // The button is gone now: leave focus on what it uncovered.
  await nextTick();
  contentEl.value?.focus({ preventScroll: true });
}
</script>

<template>
  <div class="wp-cover" :data-covered="covered || undefined">
    <div
      ref="contentEl"
      class="wp-cover__content"
      tabindex="-1"
      :inert="covered || undefined"
      :aria-hidden="covered || undefined"
    >
      <slot v-if="covered && $slots.preview" name="preview" />
      <slot v-else />
    </div>
    <div v-if="covered" class="wp-cover__over">
      <span class="wp-cover__label"><Icon name="eye-slash" :size="12" />{{ label }}</span>
      <Button size="sm" :aria-label="`${action}: ${label}`" @click="show">{{ action }}</Button>
    </div>
    <Button
      v-else-if="rehide"
      class="wp-cover__hide"
      size="sm"
      variant="ghost"
      icon="eye-slash"
      :aria-label="`Hide: ${label}`"
      @click="emit('update:covered', true)"
    >Hide</Button>
  </div>
</template>

<style scoped>
.wp-cover { position: relative; min-width: 0; }
.wp-cover[data-covered] { min-height: 72px; overflow: hidden; border-radius: var(--wp-radius); }
.wp-cover__content:focus { outline: none; }
.wp-cover[data-covered] .wp-cover__content { filter: blur(14px); user-select: none; pointer-events: none; }
.wp-cover__over {
  position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 8px; padding: 8px; text-align: center;
  background: color-mix(in oklab, var(--wp-bg-2) 55%, transparent);
}
.wp-cover__label {
  display: inline-flex; align-items: center; gap: 6px; color: var(--wp-text);
  font: 500 var(--wp-text-xs)/1.3 var(--wp-font-sans);
}
.wp-cover__hide { margin-top: 6px; }
</style>
