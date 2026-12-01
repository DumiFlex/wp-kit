import { describe, expect, it } from "vitest";
import { aroundOf, aroundPoint, aroundSector, distOf, heightArc, heightOf, heightPoint, heightSector, radiusOf, SIDE_CENTRE, snapAngle, wrapAngle } from "../orbit";

describe("orbit helpers", () => {
  it("folds angles into -180..180", () => {
    expect(wrapAngle(190)).toBe(-170);
    expect(wrapAngle(-180)).toBe(180);
    expect(wrapAngle(360)).toBe(0);
    expect(wrapAngle(-0)).toBe(0);
    expect(wrapAngle(Number.NaN)).toBe(0);
  });

  it("reads down as the front and right as 90", () => {
    expect(aroundOf(0, 10)).toBe(0);
    expect(aroundOf(10, 0)).toBe(90);
    expect(aroundOf(-10, 0)).toBe(-90);
    expect(aroundOf(0, -10)).toBe(180);
    expect(aroundOf(0, 0)).toBe(0);
  });

  it("snaps angles on their step and folds the result", () => {
    expect(snapAngle(52, 15)).toBe(45);
    expect(snapAngle(176, 15)).toBe(180);
    expect(snapAngle(-173, 15)).toBe(180);
    expect(snapAngle(12.3, 0)).toBe(12.3);
  });

  it("places points round the middle and back again", () => {
    const [x, y] = aroundPoint(90, 30);
    expect(x).toBeCloseTo(80);
    expect(y).toBeCloseTo(50);
    expect(aroundOf(x - 50, y - 50)).toBeCloseTo(90);
  });

  it("maps distance to a radius between the inner and outer ring", () => {
    expect(radiusOf(0, 0, 1, 10, 40)).toBe(10);
    expect(radiusOf(1, 0, 1, 10, 40)).toBe(40);
    expect(radiusOf(5, 0, 1, 10, 40)).toBe(40);
    expect(distOf(25, 0, 1, 10, 40)).toBeCloseTo(0.5);
    expect(distOf(0, 0, 1, 10, 40)).toBe(0);
    expect(radiusOf(1, 1, 1, 10, 40)).toBe(40);
  });

  it("reads the side view's height and clamps it", () => {
    const [x, y] = heightPoint(30, 20);
    expect(heightOf(x, y, -45, 90)).toBeCloseTo(30);
    expect(heightOf(SIDE_CENTRE[0], SIDE_CENTRE[1] - 10, -45, 60)).toBe(60);
    expect(heightOf(SIDE_CENTRE[0] + 10, SIDE_CENTRE[1] + 30, -20, 90)).toBe(-20);
    expect(heightOf(SIDE_CENTRE[0] - 10, SIDE_CENTRE[1] + 1, -45, 90)).toBe(90);
    expect(heightArc(0, 90, 20)).toMatch(/^M [\d.]+ [\d.]+ A 20 20 0 0 0 /);
  });
  it("draws zone sectors from above and from the side", () => {
    // Front-right quarter, 12 to 38 out: outer arc from the front (bottom)
    // to the right, back along the inner arc.
    expect(aroundSector(0, 90, 12, 38)).toBe("M 50.00 88.00 A 38 38 0 0 0 88.00 50.00 L 62.00 50.00 A 12 12 0 0 1 50.00 62.00 Z");
    // The whole way round is a ring (two circles, filled even-odd).
    expect(aroundSector(-180, 180, 12, 38).match(/M /g)).toHaveLength(2);
    // Eye level to straight up, out to the edge of the arc, from the subject.
    const [ex, ey] = heightPoint(0, 46);
    expect(heightSector(90, 0, 0, 46).startsWith(`M ${ex.toFixed(2)} ${ey.toFixed(2)} A 46 46 0 0 0`)).toBe(true);
    expect(heightSector(0, 90, 0, 46).endsWith(`L ${SIDE_CENTRE[0]} ${SIDE_CENTRE[1]} Z`)).toBe(true);
  });
});
