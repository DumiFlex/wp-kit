<script setup lang="ts">
/**
 * A community post as a card: its type and what it holds, title, description,
 * author, stars and downloads. On top a strip of up to three example pictures;
 * a post without any shows a look inside instead, drawn for its type (a
 * wildcard's options, a fixed value's variables, a combine's template, a
 * derivation's or constraint's rules, a bundle's items, a workflow's nodes).
 *
 * `covered` blurs the words the author wrote (an explicit post for someone who
 * picked Blur); the post's own page offers to show them. A picture is blurred
 * by its own `covered`: hand it the small blurred copy as `src`, since a blur
 * drawn here only hides what the browser has loaded.
 *
 * A picture with a `clip` is the still of a short video, which plays silently
 * while the pointer rests on it; a covered one never does.
 *
 * The whole card is one link. It renders an `<a>` by default; pass the app's
 * router link as `as` (and its `to`) so the kit never imports a router:
 *
 *   <PostCard :as="RouterLink" :to="`/p/${post.slug}`" :post="card(post)" />
 *   <PostCard href="/p/dumi/warm" :post="…" />
 *   <PostCard as="button" type="button" :post="…" @click="open" />
 *
 * Lay cards out in a `.wp-post-grid` (post-grid.css) so rows line up; the
 * skeleton uses the same grid.
 */
import { computed, type Component } from "vue";
import Avatar from "./Avatar.vue";
import Chip from "./Chip.vue";
import ClipThumb from "./ClipThumb.vue";
import Icon from "./Icon.vue";
import { itemType, kindColour, kindIcon, moduleSubtype } from "./kind-colour";
import { postSummary, postTitle, relationWords, typeLabel, type PostCardData } from "./post-card";
import { RATING_LABEL, RATING_TONE } from "./rating";
import "./post-grid.css";

const props = withDefaults(defineProps<{
  post: PostCardData;
  /** The viewer starred it: the star in the footer fills. */
  starred?: boolean | undefined;
  /** Blur the description and preview. */
  covered?: boolean | undefined;
  /** Element or component for the link, e.g. the app's RouterLink. */
  as?: string | Component | undefined;
}>(), { starred: false, covered: false, as: "a" });

const type = computed(() => itemType(props.post.kind, props.post.subtype));
const author = computed(() => props.post.slug.split("/")[0] ?? "");
const title = computed(() => postTitle(props.post));
const summary = computed(() => postSummary(type.value, props.post.preview));
const pictures = computed(() => (props.post.pictures ?? []).slice(0, 3));
const rows = computed(() => (props.post.preview?.rows ?? []).filter((r) => r.text.trim() || r.name?.trim()));
const more = computed(() => Math.max(0, (props.post.preview?.total ?? 0) - rows.value.length));
const marked = computed(() => !!props.post.deleted || !!props.post.featured || (!!props.post.rating && props.post.rating !== "sfw"));

/** A template cut at its variables, so they can wear their colour. */
const template = computed(() =>
  (rows.value[0]?.text ?? "").split(/(\$[A-Za-z_][\w.]*)/).filter(Boolean).map((text) => ({ text, isVar: /^\$[A-Za-z_]/.test(text) })),
);

function rowColour(rowType: string | undefined): string | undefined {
  const t = moduleSubtype(rowType ?? "");
  return t ? kindColour(t) : undefined;
}
</script>

<template>
  <component
    :is="as"
    class="wp-post-card"
    :data-type="type"
    :data-featured="post.featured || undefined"
    :data-deleted="post.deleted || undefined"
  >
    <div v-if="pictures.length" class="wp-post-card__pics">
      <span v-for="(p, i) in pictures" :key="i" class="wp-post-card__pic" :data-covered="p.covered || undefined">
        <ClipThumb v-if="p.clip && !p.covered" :poster="p.src" :src="p.clip.src" :seconds="p.clip.seconds" :alt="p.alt" />
        <img v-else :src="p.src" :alt="p.covered ? '' : (p.alt ?? '')" loading="lazy" decoding="async">
        <Icon v-if="p.covered" class="wp-post-card__pic-off" name="eye-slash" :size="14" />
      </span>
    </div>

    <div class="wp-post-card__body">
      <div class="wp-post-card__top">
        <span class="wp-post-card__type" :style="{ '--wp-chip-c': kindColour(type) }">
          <Icon :name="kindIcon(type)" :size="12" />{{ typeLabel(type) }}
        </span>
        <span v-if="summary" class="wp-post-card__holds">{{ summary }}</span>
      </div>

      <div v-if="marked" class="wp-post-card__badges">
        <Chip v-if="post.deleted" tone="danger" icon="trash">Deleted</Chip>
        <Chip v-if="post.rating && post.rating !== 'sfw'" :tone="RATING_TONE[post.rating]">{{ RATING_LABEL[post.rating] }}</Chip>
        <Chip v-if="post.featured" tone="warn" icon="star-fill">Featured</Chip>
      </div>

      <div class="wp-post-card__title">{{ title }}</div>

      <p v-if="post.description" class="wp-post-card__desc" :data-covered="covered || undefined" :aria-hidden="covered || undefined">{{ post.description }}</p>

      <div
        v-if="!pictures.length && rows.length"
        class="wp-post-card__inside"
        :data-covered="covered || undefined"
        :aria-hidden="covered || undefined"
      >
        <p v-if="type === 'wildcard'" class="wp-post-card__options">
          <template v-for="(r, i) in rows" :key="i"><span v-if="i" class="wp-post-card__sep" aria-hidden="true"> · </span><span class="wp-post-card__option">{{ r.text }}</span></template>
          <span v-if="more" class="wp-post-card__more"> +{{ more.toLocaleString() }}</span>
        </p>
        <p v-else-if="type === 'combine'" class="wp-post-card__template">
          <span v-for="(t, i) in template" :key="i" :class="{ 'wp-post-card__var': t.isVar }">{{ t.text }}</span>
        </p>
        <ul v-else class="wp-post-card__rows">
          <li v-for="(r, i) in rows.slice(0, 3)" :key="i" class="wp-post-card__row">
            <template v-if="type === 'fixed_values'">
              <span class="wp-post-card__var">${{ r.name }}</span><span class="wp-post-card__val">{{ r.text }}</span>
            </template>
            <template v-else-if="type === 'derivation'">
              <template v-if="r.name"><span class="wp-post-card__rel">if</span> {{ r.name }}<span class="wp-post-card__rel">, </span></template>
              <span v-else class="wp-post-card__rel">otherwise </span>{{ r.text }}
            </template>
            <template v-else-if="type === 'constraint'">
              {{ r.name }} <span class="wp-post-card__rel">{{ relationWords(r.rel) }}</span> {{ r.text }}
            </template>
            <template v-else-if="type === 'workflow'">{{ r.text }}</template>
            <template v-else>
              <Icon :name="kindIcon(r.type ?? '')" :size="11" :style="{ color: rowColour(r.type) }" />{{ r.text }}
            </template>
          </li>
        </ul>
      </div>

      <div class="wp-post-card__foot">
        <span class="wp-post-card__author">
          <Avatar :name="author" :src="post.avatarUrl" decorative class="wp-post-card__avatar" /><span class="wp-post-card__owner">{{ author }}</span>
        </span>
        <span class="wp-post-card__stat" :data-active="starred || undefined">
          <Icon :name="starred ? 'star-fill' : 'star'" :size="12" /><span class="wp-post-card__sr">Stars: </span>{{ post.stars.toLocaleString() }}
        </span>
        <span class="wp-post-card__stat">
          <Icon name="download" :size="12" /><span class="wp-post-card__sr">Downloads: </span>{{ post.downloads.toLocaleString() }}
        </span>
      </div>
    </div>
  </component>
</template>

<style scoped>
.wp-post-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  /* The page spaces its cards (a grid gap or margins); one set here would
     beat the page's rule, since scoped styles win ties. */
  padding: 0;
  font: 400 13px/1.45 var(--wp-font-sans);
  color: var(--wp-text);
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  background: var(--wp-bg-1);
  border: 1px solid var(--wp-border);
  border-radius: min(8px, var(--wp-radius-cap, 999px));
  transition: border-color var(--wp-motion-quick) ease, background var(--wp-motion-quick) ease;
}
.wp-post-card:hover { border-color: var(--wp-border-strong); }
.wp-post-card:hover .wp-post-card__title { color: var(--wp-accent-text-strong); }
.wp-post-card:focus-visible { outline: none; box-shadow: var(--wp-focus-ring); }
.wp-post-card[data-deleted] { opacity: 0.62; filter: grayscale(40%); }
.wp-post-card[data-deleted]:hover { opacity: 0.85; filter: none; }

.wp-post-card__pics { display: flex; flex: none; gap: 2px; height: 112px; }
.wp-post-card__pic { position: relative; flex: 1; min-width: 0; overflow: hidden; background: var(--wp-bg-3); }
.wp-post-card__pic > * { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; }
/* The blurred copy is a few pixels wide: grown past the edges so its rim
   doesn't show. */
.wp-post-card__pic[data-covered] img { filter: blur(8px); transform: scale(1.15); }
.wp-post-card__pic-off {
  position: absolute; inset: 0; display: grid; place-items: center;
  color: var(--wp-on-media); background: color-mix(in srgb, var(--wp-scrim) 45%, transparent);
}

.wp-post-card__body { display: flex; flex: 1; flex-direction: column; gap: 6px; min-width: 0; padding: 14px 16px 12px; }
.wp-post-card__top { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-width: 0; font-size: 12px; }
.wp-post-card__type { display: inline-flex; flex: none; align-items: center; gap: 6px; font-weight: 600; color: color-mix(in oklab, var(--wp-chip-c) 78%, var(--wp-text)); }
.wp-post-card__holds { overflow: hidden; color: var(--wp-text-dim); white-space: nowrap; text-overflow: ellipsis; }
.wp-post-card__badges { display: flex; flex-wrap: wrap; gap: 6px; }
.wp-post-card__title {
  display: -webkit-box; overflow: hidden; font-size: 16px; font-weight: 600; line-height: 1.35; overflow-wrap: anywhere;
  -webkit-line-clamp: 2; -webkit-box-orient: vertical;
  transition: color var(--wp-motion-quick) ease;
}
.wp-post-card__desc {
  display: -webkit-box; margin: 0; overflow: hidden; color: var(--wp-text-muted); overflow-wrap: anywhere; text-wrap: pretty;
  -webkit-line-clamp: 2; -webkit-box-orient: vertical;
}
.wp-post-card__desc[data-covered], .wp-post-card__inside[data-covered] { filter: blur(6px); user-select: none; }

.wp-post-card__inside {
  margin-top: 4px; padding: 9px 11px; overflow: hidden; font-size: 12px; line-height: 1.65; color: var(--wp-text-muted);
  background: var(--wp-bg-3); border-radius: min(6px, var(--wp-radius-cap, 999px));
}
.wp-post-card__options, .wp-post-card__template {
  display: -webkit-box; margin: 0; overflow: hidden; overflow-wrap: anywhere;
  -webkit-line-clamp: 3; -webkit-box-orient: vertical;
}
.wp-post-card__option { color: var(--wp-text); }
.wp-post-card__sep, .wp-post-card__more, .wp-post-card__rel { color: var(--wp-text-dim); }
.wp-post-card__template { font-family: var(--wp-font-mono); }
.wp-post-card__var { font-family: var(--wp-font-mono); color: var(--wp-accent-text); }
.wp-post-card__rows { margin: 0; padding: 0; list-style: none; }
.wp-post-card__row { overflow: hidden; color: var(--wp-text); white-space: nowrap; text-overflow: ellipsis; }
.wp-post-card__row :deep(.pi) { margin-right: 7px; vertical-align: -1px; }
.wp-post-card__val { margin-left: 8px; }

.wp-post-card__foot { display: flex; align-items: center; gap: 12px; margin-top: auto; padding-top: 8px; color: var(--wp-text-muted); }
.wp-post-card__author { display: inline-flex; flex: 1; align-items: center; gap: 6px; min-width: 0; }
.wp-post-card__owner { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.wp-post-card__avatar { --_s: 18px; }
.wp-post-card__stat { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-variant-numeric: tabular-nums; }
.wp-post-card__stat[data-active] :deep(.pi) { color: var(--wp-accent-text); }
.wp-post-card__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) {
  .wp-post-card, .wp-post-card__title { transition: none; }
}
</style>
