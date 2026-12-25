/**
 * What a PostCard shows and the words for it. Pure (no Vue), so an app can
 * build a card's data, or the same one-line summary, without the card.
 */
import type { ItemType } from "./kind-colour";
import type { Rating } from "./rating";

/** One line of a card's preview. Which fields it uses depends on the type:
 *
 *  - wildcard: `text` is an option
 *  - fixed_values: `name` is the variable, `text` its value
 *  - combine: `text` is the template
 *  - derivation: `name` is the test ("$mood is calm"; none for "otherwise"),
 *    `text` what it does
 *  - constraint: `name` and `text` are the two sides, `rel` the rule's mode
 *  - bundle: `text` is an item's name, `type` its type
 *  - workflow: `text` is a node's type, most used first
 */
export interface PostPreviewRow {
  text: string;
  name?: string | undefined;
  rel?: string | undefined;
  type?: string | undefined;
}

export interface PostPreview {
  rows: PostPreviewRow[];
  /** How many there are in all: options, values, variables, rules, items or
   *  nodes (of a workflow, whose rows name each type once). */
  total: number;
  /** A bundle's items by type, e.g. `{ wildcard: 3, constraint: 1 }`. */
  counts?: Record<string, number> | undefined;
}

export interface PostPicture {
  /** The small picture, or a blurred copy of it when `covered`. */
  src: string;
  alt?: string | undefined;
  /** The short video `src` is a still of. */
  clip?: { src: string; seconds?: number | undefined } | undefined;
  /** Shown blurred: the viewer hasn't asked for pictures of this rating. */
  covered?: boolean | undefined;
}

export interface PostCardData {
  /** `owner/name`: the author, and the title when there is none. */
  slug: string;
  title?: string | null | undefined;
  kind: "module" | "bundle" | "workflow";
  subtype?: ItemType | null | undefined;
  description?: string | undefined;
  avatarUrl?: string | null | undefined;
  stars: number;
  downloads: number;
  rating?: Rating | undefined;
  featured?: boolean | undefined;
  /** Soft-deleted: the card fades and says so. */
  deleted?: boolean | undefined;
  /** Example pictures, the first three are drawn. */
  pictures?: PostPicture[] | undefined;
  /** A look inside, drawn when there is no picture. */
  preview?: PostPreview | null | undefined;
}

const TYPE_LABEL: Record<ItemType, string> = {
  wildcard: "Wildcard",
  fixed_values: "Fixed values",
  combine: "Combine",
  derivation: "Derivation",
  constraint: "Constraint",
  bundle: "Bundle",
  workflow: "Workflow",
};
export function typeLabel(type: ItemType): string {
  return TYPE_LABEL[type];
}

const COUNTED: Record<string, [one: string, many: string]> = {
  wildcard: ["wildcard", "wildcards"],
  fixed_values: ["fixed values", "fixed values"],
  combine: ["combine", "combines"],
  derivation: ["derivation", "derivations"],
  constraint: ["constraint", "constraints"],
};
const HOLDS: Record<ItemType, [one: string, many: string]> = {
  wildcard: ["option", "options"],
  fixed_values: ["value", "values"],
  combine: ["variable", "variables"],
  derivation: ["rule", "rules"],
  constraint: ["rule", "rules"],
  bundle: ["item", "items"],
  workflow: ["node", "nodes"],
};
const some = (n: number, [one, many]: [string, string]): string => `${n.toLocaleString()} ${n === 1 ? one : many}`;

/** What a post holds in a few words: "24 options", "3 rules". A bundle names
 *  its types while there are at most two ("4 wildcards, 1 constraint"), else
 *  counts its items. Empty when nothing is known. */
export function postSummary(type: ItemType, preview: PostPreview | null | undefined): string {
  if (!preview || !preview.total) return "";
  if (type === "bundle") {
    const parts = Object.entries(preview.counts ?? {}).filter(([t, n]) => n > 0 && COUNTED[t]);
    const named = parts.reduce((sum, [, n]) => sum + n, 0);
    if (parts.length && parts.length <= 2 && named === preview.total) {
      return parts.map(([t, n]) => some(n, COUNTED[t] ?? HOLDS.bundle)).join(", ");
    }
  }
  return some(preview.total, HOLDS[type]);
}

const RELATIONS: Record<string, string> = {
  exclude: "never with",
  reduce: "less often with",
  boost: "more often with",
  only: "only with",
};
/** A constraint mode in words. */
export function relationWords(mode: string | undefined): string {
  return RELATIONS[mode ?? ""] ?? "with";
}

/** The title to show: the stored one, else the slug's name made readable
 *  ("dumi/warm-palette" is "Warm palette"). */
export function postTitle(post: { slug: string; title?: string | null | undefined }): string {
  const stored = post.title?.trim();
  if (stored) return stored;
  const name = post.slug.split("/").slice(1).join("/") || post.slug;
  const words = name.replace(/-+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
