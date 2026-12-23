/**
 * Content ratings of a community post or picture, mildest first. `nsfw` is
 * the stored value for explicit (it was there before the middle level).
 */
export type Rating = "sfw" | "suggestive" | "nsfw";

export const RATINGS: readonly Rating[] = ["sfw", "suggestive", "nsfw"];
export const RATING_LABEL: Record<Rating, string> = { sfw: "Safe", suggestive: "Suggestive", nsfw: "Explicit" };
/** The Chip tone that marks a rating; safe content carries no chip. */
export const RATING_TONE: Record<Exclude<Rating, "sfw">, "warn" | "danger"> = { suggestive: "warn", nsfw: "danger" };

/** A rating from outside (an API answer), or safe when it isn't one. */
export function asRating(v: unknown): Rating {
  return RATINGS.find((r) => r === v) ?? "sfw";
}

/** The strictest of the ratings, safe for none. */
export function strictest(ratings: readonly Rating[]): Rating {
  return RATINGS[Math.max(0, ...ratings.map((r) => RATINGS.indexOf(r)))] ?? "sfw";
}
