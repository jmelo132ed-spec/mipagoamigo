export type SearchHit = {
  id: number | null;
  name: string;
  categoryId: number | null;
  categoryName: string;
  city: string;
};

export type SearchPage = {
  items: SearchHit[];
  total: number;
  page: number;
  pageCount: number;
  query: string;
  categoryId: number | null;
};