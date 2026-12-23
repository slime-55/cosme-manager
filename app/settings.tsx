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
  demo,
  onChangeSample,
  ready,
}: {
  ready: boolean;
  demo: boolean;
  onChangeSample: () => void;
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
        <h2 className="mb-1 text-lg font-bold text-ink">サンプルデータ</h2>
        <p className="mb-3 text-xs text-muted">
          {demo
            ? "サンプルを表示中です。終了すると手持ちの一覧に戻ります。"
            : "架空の商品を使って、一覧や期限の絞り込みを試せます。"}
        </p>
        <button
          className="sample-action"
          disabled={!ready}
          onClick={onChangeSample}
        >
          {demo ? "サンプルデータを終了" : "サンプルデータで試してみる"}
        </button>
      </section>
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
              aria-pressed={theme === name}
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
          日数はアプリ独自の管理用初期値です。保存すると、手持ちのコスメのうち、開封日を登録して自動算出を選んだ商品に反映されます。商品ごとの手動設定は保持されます。
          <br />
          メーカーが指定する使用期限や開封後使用期間を優先してください。表示期限は管理上の目安で、安全性を保証するものではありません。
          <br />
          <a
            className="underline"
            href="https://faq.wp.shiseido.co.jp/faq/show/199?site_domain=support"
            target="_blank"
            rel="noreferrer"
          >
            保管と開封後の取り扱いの参考：資生堂「化粧品には使用期限が書いてありません。」
          </a>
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
                  aria-label={category + "の管理日数"}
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
