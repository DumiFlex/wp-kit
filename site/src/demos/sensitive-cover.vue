<script setup lang="ts">
import { ref } from "vue";
import SensitiveCover from "@kit/SensitiveCover.vue";
import { demoImage } from "./_images";

const text = ref(true);
const picture = ref(true);
</script>

<template>
  <div class="wp-kit__stack wp-kit__stack--wide">
    <SensitiveCover v-model:covered="text" label="Explicit text" rehide>
      <p>The words an author wrote about an explicit pack. They stay blurred until someone asks for them.</p>
    </SensitiveCover>
    <div style="width: 220px">
      <SensitiveCover v-model:covered="picture" label="Suggestive picture" rehide>
        <template #preview><img :src="demoImage(2, 32, 32)" alt="" style="display: block; width: 220px; height: 220px"></template>
        <img :src="demoImage(2)" alt="A demo picture" style="display: block; width: 220px; height: 220px; object-fit: cover">
      </SensitiveCover>
    </div>
  </div>
</template>
