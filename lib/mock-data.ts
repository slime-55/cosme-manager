import { addDays, EXPIRATION_MONTHS } from "./expiration";
import type { Category, Cosmetic, ItemState } from "./types";

const samples: [string, Category, ItemState, number][] = [
  ["シルクフィット ファンデーション", "ファンデーション", "使用中", 85],
  ["ローズティント 02", "リップ", "使用中", 9],
  ["ニュアンス アイパレット", "アイシャドウ", "未開封", 0],
  ["スムース コンシーラー", "コンシーラー", "使用中", -4],
  ["ソフトペタル チーク", "チーク", "使い切り", 30],
];
export function demoCollection(today: string): Cosmetic[] {
  return samples.map(([name, category, state, remaining], i) => {
    const expirationDate = state === "未開封" ? "" : addDays(today, remaining);
    const openedDate = expirationDate
      ? addDays(expirationDate, -EXPIRATION_MONTHS[category] * 30)
      : "";
    const purchaseDate = addDays(openedDate || today, -5);
    return {
      id: "demo-" + i,
      name,
      brand: "NOTE ATELIER",
      category,
      state,
      openedDate,
      purchaseDate,
      expirationDate,
      expiryMode: "auto",
      createdAt: purchaseDate + "T12:00:00",
      imageUrl: "",
    };
  });
}

// Earlier releases shipped these four stock images as sample product photos.
export function productPhoto(url: string) {
  return /^https:\/\/images\.unsplash\.com\/photo-(1596462502278-27bfdc403348|1586495777744-4413f21062fa|1512496015851-a90fb38ba796|1522335789203-aabd1fc54bc9)(?:\?|$)/.test(
    url,
  )
    ? ""
    : url;
}
