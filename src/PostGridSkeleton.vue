<script setup lang="ts">
/**
 * The shape of a post grid while its first page loads: card-sized blocks in
 * the grid PostCards sit in. Used by every post grid (browse, profiles,
 * libraries, the embed).
 *
 *   <PostGridSkeleton v-if="loading" :count="6" />
 *
 * `label` is what screen readers hear once; pass `""` when the grid sits
 * inside another skeleton that already says it (ProfileSkeleton does).
 */
import Skeleton from "./Skeleton.vue";
import "./post-grid.css";

withDefaults(defineProps<{
  /** How many cards to draw. */
  count?: number | undefined;
  /** What screen readers hear. */
  label?: string | undefined;
}>(), { count: 6, label: "Loading posts" });
</script>

<template>
  <div class="wp-post-grid" data-testid="post-grid-skeleton">
    <Skeleton
      v-for="i in count"
      :key="i"
      class="wp-post-grid__blank"
      shape="block"
      height="208px"
      :label="i === 1 && label ? label : undefined"
    />
  </div>
</template>
