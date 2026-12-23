"use client";

import NextImage from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import {
  Archive,
  ArrowDownUp,
  CalendarClock,
  CheckCheck,
  ChevronDown,
  CircleAlert,
  Flower2,
  Layers3,
  LayoutGrid,
  Pencil,
  Plus,
  Search,
  Settings2,
  SlidersHorizontal,
} from "lucide-react";
import {
  addDays,
  daysUntil,
  EXPIRATION_MONTHS,
  localDate,
} from "../lib/expiration";
import { mockCosmetics } from "../lib/mock-data";
import { CATEGORIES, type Category, type Cosmetic } from "../lib/types";
import { Artwork } from "./artwork";
import { Editor, type FormData } from "./editor";
import { Settings, THEMES, type ThemeName } from "./settings";

const storage = "cosme-note:cosmetics";
const themeKey = "cosme-note:theme";
const daysKey = "cosme-note:category-days";
const defaults = Object.fromEntries(
  CATEGORIES.map((c) => [c, EXPIRATION_MONTHS[c] * 30]),
) as Record<Category, number>;
const stats = [
  { key: "all", title: "登録コスメ", icon: Archive },
  { key: "soon", title: "期限が近い", icon: CalendarClock },
  { key: "expired", title: "期限超過", icon: CircleAlert },
  { key: "finished", title: "使い切り", icon: CheckCheck },
] as const;
type Filter = (typeof stats)[number]["key"];
function status(item: Cosmetic, today: string) {
  if (item.finished) return "finished";
  const days = daysUntil(item.expirationDate, today);
  return days < 0 ? "expired" : days <= 14 ? "soon" : "safe";
}
function seed(today: string) {
  return mockCosmetics.map((item, i) => {
    const expirationDate = addDays(today, [85, 9, 192, -4][i]);
    const openedDate = addDays(expirationDate, -defaults[item.category]);
    return {
      ...item,
      expirationDate,
      openedDate,
      purchaseDate: addDays(openedDate, -5),
      createdAt: openedDate + "T12:00:00",
    };
  });
}
const format = (date: string) => (date ? date.replaceAll("-", ".") : "未登録");

function Card({
  item,
  today,
  edit,
}: {
  item: Cosmetic;
  today: string;
  edit: () => void;
}) {
  const tone = status(item, today);
  const days = daysUntil(item.expirationDate, today);
  const duration = Math.max(1, daysUntil(item.expirationDate, item.openedDate));
  const [failed, setFailed] = useState("");
  return (
    <article className={"product " + tone}>
      <div className={"art art-" + CATEGORIES.indexOf(item.category)}>
        {item.imageUrl && failed !== item.imageUrl ? (
          <NextImage
            unoptimized
            fill
            src={item.imageUrl}
            alt={item.name}
            onError={() => setFailed(item.imageUrl)}
          />
        ) : (
          <Artwork category={item.category} brand={item.brand} />
        )}
        <span className="category">
          {item.customCategoryName || item.category}
        </span>
      </div>
      <div className="details">
        <small>{item.brand}</small>
        <h3>{item.name}</h3>
        <div className="condition">
          <span>
            <i />
            {
              {
                expired: "期限超過",
                soon: "もうすぐ期限",
                finished: "使い切り",
                safe: "使用中",
              }[tone]
            }
          </span>
          {!item.finished && (
            <strong>
              {days < 0
                ? -days + "日超過"
                : days === 0
                  ? "今日まで"
                  : "残り " + days + "日"}
            </strong>
          )}
        </div>
        <div className="track" aria-hidden="true">
          <i
            style={{
              width:
                (item.finished
                  ? 0
                  : Math.max(0, Math.min(100, (100 * days) / duration))) + "%",
            }}
          />
        </div>
        <dl>
          {[
            ["購入日", item.purchaseDate],
            ["開封日", item.openedDate],
            ["推奨使用期限", item.expirationDate],
          ].map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{format(value)}</dd>
            </div>
          ))}
        </dl>
        <button
          className="edit"
          onClick={edit}
          aria-label={item.name + "を編集"}
        >
          <Pencil size={13} />
          編集
        </button>
      </div>
    </article>
  );
}
export default function Home() {
  const [items, setItems] = useState<Cosmetic[]>([]);
  const [ready, setReady] = useState(false);
  const [today, setToday] = useState("");
  const [theme, setTheme] = useState<ThemeName>("ピンク");
  const [categoryDays, setDays] = useState(defaults);
  const [view, setView] = useState("collection");
  const [filter, setFilter] = useState<Filter>("all");
  const [category, setCategory] = useState("すべて");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("期限が近い順");
  const [editing, setEditing] = useState<Cosmetic | null | undefined>(
    undefined,
  );
  const [error, setError] = useState("");
  useEffect(() => {
    const now = localDate();
    setToday(now);
    try {
      const raw = localStorage.getItem(storage);
      const data = raw ? JSON.parse(raw) : seed(now);
      if (!Array.isArray(data)) throw new Error();
      setItems(data);
      if (!raw) localStorage.setItem(storage, JSON.stringify(data));
      const t = localStorage.getItem(themeKey) as ThemeName;
      if (t && t in THEMES) setTheme(t);
      setDays({
        ...defaults,
        ...JSON.parse(localStorage.getItem(daysKey) || "{}"),
      });
      setReady(true);
    } catch {
      setError("ブラウザの保存データを読み込めませんでした。");
    }
    const tick = window.setInterval(() => setToday(localDate()), 60000);
    return () => clearInterval(tick);
  }, []);
  function persist(next: Cosmetic[]) {
    try {
      localStorage.setItem(storage, JSON.stringify(next));
      setItems(next);
      setError("");
      return true;
    } catch {
      setError(
        "データを保存できませんでした。ブラウザの空き容量を確認してください。",
      );
      return false;
    }
  }
  function save(form: FormData) {
    const expirationDate =
      editing &&
      editing.category === form.category &&
      editing.openedDate === form.openedDate
        ? editing.expirationDate
        : addDays(form.openedDate, categoryDays[form.category]);
    const next = editing
      ? items.map((i) =>
          i.id === editing.id
            ? {
                ...i,
                ...form,
                customCategoryName:
                  editing.category === form.category
                    ? editing.customCategoryName
                    : undefined,
                expirationDate,
              }
            : i,
        )
      : [
          {
            ...form,
            expirationDate,
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
          },
          ...items,
        ];
    if (!persist(next)) return false;
    setEditing(undefined);
    return true;
  }
  function select(f: Filter) {
    setFilter(f);
    setQuery("");
    setCategory("すべて");
  }
  const list = items
    .filter(
      (i) =>
        (filter === "all" || status(i, today) === filter) &&
        (category === "すべて" || category === i.category) &&
        (i.brand + i.name).toLowerCase().includes(query.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === "登録が新しい順"
        ? b.createdAt.localeCompare(a.createdAt)
        : a.expirationDate.localeCompare(b.expirationDate),
    );
  const palette = THEMES[theme];
  return (
    <main
      style={
        {
          "--theme-primary": palette.primary,
          "--theme-primary-dark": palette.dark,
          "--theme-soft": palette.soft,
          "--theme-bg": palette.bg,
        } as CSSProperties
      }
    >
      <header className="header">
        <div className="wrap nav">
          <button className="logo" onClick={() => setView("collection")}>
            <span>
              <Flower2 size={22} />
            </span>
            COSME NOTE
          </button>
          <nav>
            <button
              className={view === "collection" ? "active" : ""}
              onClick={() => setView("collection")}
            >
              <LayoutGrid />
              マイコレクション
            </button>
            <button
              className={view === "settings" ? "active" : ""}
              onClick={() => setView("settings")}
            >
              <Settings2 />
              設定
            </button>
          </nav>
          <button
            className="primary"
            disabled={!ready}
            onClick={() => setEditing(null)}
          >
            <Plus size={16} />
            コスメを登録
          </button>
        </div>
      </header>
      {error && (
        <p role="alert" className="wrap">
          {error}
        </p>
      )}
      {view === "settings" ? (
        <Settings
          theme={theme}
          categoryDays={categoryDays}
          setTheme={(t) => {
            try {
              localStorage.setItem(themeKey, t);
              setTheme(t);
            } catch {
              setError("設定を保存できませんでした。");
            }
          }}
          onSaveCategoryDays={(c, days) => {
            if (!Number.isFinite(days) || days < 0 || days > 36500) {
              setError("期限は0〜36500日で入力してください。");
              return;
            }
            const next = { ...categoryDays, [c]: Math.floor(days) };
            try {
              const previous = localStorage.getItem(daysKey);
              localStorage.setItem(daysKey, JSON.stringify(next));
              if (
                persist(
                  items.map((i) =>
                    i.category === c
                      ? { ...i, expirationDate: addDays(i.openedDate, next[c]) }
                      : i,
                  ),
                )
              )
                setDays(next);
              else if (previous === null) localStorage.removeItem(daysKey);
              else localStorage.setItem(daysKey, previous);
            } catch {
              setError("設定を保存できませんでした。");
            }
          }}
        />
      ) : (
        <div className="wrap dashboard">
          <section className="hero">
            <div className="hero-text">
              <h1>My Cosmetics</h1>
              <p>手持ちのコスメと使用期限を、ひと目で。</p>
            </div>
            <div className="still" aria-hidden="true">
              <Artwork category="リップ" />
              <Artwork category="ファンデーション" brand="COSME NOTE" />
              <Artwork category="チーク" />
            </div>
          </section>
          <section className="stats" aria-label="コスメの状態で絞り込み">
            {stats.map(({ key, title, icon: Icon }) => (
              <button
                key={key}
                className={"stat " + key}
                aria-pressed={filter === key}
                onClick={() => select(key)}
              >
                <span className="stat-icon">
                  <Icon size={19} />
                </span>
                <span className="stat-body">
                  <span>
                    {title}
                    {key === "soon" && (
                      <small className="threshold">14日以内</small>
                    )}
                  </span>
                  <b>
                    {key === "all"
                      ? items.length
                      : items.filter((i) => status(i, today) === key).length}
                    <em>点</em>
                  </b>
                </span>
              </button>
            ))}
          </section>
          <section>
            <div className="collection-head">
              <h2>
                <Layers3 size={21} />
                {filter === "all"
                  ? "コスメ一覧"
                  : stats.find((s) => s.key === filter)?.title + "のコスメ"}
              </h2>
              <span aria-live="polite">{list.length} アイテム</span>
            </div>
            <div className="tools">
              <label className="search">
                <Search size={17} />
                <input
                  aria-label="商品名・ブランド名で検索"
                  placeholder="商品名・ブランド名で検索"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              <label className="select">
                <SlidersHorizontal />
                <select
                  aria-label="カテゴリ"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="すべて">全カテゴリ</option>
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <ChevronDown />
              </label>
              <label className="select">
                <ArrowDownUp />
                <select
                  aria-label="並び順"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option>期限が近い順</option>
                  <option>登録が新しい順</option>
                </select>
                <ChevronDown />
              </label>
            </div>
            <div className="cards">
              {list.map((i) => (
                <Card
                  key={i.id}
                  item={i}
                  today={today}
                  edit={() => setEditing(i)}
                />
              ))}
            </div>
            {ready && !list.length && (
              <div className="empty">
                <Archive />
                <p>
                  {filter === "finished" && !query && category === "すべて"
                    ? "使い切ったコスメはここに並びます。編集画面から記録できます。"
                    : "条件に合うコスメがありません。"}
                </p>
                <button onClick={() => select("all")}>
                  すべてのコスメを表示
                </button>
              </div>
            )}
          </section>
        </div>
      )}
      {editing !== undefined && (
        <Editor
          item={editing}
          categoryDays={categoryDays}
          close={() => setEditing(undefined)}
          save={save}
          remove={() => {
            if (
              editing &&
              window.confirm(
                "「" +
                  editing.name +
                  "」を削除しますか？この操作は取り消せません。",
              ) &&
              persist(items.filter((i) => i.id !== editing.id))
            )
              setEditing(undefined);
          }}
        />
      )}
    </main>
  );
}
