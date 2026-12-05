export type VehicleCategory = "Bike" | "Scooter" | "Car";

export interface Listing {
  id: string;
  name: string;
  category: VehicleCategory;
  location: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  badge?: string;
}

export const listings: Listing[] = [
  { id: "1", name: "Royal Enfield Classic 350", category: "Bike", location: "Indiranagar, Bengaluru", price: 799, rating: 4.9, reviews: 128, image: "photo-1558981806-ec527fa84c39", badge: "Guest favorite" },
  { id: "2", name: "Vespa VXL 125", category: "Scooter", location: "Koramangala, Bengaluru", price: 499, rating: 4.8, reviews: 86, image: "photo-1558981806-ec527fa84c39" },
  { id: "3", name: "Honda City", category: "Car", location: "HSR Layout, Bengaluru", price: 2499, rating: 5.0, reviews: 42, image: "photo-1503376780353-7e6692767b70", badge: "New" },
  { id: "4", name: "KTM Duke 200", category: "Bike", location: "Whitefield, Bengaluru", price: 999, rating: 4.9, reviews: 67, image: "photo-1558981806-ec527fa84c39" },
];
