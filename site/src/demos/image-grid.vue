<script setup lang="ts">
import { ref } from "vue";
import ImageGrid from "@kit/ImageGrid.vue";
import { demoImage } from "./_images";

const outputs = Array.from({ length: 6 }, (_, i) => ({
  id: `img-${i}`, src: demoImage(i), alt: `Output ${i + 1}`, caption: `seed ${1000 + i * 17}`,
}));
const frames = [
  ...Array.from({ length: 4 }, (_, i) => ({ id: `f-${i}`, src: demoImage(i + 6, 384, 512), alt: `Frame ${i + 1}` })),
  { id: "f-wait", src: "", alt: "Frame 5 (rendering)" },
];
const covered = ref(true);
const keep = ref<string[]>(["f-1"]);
</script>

<template>
  <div class="wp-kit__stack wp-kit__stack--wide">
    <ImageGrid :images="outputs" :min-size="110" aria-label="Outputs" />
    <ImageGrid v-model:selected="keep" :images="frames" selectable :aspect="0.75" :min-size="90" gap="sm" aria-label="Frames" />
    <p class="wp-kit__caption">{{ keep.length }} selected. One screenshot at its own shape: aspect="auto", :columns="1", hint</p>
    <ImageGrid :images="[{ id: 'shot', src: outputs[0]?.src ?? '', alt: 'A screenshot' }]" aspect="auto" :columns="1" hint aria-label="Screenshot" />
    <p class="wp-kit__caption">A picture with a cover: blurred until Show, then it opens like the others</p>
    <ImageGrid
      :images="[
        { id: 'safe', src: demoImage(3), alt: 'A safe picture' },
        { id: 'adult', src: demoImage(4), alt: 'A covered picture', cover: covered ? { label: 'Suggestive picture', src: demoImage(4, 32, 32) } : undefined },
      ]"
      :min-size="150"
      aria-label="With a cover"
      @reveal="covered = false"
    />
  </div>
</template>
