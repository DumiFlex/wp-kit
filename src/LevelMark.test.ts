import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import LevelMark, { NET_ORDER, netLinks } from "./LevelMark.vue";

describe("netLinks", () => {
  it("draws nothing for off, the one path for auto and the lightest level", () => {
    expect(netLinks("off", 1)).toEqual([]);
    expect(netLinks("auto")).toEqual(NET_ORDER.slice(0, 2));
    expect(netLinks("level", 0)).toEqual(NET_ORDER.slice(0, 2));
  });

  it("wires every link at full strength, more as it grows", () => {
    expect(netLinks("level", 1)).toHaveLength(12);
    const counts = [0, 0.2, 0.4, 0.6, 0.8, 1].map((s) => netLinks("level", s).length);
    expect(counts).toEqual([...counts].sort((a, b) => a - b));
    expect(new Set(counts).size).toBe(6);
  });

  it("treats a bad strength as the middle", () => {
    expect(netLinks("level", Number.NaN)).toHaveLength(7);
  });
});

describe("LevelMark", () => {
  it("keeps seven points at every level and lights the linked ones", () => {
    const w = mount(LevelMark, { props: { kind: "level", strength: 0 } });
    expect(w.findAll("circle")).toHaveLength(7);
    expect(w.findAll("circle[data-on]")).toHaveLength(3);
    expect(w.findAll(".wp-level-mark__link")).toHaveLength(2);
  });

  it("runs sparks only while active, and none when still", async () => {
    const w = mount(LevelMark, { props: { kind: "level", strength: 1 } });
    expect(w.findAll(".wp-level-mark__spark")).toHaveLength(0);
    await w.setProps({ active: true });
    expect(w.findAll(".wp-level-mark__spark")).toHaveLength(12);
    await w.setProps({ still: true });
    expect(w.attributes("data-still")).toBeDefined();
  });

  it("dashes auto's path and gives off no links", async () => {
    const w = mount(LevelMark, { props: { kind: "auto" } });
    expect(w.find(".wp-level-mark__link").attributes("stroke-dasharray")).toBe("2.4 2.4");
    await w.setProps({ kind: "off" });
    expect(w.findAll(".wp-level-mark__link")).toHaveLength(0);
    expect(w.findAll("circle[data-on]")).toHaveLength(0);
  });
});
