<script setup lang="ts">
import PostCard from "@kit/PostCard.vue";
import type { PostCardData } from "@kit/post-card";

/** A flat drawing standing in for an example picture. */
const picture = (sky: string, hill: string): string =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="${sky}"/><circle cx="82" cy="38" r="14" fill="white" fill-opacity=".8"/><path d="M0 84l38-30 30 24 22-16 30 24v34H0z" fill="${hill}"/></svg>`)}`;

const cards: PostCardData[] = [
  {
    slug: "aspen/sunset-kit", title: "Sunset Kit", kind: "bundle", stars: 42, downloads: 1280, featured: true,
    description: "Everything for a sunset scene.",
    pictures: [{ src: picture("goldenrod", "maroon"), alt: "Hills at sunset" }, { src: picture("salmon", "indigo"), alt: "Hills at dusk" }],
    preview: { rows: [], total: 4, counts: { wildcard: 3, constraint: 1 } },
  },
  {
    slug: "dumi/warm-palette", title: "Warm Palette", kind: "module", subtype: "wildcard", stars: 42, downloads: 1280,
    description: "Warm sunset colours, weighted toward amber and rose.",
    preview: { rows: [{ text: "amber haze" }, { text: "rose gold" }, { text: "burnt orange" }, { text: "dusky violet" }], total: 24 },
  },
  {
    slug: "kestrel/adventurers", title: "Fantasy Adventurers", kind: "bundle", stars: 7, downloads: 96, description: "Ancestry, class and gear that fit together.",
    preview: { rows: [{ text: "Ancestry", type: "wildcard" }, { text: "Class", type: "wildcard" }, { text: "Gear fits the class", type: "constraint" }], total: 5, counts: { wildcard: 4, constraint: 1 } },
  },
  {
    slug: "kestrel/film-settings", kind: "module", subtype: "fixed_values", stars: 3, downloads: 40, description: "One film stock for the whole prompt.",
    preview: { rows: [{ name: "stock", text: "Kodak Portra 400" }, { name: "lens", text: "50mm, f/1.8" }], total: 2 },
  },
  {
    slug: "aspen/scene-line", title: "Scene line", kind: "module", subtype: "combine", stars: 5, downloads: 61, description: "Puts subject, place and light in one sentence.",
    preview: { rows: [{ text: "$subject in $place, $light" }], total: 3 },
  },
  {
    slug: "dumi/style-negatives", title: "Style negatives", kind: "module", subtype: "derivation", stars: 9, downloads: 130, description: "Adds the negatives each style needs.",
    preview: { rows: [{ name: "$style is watercolour", text: "avoid photo, 3d render" }, { text: "avoid blurry" }], total: 4 },
  },
  {
    slug: "kestrel/gear-fits", title: "Gear fits the class", kind: "module", subtype: "constraint", stars: 2, downloads: 18, rating: "suggestive",
    description: "Wizards carry staves, knights carry swords.",
    preview: { rows: [{ name: "knight", rel: "exclude", text: "staff" }, { name: "wizard", rel: "boost", text: "staff" }], total: 6 },
  },
  {
    slug: "aspen/two-pass-portrait", title: "Two-pass portrait", kind: "workflow", stars: 6, downloads: 54, description: "Draws small, then sharpens.",
    preview: { rows: [{ text: "KSampler" }, { text: "CLIPTextEncode" }, { text: "WP_Context" }], total: 14 },
  },
  { slug: "kestrel/old-rules", kind: "module", subtype: "wildcard", stars: 0, downloads: 3, deleted: true },
];
const explicit: PostCardData = {
  slug: "kestrel/after-dark", title: "After dark", kind: "module", subtype: "wildcard", stars: 12, downloads: 210, rating: "nsfw",
  description: "Covered: the author's words stay blurred on the card.", preview: { rows: [{ text: "first value" }, { text: "second value" }], total: 2 },
};
const covered: PostCardData = {
  slug: "aspen/beach-days", title: "Beach days", kind: "module", subtype: "wildcard", stars: 4, downloads: 77, rating: "suggestive",
  description: "Only the picture is covered.", pictures: [{ src: picture("skyblue", "sandybrown"), covered: true }],
};
</script>

<template>
  <div class="wp-post-grid wp-kit__stack--wide">
    <PostCard v-for="(c, i) in cards" :key="c.slug" :post="c" :starred="i === 0" href="#post-card" />
    <PostCard :post="explicit" covered href="#post-card" />
    <PostCard :post="covered" href="#post-card" />
  </div>
</template>
