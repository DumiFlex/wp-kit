<script setup lang="ts">
import { ref } from "vue";
import ClipThumb from "@kit/ClipThumb.vue";
import ImageGrid from "@kit/ImageGrid.vue";
import WpSwitch from "@kit/WpSwitch.vue";
import clip from "../assets/demo-clip.mp4";
import still from "../assets/demo-clip.jpg";
import { demoImage } from "./_images";

const active = ref(false);
</script>

<template>
  <div class="wp-kit__col">
    <p class="wp-kit__caption">Point at it: it plays, silent, and the still is back when you leave</p>
    <div style="width: 240px; height: 160px"><ClipThumb :poster="still" :src="clip" :seconds="4" :active="active" alt="Colours drifting" /></div>
    <div class="wp-kit__row"><WpSwitch v-model="active" aria-label="Play without the pointer" />active: plays without the pointer</div>
    <p class="wp-kit__caption">In an ImageGrid, next to a picture: a click opens the viewer with the controls and the sound</p>
    <ImageGrid
      :images="[
        { id: 'clip', src: still, alt: 'Colours drifting', clip: { src: clip, seconds: 4 } },
        { id: 'still', src: demoImage(3), alt: 'A picture' },
      ]"
      :min-size="150"
      aria-label="A clip and a picture"
    />
  </div>
</template>
