import { describe, expect, it } from "vitest";
import { filterListings } from "./useListings";

describe("filterListings", () => {
  it("filters by category and location without case sensitivity", () => {
    const matches = filterListings("Bike", "bengaluru");
    expect(matches.length).toBeGreaterThan(0);
    expect(matches.every((listing) => listing.category === "Bike" && listing.location.includes("Bengaluru"))).toBe(true);
  });

  it("returns no matches for a location with no available rides", () => {
    expect(filterListings("All", "nowhere")).toEqual([]);
  });

  it("treats a blank location as an unrestricted location filter", () => {
    expect(filterListings("Car", " ")).toHaveLength(1);
  });
});
