import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import LevelStrip, { type LevelOption } from "./LevelStrip.vue";

const LEVELS: LevelOption[] = [
  { value: "auto", label: "Auto", kind: "auto", hint: "The model decides." },
  { value: "off", label: "Off", kind: "off" },
  { value: "low", label: "Low", strength: 0, hint: "A quick think." },
  { value: "medium", label: "Medium", short: "Med", strength: 0.5 },
  { value: "high", label: "High", strength: 1, hint: "Takes its time." },
];

describe("LevelStrip", () => {
  it("is a radio group with one cell per level and the chosen hint under it", () => {
    const w = mount(LevelStrip, { props: { modelValue: "high", levels: LEVELS, ariaLabel: "Thinking" } });
    const cells = w.findAll("[role=radio]");
    expect(cells.map((c) => c.find(".wp-level-strip__name").text())).toEqual(["Auto", "Off", "Low", "Med", "High"]);
    expect(cells[4]?.attributes("aria-checked")).toBe("true");
    expect(cells[3]?.attributes("aria-label")).toBe("Medium");
    expect(w.find(".wp-level-strip").attributes("data-tier")).toBe("level");
    expect(w.find(".wp-level-strip__say").text()).toContain("Takes its time.");
    expect(w.find(".wp-level-strip__track").attributes("style")).toContain("--wp-ls-i: 4");
    // Only the chosen level's mark runs sparks.
    expect(w.findAll(".wp-level-mark[data-active]")).toHaveLength(1);
  });

  it("keeps a neutral highlight for Auto and Off", () => {
    const w = mount(LevelStrip, { props: { modelValue: "off", levels: LEVELS } });
    expect(w.find(".wp-level-strip").attributes("data-tier")).toBe("none");
  });

  it("chooses on click and with the arrow keys, skipping nothing it shouldn't", async () => {
    const w = mount(LevelStrip, { props: { modelValue: "low", levels: LEVELS }, attachTo: document.body });
    await w.findAll("[role=radio]")[0]?.trigger("click");
    expect(w.emitted("update:modelValue")?.[0]).toEqual(["auto"]);
    await w.findAll("[role=radio]")[2]?.trigger("keydown", { key: "ArrowRight" });
    expect(w.emitted("update:modelValue")?.[1]).toEqual(["medium"]);
    await w.findAll("[role=radio]")[2]?.trigger("keydown", { key: "End" });
    expect(w.emitted("update:modelValue")?.[2]).toEqual(["high"]);
    w.unmount();
  });

  it("draws compact cells with size sm", () => {
    const w = mount(LevelStrip, { props: { modelValue: "high", levels: LEVELS, size: "sm" } });
    expect(w.find(".wp-level-strip").attributes("data-size")).toBe("sm");
    expect(w.find(".wp-level-mark").attributes("width")).toBe("16");
  });

  it("shrinks the marks past six levels", () => {
    const many: LevelOption[] = ["a", "b", "c", "d", "e", "f", "g", "h"].map((v, i) => ({ value: v, label: v, strength: i / 7 }));
    const w = mount(LevelStrip, { props: { modelValue: "a", levels: many } });
    expect(w.find("svg").attributes("width")).toBe("20");
  });
});
