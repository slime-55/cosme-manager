export const CATEGORIES = [
  "ファンデーション",
  "下地",
  "プライマー",
  "BBクリーム",
  "コンシーラー",
  "フェイスパウダー",
  "シェーディング",
  "ハイライト",
  "アイシャドウ",
  "アイライナー",
  "マスカラ",
  "アイブロウ",
  "チーク",
  "リップ",
  "スキンケア",
  "その他",
] as const;
export type Category = (typeof CATEGORIES)[number];
export type Cosmetic = {
  id: string;
  brand: string;
  name: string;
  category: Category;
  customCategoryName?: string;
  purchaseDate: string;
  openedDate: string;
  expirationDate: string;
  imageUrl: string;
  finished?: boolean;
  state?: ItemState;
  expiryMode?: "auto" | "manual";
  createdAt: string;
};
export const STATES = ["未開封", "使用中", "使い切り", "処分済み"] as const;
export type ItemState = (typeof STATES)[number];
export function stateOf(item: Cosmetic): ItemState {
  return item.state ?? (item.finished ? "使い切り" : "使用中");
}
