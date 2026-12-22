import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import FlowMap from "./FlowMap.vue";
import { flowColumns, layoutFlow, type FlowEdge, type FlowNode } from "./flow-map";

const node = (id: string): FlowNode => ({ id, label: `$${id}` });
const edge = (from: string, to: string, label = "rule"): FlowEdge => ({ id: `${from}>${to}`, from, to, label });
const SIZES = { width: 600, nodeWidth: 170, nodeHeight: 54, gapX: 150, gapY: 26 };

describe("flowColumns", () => {
  it("puts a box one column past the furthest box that points at it", () => {
    const col = flowColumns(["a", "b", "c", "d"].map(node), [edge("a", "b"), edge("b", "c"), edge("a", "c")]);
    expect([...col]).toEqual([["a", 0], ["b", 1], ["c", 2], ["d", 0]]);
  });

  it("breaks a loop, and skips lines to itself or to nothing", () => {
    const col = flowColumns(["a", "b"].map(node), [edge("a", "b"), edge("b", "a"), edge("a", "a"), edge("a", "zz")]);
    expect([...col.values()]).toEqual([0, 1]);
  });

  it("handles a very long chain", () => {
    const ids = Array.from({ length: 5000 }, (_, i) => `n${i}`);
    const col = flowColumns(ids.map(node), ids.slice(1).map((id, i) => edge(`n${i}`, id)));
    expect(col.get("n4999")).toBe(4999);
  });
});

describe("layoutFlow", () => {
  it("fills the width it has, and grows past it when it must", () => {
    const two = layoutFlow(["a", "b"].map(node), [edge("a", "b")], SIZES);
    expect(two.width).toBe(600);
    const four = layoutFlow(["a", "b", "c", "d"].map(node), [edge("a", "b"), edge("b", "c"), edge("c", "d")], SIZES);
    expect(four.width).toBeGreaterThan(600);
  });

  it("never lays boxes or labels over each other", () => {
    const ids = ["race", "class", "mood", "outfit", "weapon", "hat"];
    const links = ["race", "class", "mood"].flatMap((a) => ["outfit", "weapon", "hat"].map((b) => edge(a, b)));
    const got = layoutFlow(ids.map(node), links, SIZES);
    const spots = new Set(got.nodes.map((n) => `${n.x},${n.y}`));
    expect(spots.size).toBe(ids.length);
    for (const [i, a] of got.edges.entries()) {
      for (const b of got.edges.slice(i + 1)) {
        expect(Math.abs(a.labelX - b.labelX) > 40 || Math.abs(a.labelY - b.labelY) > 22).toBe(true);
      }
      expect(a.labelY).toBeLessThan(got.height);
    }
  });

  it("takes nothing", () => {
    expect(layoutFlow([], [], SIZES)).toEqual({ nodes: [], edges: [], width: 0, height: 0 });
  });
});

describe("FlowMap", () => {
  const props = { nodes: ["a", "b", "c"].map(node), edges: [edge("a", "b", "never gun")], ariaLabel: "Map" };

  it("selects a box, and a second click clears it", async () => {
    const w = mount(FlowMap, { props });
    await w.get("[data-node=a]").trigger("click");
    expect(w.emitted("update:selected")).toEqual([["a"]]);
    await w.setProps({ selected: "a" });
    expect(w.get("[data-node=a]").attributes("aria-pressed")).toBe("true");
    expect(w.get("[data-node=b]").attributes("data-near")).toBe("true");
    expect(w.get("[data-node=c]").attributes("data-near")).toBeUndefined();
    await w.get("[data-node=a]").trigger("click");
    expect(w.emitted("update:selected")?.[1]).toEqual([""]);
  });

  it("says a box's lines in words and emits a clicked line", async () => {
    const w = mount(FlowMap, { props });
    expect(w.get("[data-node=a]").text()).toContain("to $b: never gun");
    expect(w.get("[data-node=b]").text()).toContain("from $a: never gun");
    await w.get("[data-edge='a>b']").trigger("click");
    expect(w.emitted("edge")).toEqual([["a>b"]]);
  });
});
