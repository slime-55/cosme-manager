import type { Category } from "./types";

export const EXPIRATION_MONTHS: Record<Category, number> = {
  マスカラ: 3,
  アイライナー: 6,
  ファンデーション: 12,
  下地: 12,
  プライマー: 12,
  シェーディング: 12,
  ハイライト: 12,
  コンシーラー: 12,
  フェイスパウダー: 18,
  アイシャドウ: 18,
  アイブロウ: 12,
  チーク: 18,
  リップ: 12,
  スキンケア: 6,
  BBクリーム: 12,
  その他: 12,
};

export function calculateExpiration(openedDate: string, category: Category) {
  const date = new Date(`${openedDate}T12:00:00`);
  const originalDay = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + EXPIRATION_MONTHS[category]);
  const lastDayOfTargetMonth = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
  ).getDate();
  date.setDate(Math.min(originalDay, lastDayOfTargetMonth));
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function localDate(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function addDays(base: string, amount: number) {
  const date = new Date(base + "T12:00:00");
  date.setDate(date.getDate() + amount);
  return localDate(date);
}
export function daysUntil(date: string, today = localDate()) {
  return Math.round((Date.parse(date) - Date.parse(today)) / 86400000);
}
