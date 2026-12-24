<script setup lang="ts">
/**
 * A short video in a list: its still, with a badge that says it plays and for
 * how long. Point at it and it plays, silent and on repeat; move away and the
 * still is back. The file isn't loaded before that, and nothing plays by
 * itself for people who ask their system for less motion. It fills its box.
 *
 *   <ClipThumb poster="still.webp" src="clip.mp4" :seconds="5" alt="A robot wakes up" />
 *
 * It is a picture, not a player: put it in a button that opens the Lightbox,
 * which has the controls and the sound. `active` plays it from outside, e.g.
 * while that button has the keyboard's focus. ImageGrid and PostCard draw it
 * for a picture with a `clip`.
 */
import { computed, onBeforeUnmount, ref } from "vue";
import Icon from "./Icon.vue";
import { clipLength, wantsLessMotion } from "./clip";

const props = withDefaults(defineProps<{
  /** The still shown while it doesn't play. */
  poster: string;
  /** The video file. */
  src: string;
  alt?: string | undefined;
  seconds?: number | undefined;
  /** Play without the pointer on it. */
  active?: boolean | undefined;
}>(), { alt: "", active: false });

const emit = defineEmits<{ (e: "error"): void }>();

/** Long enough that a pointer passing over a page of clips loads none. */
const REST_MS = 150;
const over = ref(false);
const running = ref(false);
/** It wouldn't play here: stay with the still. */
const broken = ref(false);
let timer = 0;

const playing = computed(() => (over.value || props.active) && !broken.value && !wantsLessMotion());

function enter(ev: PointerEvent): void {
  // A finger opens it; it doesn't rest on it.
  if (ev.pointerType === "touch") return;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => { over.value = true; }, REST_MS);
}

function leave(): void {
  window.clearTimeout(timer);
  over.value = false;
  running.value = false;
}

function fail(): void {
  broken.value = true;
  running.value = false;
}

onBeforeUnmount(() => window.clearTimeout(timer));
</script>

<template>
  <span class="wp-clip-thumb" @pointerenter="enter" @pointerleave="leave">
    <img class="wp-clip-thumb__media" :src="poster" :alt="alt" loading="lazy" decoding="async" @error="emit('error')">
    <!-- Over the still, seen once it has a picture to show, so nothing flashes. -->
    <video
      v-if="playing"
      class="wp-clip-thumb__media wp-clip-thumb__video"
      :data-running="running || undefined"
      :src="src"
      autoplay
      loop
      muted
      playsinline
      disablepictureinpicture
      tabindex="-1"
      aria-hidden="true"
      @playing="running = true"
      @error="fail"
    />
    <span class="wp-clip-thumb__badge" aria-hidden="true"><Icon name="play" :size="10" />{{ seconds ? clipLength(seconds) : "Clip" }}</span>
  </span>
</template>

<style scoped>
.wp-clip-thumb { position: relative; display: block; width: 100%; height: 100%; overflow: hidden; }
.wp-clip-thumb__media { display: block; width: 100%; height: 100%; object-fit: inherit; object-position: inherit; }
.wp-clip-thumb__video { position: absolute; inset: 0; opacity: 0; pointer-events: none; }
.wp-clip-thumb__video[data-running] { opacity: 1; }
.wp-clip-thumb__badge {
  position: absolute; bottom: 6px; left: 6px; display: inline-flex; align-items: center; gap: 4px;
  padding: 2px 6px; border-radius: min(4px, var(--wp-radius-cap, 999px));
  background: var(--wp-scrim); color: var(--wp-on-media);
  font: 500 var(--wp-text-xs)/1.3 var(--wp-font-sans); font-variant-numeric: tabular-nums; pointer-events: none;
}
</style>
