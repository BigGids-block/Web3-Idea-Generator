import type { RawListing } from "../types";
import { searchMock } from "./mock";
import { searchApify } from "./apify";

export async function fetchListings(query: string): Promise<RawListing[]> {
  const source = process.env.DATA_SOURCE ?? "mock";
  switch (source) {
    case "apify":
      return searchApify(query);
    case "mock":
    default:
      return searchMock(query);
  }
}
