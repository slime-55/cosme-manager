import { useEffect, useState } from "react";
import { CATEGORIES, type Category } from "../lib/types";
export const THEMES = {
  ピンク: {
    primary: "#c98fa3",
    dark: "#9e637a",
    soft: "#f7e5e5",
    bg: "#fbf8f9",
  },
  ブルー: {
    primary: "#83a9c4",
    dark: "#527c9b",
    soft: "#e5eff7",
    bg: "#f7fafc",
  },
  グリーン: {
    primary: "#86ae98",
    dark: "#578c73",
    soft: "#e5f2eb",
    bg: "#f7fbf8",
  },
  モノトーン: {
    primary: "#777174",
    dark: "#3b3336",
    soft: "#e9e7e8",
    bg: "#f8f8f8",
  },
  レッド: {
    primary: "#c47b7b",
    dark: "#a34f4f",
    soft: "#f7e5e5",
    bg: "#fdf8f8",
  },
} as const;
export type ThemeName = keyof typeof THEMES;
export function Settings({
  theme,
  setTheme,
  categoryDays,
  onSaveCategoryDays,
}: {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  categoryDays: Record<Category, number>;
  onSaveCategoryDays: (category: Category, days: number) => void;
}) {
  const [draft, setDraft] = useState(categoryDays);
  useEffect(() => setDraft(categoryDays), [categoryDays]);
  return (
    <div className="mx-auto max-w-[900px] px-6 pb-14 pt-[42px] lg:px-0">
      <div className="mb-9">
        <p className="mb-1 text-[10px] font-semibold tracking-[.24em] text-[var(--theme-primary-dark)]">
          PREFERENCES
        </p>
        <h1 className="text-[32px] font-bold text-ink">設定</h1>
        <p className="mt-2 text-[13px] text-muted">
          アプリの見た目とカテゴリごとの使用期限を調整できます。
        </p>
      </div>
      <section className="mb-6 rounded-[22px] border border-line bg-white p-6">
        <h2 className="mb-1 text-lg font-bold text-ink">テーマカラー</h2>
        <p className="mb-5 text-xs text-muted">
          選んだ色はヘッダー、商品カード、ボタンに反映されます。
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {(Object.keys(THEMES) as ThemeName[]).map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setTheme(name)}
              className={`flex items-center gap-2 rounded-[14px] border px-3 py-3 text-xs transition hover:-translate-y-0.5 ${theme === name ? "border-[var(--theme-primary-dark)] ring-2 ring-[var(--theme-soft)]" : "border-line"}`}
            >
              <span
                className="h-5 w-5 rounded-full"
                style={{ backgroundColor: THEMES[name].primary }}
              />
              {name}
            </button>
          ))}
        </div>
      </section>
      <section className="rounded-[22px] border border-line bg-white p-6">
        <h2 className="mb-1 text-lg font-bold text-ink">
          カテゴリごとの使用期限
        </h2>
        <p className="mb-5 text-xs text-muted">
          開封日から何日後を期限にするか設定できます。保存すると、そのカテゴリの登録済みコスメにも反映されます。
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {CATEGORIES.map((category) => (
            <div
              key={category}
              className="flex items-center justify-between rounded-[14px] bg-[#fbf8f9] p-3"
            >
              <span className="text-xs font-semibold text-ink">{category}</span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  value={draft[category]}
                  onChange={(e) =>
                    setDraft((current) => ({
                      ...current,
                      [category]: Number(e.target.value),
                    }))
                  }
                  className="w-20 rounded-[10px] border border-line bg-white px-3 py-2 text-sm outline-none focus:border-[var(--theme-primary-dark)]"
                />
                <span className="text-xs text-muted">日後</span>
                <button
                  type="button"
                  onClick={() => onSaveCategoryDays(category, draft[category])}
                  className="rounded-[10px] bg-[var(--theme-primary)] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[var(--theme-primary-dark)]"
                >
                  保存
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
