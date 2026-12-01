import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import UsageCard from "./UsageCard.vue";
import { tokensShort } from "./usage-format";

describe("UsageCard", () => {
  it("shows the context with what fills it, the answer's tokens and its time", () => {
    const w = mount(UsageCard, {
      props: {
        context: { used: 27346, window: 200000, about: true, parts: [
          { label: "Instructions", tokens: 4210, tone: "accent" }, { label: "Messages", tokens: 12176, tone: "info" }] },
        tokens: { read: 26965, cached: 22410, written: 381, thinking: 120, calls: 2 },
        time: { totalMs: 41200, modelMs: 33800, toolsMs: 6900, firstTokenMs: 1900, tokensPerSecond: 48 },
      },
    });
    const ctx = w.get("[data-test='usage-context']").text();
    expect(ctx).toContain("14%");
    expect(ctx).toContain("~27.3k of 200k (usual size)");
    expect(ctx).toContain("Instructions~4.2k");
    expect(ctx).toContain("Free~173k");
    expect(w.findAll(".wp-usage-card__bar .wp-usage-card__seg")).toHaveLength(2);
    const tok = w.get("[data-test='usage-tokens']").text();
    expect(tok).toContain("2 model calls");
    expect(tok).toContain("from the cache22,410 · 83%");
    expect(tok).toContain("of it thinking120");
    const time = w.get("[data-test='usage-time']").text();
    expect(time).toContain("Time41 s");
    expect(time).toContain("First token1.9 s");
    expect(time).toContain("Speed48 tokens/s");
  });

  it("leaves out what it isn't given", () => {
    const w = mount(UsageCard, { props: { tokens: { read: 900, written: 40 } } });
    expect(w.find("[data-test='usage-context']").exists()).toBe(false);
    expect(w.find("[data-test='usage-time']").exists()).toBe(false);
    expect(w.text()).not.toContain("cache");
    expect(w.text()).not.toContain("model call");
  });

  it("draws one fill when the context has no breakdown", () => {
    const w = mount(UsageCard, { props: { context: { used: 5000, window: 10000 } } });
    expect(w.findAll(".wp-usage-card__seg")).toHaveLength(1);
    expect(w.text()).not.toContain("Free");
  });

  it("shortens token counts", () => {
    expect([tokensShort(980), tokensShort(12400), tokensShort(128000), tokensShort(1_200_000)]).toEqual(["980", "12.4k", "128k", "1.2M"]);
  });
});
