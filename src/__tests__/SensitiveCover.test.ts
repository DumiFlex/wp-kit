import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import ImageGrid from "../ImageGrid.vue";
import PostCard from "../PostCard.vue";
import SensitiveCover from "../SensitiveCover.vue";
import { asRating, strictest } from "../rating";

describe("SensitiveCover.vue", () => {
  it("keeps covered content out of reach until Show", async () => {
    const w = mount(SensitiveCover, {
      props: { covered: true, label: "Explicit text", "onUpdate:covered": (v: boolean) => w.setProps({ covered: v }) },
      slots: { default: "<p>words</p>" },
      attachTo: document.body,
    });
    const content = w.get(".wp-cover__content");
    expect(content.attributes("aria-hidden")).toBe("true");
    expect(content.attributes("inert")).toBeDefined();
    await w.get("button").trigger("click");
    await w.vm.$nextTick();
    expect(content.attributes("aria-hidden")).toBeUndefined();
    expect(document.activeElement).toBe(content.element);
    expect(w.find("button").exists()).toBe(false);
    w.unmount();
  });

  it("draws the preview, not the real picture, while covered", async () => {
    const w = mount(SensitiveCover, {
      props: { covered: true, label: "Picture" },
      slots: { preview: '<img src="tiny">', default: '<img src="real">' },
    });
    expect(w.findAll("img").map((i) => i.attributes("src"))).toEqual(["tiny"]);
    await w.setProps({ covered: false });
    expect(w.findAll("img").map((i) => i.attributes("src"))).toEqual(["real"]);
  });

  it("offers Hide again with rehide", async () => {
    const w = mount(SensitiveCover, { props: { covered: false, label: "Picture", rehide: true } });
    await w.get("button").trigger("click");
    expect(w.emitted("update:covered")).toEqual([[true]]);
  });
});

describe("covered content in the other pieces", () => {
  it("ImageGrid never loads a covered picture and asks for it by id", async () => {
    const w = mount(ImageGrid, {
      props: {
        images: [
          { id: "a", src: "real-a", thumb: "thumb-a", alt: "A", cover: { label: "Suggestive picture", src: "tiny-a" } },
          { id: "b", src: "real-b", alt: "B" },
        ],
      },
    });
    expect(w.findAll("img").map((i) => i.attributes("src"))).toEqual(["tiny-a", "real-b"]);
    await w.get(".wp-cover button").trigger("click");
    expect(w.emitted("reveal")).toEqual([["a"]]);
    expect(w.emitted("open")).toBeUndefined();
  });

  it("ImageGrid shimmers only while a picture is missing", () => {
    const w = mount(ImageGrid, { props: { images: [{ id: "a", src: "x", alt: "A" }, { id: "b", src: "", alt: "B" }] } });
    expect(w.findAll(".wp-image-grid__empty")).toHaveLength(1);
  });

  it("PostCard names the rating and hides covered words from screen readers and the tooltip", () => {
    const post = { slug: "a/b", kind: "module" as const, stars: 0, downloads: 0, updatedAt: "2026-12-01T00:00:00Z", description: "words", samples: ["one"] };
    const chip = (rating: "sfw" | "suggestive" | "nsfw") => mount(PostCard, { props: { post: { ...post, rating } } }).text();
    expect(chip("sfw")).not.toContain("Safe");
    expect(chip("suggestive")).toContain("Suggestive");
    expect(chip("nsfw")).toContain("Explicit");
    const w = mount(PostCard, { props: { post, covered: true } });
    expect(w.get(".wp-post-card__desc").attributes("aria-hidden")).toBe("true");
    expect(w.get(".wp-post-card__samples").attributes("title")).toBeUndefined();
  });
});

describe("rating helpers", () => {
  it("reads unknown values as safe and finds the strictest", () => {
    expect(asRating("nsfw")).toBe("nsfw");
    expect(asRating("what")).toBe("sfw");
    expect(strictest(["sfw", "nsfw", "suggestive"])).toBe("nsfw");
    expect(strictest([])).toBe("sfw");
  });
});
