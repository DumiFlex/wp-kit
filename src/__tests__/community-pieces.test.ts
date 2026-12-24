import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { defineComponent, h } from "vue";
import { mount } from "@vue/test-utils";
import BookmarkButton from "../BookmarkButton.vue";
import Chip from "../Chip.vue";
import BundleMeta from "../BundleMeta.vue";
import BottomNav from "../BottomNav.vue";
import PostCard from "../PostCard.vue";
import { postSummary, type PostCardData, type PostPreviewRow } from "../post-card";
import { itemType, kindColour } from "../kind-colour";
import StarButton from "../StarButton.vue";

const post: PostCardData = {
  slug: "dumi/warm-palette",
  kind: "module",
  subtype: "wildcard",
  stars: 1234,
  downloads: 56,
};

describe("kind colour", () => {
  it("reads a bare module as fixed_values and a bundle subtype as a bundle", () => {
    expect(itemType("module", "combine")).toBe("combine");
    expect(itemType("module")).toBe("fixed_values");
    expect(itemType("bundle", "wildcard")).toBe("bundle");
    expect(itemType("module", "bundle")).toBe("bundle");
  });
  it("gives each type its kind colour, bundles slate", () => {
    expect(kindColour("wildcard")).toBe("var(--wp-kind-wildcard)");
    expect(kindColour("fixed_values")).toBe("var(--wp-kind-fixed)");
    expect(kindColour("bundle")).toBe("var(--wp-bundle-default)");
    expect(kindColour(itemType("workflow"))).toBe("var(--wp-info)");
  });
});

describe("BundleMeta", () => {
  it("counts modules in the singular and plural and lists the names", () => {
    expect(mount(BundleMeta, { props: { count: 1 } }).text()).toContain("1 module");
    const w = mount(BundleMeta, { props: { count: 2, names: ["x", "y"] } });
    expect(w.text()).toContain("2 modules");
    expect(w.text()).toContain("x");
    expect(w.text()).toContain("y");
  });
});

describe("PostCard", () => {
  const card = (over: Partial<PostCardData> = {}, props: Record<string, unknown> = {}) => mount(PostCard, { props: { post: { ...post, ...over }, ...props } });

  it("shows its type, title, author and counts, without the slug", () => {
    const w = card({ title: "Warm Palette", preview: { rows: [{ text: "amber" }], total: 24 } });
    expect(w.find(".wp-post-card__type").text()).toBe("Wildcard");
    expect(w.find(".wp-post-card__holds").text()).toBe("24 options");
    expect(w.find(".wp-post-card__title").text()).toBe("Warm Palette");
    expect(w.find(".wp-post-card__owner").text()).toBe("dumi");
    expect(w.text()).toContain((1234).toLocaleString());
    expect(w.text()).not.toContain("dumi/warm-palette");
  });

  it("makes the slug readable when a post has no title", () => {
    expect(card().find(".wp-post-card__title").text()).toBe("Warm palette");
    expect(card({ title: "  " }).find(".wp-post-card__title").text()).toBe("Warm palette");
  });

  it("shows rating and Featured as Chips, and none for a plain post", () => {
    const chips = card({ rating: "nsfw", featured: true }).findAll(".wp-chip");
    expect(chips.map((c) => c.text())).toEqual(["Explicit", "Featured"]);
    expect(chips[0]?.classes()).toContain("wp-chip--danger");
    expect(card({ rating: "sfw" }).find(".wp-post-card__badges").exists()).toBe(false);
  });

  it("draws a wildcard's options and how many more there are", () => {
    const w = card({ preview: { rows: [{ text: "rim light" }, { text: " " }, { text: "neon" }], total: 9 } });
    expect(w.findAll(".wp-post-card__option").map((s) => s.text())).toEqual(["rim light", "neon"]);
    expect(w.find(".wp-post-card__more").text()).toBe("+7");
    expect(card().find(".wp-post-card__inside").exists()).toBe(false);
  });

  it("draws every other type in its own words", () => {
    const inside = (subtype: PostCardData["subtype"], rows: PostPreviewRow[]) =>
      card({ subtype, preview: { rows, total: rows.length } }).find(".wp-post-card__inside");
    expect(inside("fixed_values", [{ name: "style", text: "oil" }]).find("li").text()).toBe("$styleoil");
    const combine = inside("combine", [{ text: "a $mood, $hero.num" }]);
    expect(combine.findAll(".wp-post-card__var").map((v) => v.text())).toEqual(["$mood", "$hero.num"]);
    const rules = inside("derivation", [{ name: "$mood is calm", text: "$light becomes soft" }, { text: "$light becomes hard" }]).findAll("li");
    expect(rules[0]?.text()).toBe("if $mood is calm, $light becomes soft");
    expect(rules[1]?.text()).toBe("otherwise $light becomes hard");
    expect(inside("constraint", [{ name: "knight", rel: "exclude", text: "wand" }]).find("li").text()).toBe("knight never with wand");
  });

  it("names a workflow's node types without icons and counts its nodes", () => {
    const w = card({ kind: "workflow", preview: { rows: [{ text: "KSampler" }, { text: "WP Context" }], total: 14 } });
    expect(w.get(".wp-post-card__type").text()).toBe("Workflow");
    expect(w.get(".wp-post-card__holds").text()).toBe("14 nodes");
    expect(w.findAll(".wp-post-card__row").map((r) => r.text())).toEqual(["KSampler", "WP Context"]);
    expect(w.find(".wp-post-card__row i").exists()).toBe(false);
  });

  it("lists a bundle's items with their icons", () => {
    const w = card({ kind: "bundle", preview: { rows: [{ text: "Class", type: "wildcard" }, { text: "Gear fits", type: "constraint" }], total: 2, counts: { wildcard: 1, constraint: 1 } } });
    expect(w.findAll("li").map((l) => l.text())).toEqual(["Class", "Gear fits"]);
    expect(w.find("li .pi-sparkles").exists()).toBe(true);
    expect(w.find(".wp-post-card__holds").text()).toBe("1 wildcard, 1 constraint");
  });

  it("draws up to three pictures in place of the preview, a covered one without its words", () => {
    const pic = { src: "/a.webp", alt: "A knight" };
    const w = card({ pictures: [pic, { src: "/blur.webp", alt: "Hidden", covered: true }, pic, pic], preview: { rows: [{ text: "x" }], total: 1 } });
    const imgs = w.findAll("img");
    expect(imgs).toHaveLength(3);
    expect(imgs[0]?.attributes("alt")).toBe("A knight");
    expect(imgs[1]?.attributes("alt")).toBe("");
    expect(w.findAll(".wp-post-card__pic-off")).toHaveLength(1);
    expect(w.find(".wp-post-card__inside").exists()).toBe(false);
  });

  it("is an <a> by default and passes href through", () => {
    const w = mount(PostCard, { props: { post }, attrs: { href: "/p/dumi/warm-palette" } });
    expect(w.element.tagName).toBe("A");
    expect(w.attributes("href")).toBe("/p/dumi/warm-palette");
    expect(w.attributes("data-type")).toBe("wildcard");
  });

  it("renders the given link component with its own props", () => {
    const Link = defineComponent({
      props: { to: { type: String, required: true } },
      setup(props, { slots }) {
        return () => h("a", { "data-to": props.to }, slots.default?.());
      },
    });
    const w = mount(PostCard, { props: { post, as: Link }, attrs: { to: "/p/x" } });
    expect(w.find("a").attributes("data-to")).toBe("/p/x");
  });

  it("leaves its outer margin to the page", () => {
    const css = readFileSync(resolve(__dirname, "../PostCard.vue"), "utf8");
    const root = css.match(/\n\.wp-post-card \{([^}]*)\}/)?.[1] ?? "";
    expect(root).toContain("display: flex");
    expect(root).not.toMatch(/(^|\s)margin(-[a-z]+)?\s*:/);
  });

  it("works as a button with a click handler", async () => {
    let clicks = 0;
    const w = mount(PostCard, { props: { post, as: "button" }, attrs: { type: "button", onClick: () => clicks++ } });
    expect(w.element.tagName).toBe("BUTTON");
    await w.trigger("click");
    expect(clicks).toBe(1);
  });

  it("marks a deleted post", () => {
    const w = card({ deleted: true });
    expect(w.attributes("data-deleted")).toBe("true");
    expect(w.text()).toContain("Deleted");
  });
});

describe("postSummary", () => {
  it("counts what the type holds", () => {
    const p = (total: number) => ({ rows: [], total });
    expect(postSummary("fixed_values", p(1))).toBe("1 value");
    expect(postSummary("combine", p(2))).toBe("2 variables");
    expect(postSummary("derivation", p(3))).toBe("3 rules");
    expect(postSummary("wildcard", null)).toBe("");
    expect(postSummary("wildcard", p(0))).toBe("");
  });
  it("counts a bundle's items when it mixes many types or has unknown ones", () => {
    expect(postSummary("bundle", { rows: [], total: 6, counts: { wildcard: 4, constraint: 1, combine: 1 } })).toBe("6 items");
    expect(postSummary("bundle", { rows: [], total: 3, counts: { wildcard: 2, mystery: 1 } })).toBe("3 items");
  });
});

describe("BottomNav", () => {
  const items = [
    { id: "browse", label: "Browse", icon: "th-large", link: { href: "/browse" } },
    { id: "me", label: "Library", icon: "bookmark", link: { href: "/me" }, count: 3 },
  ];
  it("links each place and marks the current one", () => {
    const w = mount(BottomNav, { props: { items, current: "me", label: "Main" } });
    const links = w.findAll("a");
    expect(links.map((l) => l.attributes("href"))).toEqual(["/browse", "/me"]);
    expect(links[0]?.attributes("aria-current")).toBeUndefined();
    expect(links[1]?.attributes("aria-current")).toBe("page");
    expect(w.attributes("aria-label")).toBe("Main");
    expect(links[1]?.text()).toContain("3");
  });
  it("draws a button that emits for an item without a link", async () => {
    const w = mount(BottomNav, { props: { items: [{ id: "share", label: "Share", icon: "plus" }], label: "Main" } });
    await w.get("button").trigger("click");
    expect(w.emitted("select")).toEqual([["share"]]);
  });
});

describe("StarButton and BookmarkButton", () => {
  it("show their state as pressed and emit toggle", async () => {
    const star = mount(StarButton, { props: { starred: true, count: 3 } });
    expect(star.attributes("aria-pressed")).toBe("true");
    expect(star.text()).toContain("Starred");
    await star.trigger("click");
    expect(star.emitted("toggle")).toHaveLength(1);

    const mark = mount(BookmarkButton, { props: { bookmarked: false } });
    expect(mark.attributes("aria-pressed")).toBe("false");
    await mark.trigger("click");
    expect(mark.emitted("toggle")).toHaveLength(1);
  });

  it("does not emit while disabled", async () => {
    const star = mount(StarButton, { props: { starred: false, disabled: true } });
    await star.trigger("click");
    expect(star.emitted("toggle")).toBeUndefined();
  });
});

describe("Chip as a toggle", () => {
  it("is a button with aria-pressed, a count and an icon", () => {
    const w = mount(Chip, { props: { pressed: true, count: 4, icon: "tag", size: "sm" }, slots: { default: "portrait" } });
    expect(w.element.tagName).toBe("BUTTON");
    expect(w.attributes("aria-pressed")).toBe("true");
    expect(w.classes()).toEqual(expect.arrayContaining(["wp-chip", "wp-chip--sm", "wp-chip--toggle"]));
    expect(w.find(".wp-chip__count").text()).toBe("4");
  });

  it("is off with pressed false, and lit in its colour when given one", () => {
    const off = mount(Chip, { props: { pressed: false }, slots: { default: "noir" } });
    expect(off.attributes("aria-pressed")).toBe("false");
    const w = mount(Chip, { props: { pressed: false, color: "var(--wp-kind-wildcard)" }, slots: { default: "Wildcard" } });
    expect(w.attributes("style")).toContain("--wp-chip-c: var(--wp-kind-wildcard)");
    expect(w.classes()).toContain("wp-chip--tinted");
    expect(w.find(".wp-chip__count").exists()).toBe(false);
  });

  it("stays a plain label without pressed, with a dot when asked", () => {
    const w = mount(Chip, { props: { tone: "success", dot: true }, slots: { default: "recommended" } });
    expect(w.element.tagName).toBe("SPAN");
    expect(w.attributes("aria-pressed")).toBeUndefined();
    expect(w.find(".wp-chip__dot").exists()).toBe(true);
  });
});
