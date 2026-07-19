/** A raw product listing as returned by a data source (Apify, affiliate API, mock). */
export interface RawListing {
  id: string;
  title: string;
  price: number;
  rating: number;
  reviewCount: number;
  photoCount: number;
  imageUrl?: string;
  productUrl?: string;
  /** Review text bodies — the thing the AI actually scores. No review text = no product. */
  reviews: string[];
}

/** One scored pick, shaped exactly like the prototype frontend expects. */
export interface ScoredItem {
  rank: number;
  name: string;
  price: number;
  wasPrice?: number;
  score: number;
  reviews: number;
  rating: number;
  photos: number;
  reasons: string[];
  emoji: string;
  imageUrl?: string;
  productUrl?: string;
}

export interface SearchResult {
  scanned: number;
  reviews: number;
  dupes: number;
  items: ScoredItem[];
}
