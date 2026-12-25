import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import ClipThumb from "./ClipThumb.vue";
import ImageGrid from "./ImageGrid.vue";
import Lightbox from "./Lightbox.vue";
import PostCard from "./PostCard.vue";
import { clipLength } from "./clip";

const clip = { poster: "still.webp", src: "clip.mp4", alt: "A robot", seconds: 5.2 };

function lessMotion(on: boolean): void {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: on && query.includes("reduce"), addEventListener: () => {}, removeEventListener: () => {} }));
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("clipLength", () => {
  it("reads as minutes and seconds, never 0:00", () => {
    expect([0.3, 5.2, 59.6, 75].map(clipLength)).toEqual(["0:01", "0:05", "1:00", "1:15"]);
  });
});

describe("ClipThumb", () => {
  it("loads the video only once the pointer rests on it, and drops it again", async () => {
    const w = mount(ClipThumb, { props: clip });
    expect(w.find("img").attributes()).toMatchObject({ src: "still.webp", alt: "A robot" });
    expect(w.text()).toBe("0:05");
    await w.trigger("pointerenter", { pointerType: "mouse" });
    vi.advanceTimersByTime(100);
    await nextTick();
    expect(w.find("video").exists()).toBe(false);
    vi.advanceTimersByTime(100);
    await nextTick();
    const video = w.find("video");
    expect(video.attributes("src")).toBe("clip.mp4");
    expect((video.element as HTMLVideoElement).muted).toBe(true);
    await w.trigger("pointerleave");
    expect(w.find("video").exists()).toBe(false);
  });

  it("a pointer passing over it, and a finger, load nothing", async () => {
    const w = mount(ClipThumb, { props: clip });
    await w.trigger("pointerenter", { pointerType: "mouse" });
    await w.trigger("pointerleave");
    vi.advanceTimersByTime(500);
    await w.trigger("pointerenter", { pointerType: "touch" });
    vi.advanceTimersByTime(500);
    await nextTick();
    expect(w.find("video").exists()).toBe(false);
  });

  it("stays still for people who want less motion, and after an error", async () => {
    const w = mount(ClipThumb, { props: { ...clip, active: true } });
    await w.find("video").trigger("error");
    expect(w.find("video").exists()).toBe(false);
    lessMotion(true);
    expect(mount(ClipThumb, { props: { ...clip, active: true } }).find("video").exists()).toBe(false);
  });
});

describe("clips in the other pieces", () => {
  const images = [
    { id: "a", src: "a.webp", alt: "A clip", clip: { src: "a.mp4", seconds: 5 } },
    { id: "b", src: "b.webp", alt: "Another", clip: { src: "b.mp4" } },
  ];

  it("a covered picture never loads its clip", () => {
    const w = mount(ImageGrid, { props: { images: [{ ...images[0], id: "a", src: "a.webp", alt: "A clip", cover: { label: "Suggestive clip" } }] } });
    expect(w.findComponent(ClipThumb).exists()).toBe(false);
    const card = mount(PostCard, { props: { post: { slug: "dumi/x", kind: "module", stars: 0, downloads: 0, pictures: [
      { src: "a.webp", clip: { src: "a.mp4" } }, { src: "b.webp", covered: true, clip: { src: "b.mp4" } },
    ] } } });
    expect(card.findAllComponents(ClipThumb).map((c) => c.props("src"))).toEqual(["a.mp4"]);
  });

  it("the viewer plays it with controls, and sound stays on once turned on", async () => {
    const w = mount(Lightbox, { props: { open: true, images: images.map((i) => ({ src: i.src, alt: i.alt, clip: i.clip.src })) }, attachTo: document.body });
    await nextTick();
    const video = () => document.querySelector("video") as HTMLVideoElement;
    expect(video().controls).toBe(true);
    expect(video().muted).toBe(true);
    expect(video().poster).toContain("a.webp");
    video().muted = false;
    video().volume = 0.4;
    video().dispatchEvent(new Event("volumechange"));
    await w.setProps({ index: 1 });
    expect(video().src).toContain("b.mp4");
    video().dispatchEvent(new Event("loadedmetadata"));
    expect([video().muted, video().volume]).toEqual([false, 0.4]);
    w.unmount();
  });

  it("Space on the viewer plays and pauses", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    const w = mount(Lightbox, { props: { open: true, images: [{ src: "a.webp", alt: "A clip", clip: "a.mp4" }] }, attachTo: document.body });
    await nextTick();
    document.querySelector(".wp-lightbox")?.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    expect(play).toHaveBeenCalledOnce();
    w.unmount();
  });
});
