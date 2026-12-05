import { useQuery } from "@tanstack/react-query";
import { listings, type VehicleCategory } from "./listings";

export function filterListings(category: VehicleCategory | "All", location: string) {
  const locationQuery = location.trim().toLowerCase();
  return listings.filter((listing) =>
    (category === "All" || listing.category === category) &&
    (!locationQuery || listing.location.toLowerCase().includes(locationQuery)),
  );
}

export function useListings(category: VehicleCategory | "All", location: string) {
  return useQuery({
    queryKey: ["listings", category, location],
    queryFn: async () => {
      await new Promise((resolve) => window.setTimeout(resolve, 220));
      return filterListings(category, location);
    },
  });
}
