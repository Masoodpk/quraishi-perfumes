export type Size = {
  id: string;
  label: string;
  price: number;
  sale_price: number | null;
  /** null = the owner does not count stock for this size */
  stock: number | null;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  brand: string;
  summary: string;
  description: string;
  gender: string;
  family: string;
  concentration: string;
  top_notes: string;
  middle_notes: string;
  base_notes: string;
  images: string[];
  featured: boolean;
  published: boolean;
  sort: number;
  created_at: string;
  updated_at: string;
  /** Category ids */
  categories: string[];
  sizes: Size[];
};

export type Category = { id: string; name: string; slug: string; description: string; image: string; sort: number };
export type Page = { slug: string; title: string; body: string };
