import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import LevelStrip, { type LevelOption } from "./LevelStrip.vue";
import { levelLook } from "./LevelMark.vue";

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
    expect(w.find(".wp-level-strip").attributes("data-tier")).toBe("top");
    expect(w.find(".wp-level-strip__say").text()).toContain("Takes its time.");
    expect(w.find(".wp-level-strip__track").attributes("style")).toContain("--wp-ls-i: 4");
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

  it("shrinks the marks past six levels", () => {
    const many: LevelOption[] = ["a", "b", "c", "d", "e", "f", "g", "h"].map((v, i) => ({ value: v, label: v, strength: i / 7 }));
    const w = mount(LevelStrip, { props: { modelValue: "a", levels: many } });
    expect(w.find("svg").attributes("width")).toBe("16");
  });
});

describe("levelLook", () => {
  it("grows from one small spark to three fast ones", () => {
    expect(levelLook("off")).toEqual({ sparks: 0, speed: 0, small: false });
    expect(levelLook("level", 0)).toMatchObject({ sparks: 1, small: true });
    expect(levelLook("level", 0.5).sparks).toBe(2);
    expect(levelLook("level", 1).speed).toBe(3);
    expect(levelLook("level", 1, true).speed).toBe(4);
  });
});
