<script setup lang="ts">
import PostCard, { type PostCardData } from "@kit/PostCard.vue";

const day = 86_400_000;
const explicit: PostCardData = {
  slug: "kestrel/after-dark", kind: "module", subtype: "wildcard", stars: 12, downloads: 210, rating: "nsfw", version: 1,
  updatedAt: new Date(Date.now() - 5 * day).toISOString(),
  description: "Covered: the author's words stay blurred on the card.", samples: ["first value", "second value"], tags: ["evening"],
};
const cards: PostCardData[] = [
  {
    slug: "dumi/warm-palette", kind: "module", subtype: "wildcard", stars: 42, downloads: 1280,
    updatedAt: new Date(Date.now() - 2 * day).toISOString(), recommended: true, version: 3,
    description: "Warm sunset colours, weighted toward amber and rose.",
    samples: ["amber haze", "rose gold", "burnt orange", "dusky violet"], tags: ["palette", "warm", "sunset", "colour", "film"],
  },
  {
    slug: "aspen/sunset-kit", kind: "bundle", stars: 7, downloads: 96, featured: true, version: 2,
    updatedAt: new Date(Date.now() - 40 * day).toISOString(),
    bundleModules: { count: 3, names: ["palette", "mood", "style"] }, description: "Everything for a sunset scene.",
  },
  {
    slug: "kestrel/old-rules", kind: "module", subtype: "constraint", stars: 0, downloads: 3, rating: "suggestive", deleted: true,
    updatedAt: new Date(Date.now() - 400 * day).toISOString(),
  },
];
</script>

<template>
  <div class="wp-kit__grid">
    <PostCard v-for="(c, i) in cards" :key="c.slug" :post="c" :starred="i === 0" href="#post-card" />
    <PostCard :post="explicit" covered href="#post-card" />
  </div>
</template>
