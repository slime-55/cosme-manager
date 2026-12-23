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
import { demoCollection, productPhoto } from "../lib/mock-data";
import {
  CATEGORIES,
  stateOf,
  STATES,
  type Category,
  type Cosmetic,
} from "../lib/types";
import { Artwork } from "./artwork";
import { Editor, type FormData } from "./editor";
import { Settings, THEMES, type ThemeName } from "./settings";

const storage = "cosme-note:cosmetics";
const sampleKey = "cosme-note:sample-preview";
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
  const state = stateOf(item);
  if (state === "使い切り") return "finished";
  if (state === "処分済み") return "discarded";
  if (!item.expirationDate) return state === "未開封" ? "unopened" : "unset";
  const days = daysUntil(item.expirationDate, today);
  return days < 0 ? "expired" : days <= 14 ? "soon" : "safe";
}
const format = (date: string) => (date ? date.replaceAll("-", ".") : "未登録");

function Card({
  item,
  today,
  edit,
  demo,
}: {
  item: Cosmetic;
  today: string;
  edit: () => void;
  demo: boolean;
}) {
  const tone = status(item, today);
  const days = daysUntil(item.expirationDate, today);
  const duration = Math.max(1, daysUntil(item.expirationDate, item.openedDate));
  const active = !["finished", "discarded"].includes(tone);
  const hasDeadline = active && !!item.expirationDate;
  const photo = productPhoto(item.imageUrl);
  const StatusIcon = {
    expired: CircleAlert,
    soon: CalendarClock,
    finished: CheckCheck,
    discarded: Archive,
    safe: Layers3,
    unopened: Archive,
    unset: Layers3,
  }[tone];
  const [failed, setFailed] = useState("");
  return (
    <article className={"product " + tone}>
      <div className={"art art-" + CATEGORIES.indexOf(item.category)}>
        {photo && failed !== photo ? (
          <NextImage
            unoptimized
            fill
            src={photo}
            alt={item.name}
            onError={() => setFailed(photo)}
          />
        ) : (
          <Artwork category={item.category} />
        )}
        <span className="category">
          {item.customCategoryName || item.category}
        </span>
      </div>
      <div className="details">
        <small>{item.brand || "ブランド未登録"}</small>
        <h3 title={item.name}>{item.name}</h3>
        <div className="condition">
          <span>
            <StatusIcon size={12} aria-hidden="true" />
            {stateOf(item) === "未開封" &&
            (tone === "soon" || tone === "expired")
              ? "未開封・"
              : ""}
            {
              {
                expired: "期限超過",
                soon: "もうすぐ期限",
                finished: "使い切り",
                safe: stateOf(item),
                discarded: "処分済み",
                unopened: "未開封",
                unset: "使用中",
              }[tone]
            }
          </span>
          {hasDeadline && (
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
                (!hasDeadline || !item.openedDate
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
              <dd>
                {!value && label === "推奨使用期限"
                  ? "期限未設定"
                  : format(value)}
              </dd>
            </div>
          ))}
        </dl>
        <button
          className="edit"
          onClick={edit}
          aria-label={item.name + (demo ? "を手持ちにコピー" : "を編集")}
        >
          {demo ? <Plus size={13} /> : <Pencil size={13} />}
          {demo ? "手持ちにコピー" : "編集"}
        </button>
      </div>
    </article>
  );
}
export default function Home() {
  const [owned, setItems] = useState<Cosmetic[]>([]);
  const [demo, setDemo] = useState(false);
  const [stateFilter, setStateFilter] = useState("すべて");
  const [toast, setToast] = useState("");
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(timer);
  }, [toast]);
  const [ready, setReady] = useState(false);
  const [today, setToday] = useState("");
  const items = demo && today ? demoCollection(today) : owned;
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
      const data = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(data)) throw new Error();
      setItems(data);
      setDemo(sessionStorage.getItem(sampleKey) === "active");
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
    if (!ready) return false;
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
    const expirationDate = form.expirationDate;
    const next =
      editing && !demo
        ? owned.map((i) =>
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
            ...owned,
          ];
    if (!persist(next)) return false;
    setEditing(undefined);
    if (demo) changeSample(false);
    setView("collection");
    select("all");
    setToast(
      editing && !demo
        ? "変更を保存しました。"
        : "手持ちのコスメに登録しました。",
    );
    return true;
  }
  function changeSample(active: boolean) {
    if (active) sessionStorage.setItem(sampleKey, "active");
    else sessionStorage.removeItem(sampleKey);
    setDemo(active);
    select("all");
    setView("collection");
  }
  function select(f: Filter) {
    setFilter(f);
    setStateFilter("すべて");
    setQuery("");
    setCategory("すべて");
  }
  const list = items
    .filter(
      (i) =>
        (filter === "all" || status(i, today) === filter) &&
        (category === "すべて" || category === i.category) &&
        (stateFilter === "すべて" || stateOf(i) === stateFilter) &&
        (i.brand + i.name).toLowerCase().includes(query.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === "登録が新しい順"
        ? b.createdAt.localeCompare(a.createdAt)
        : (a.expirationDate || "9999").localeCompare(
            b.expirationDate || "9999",
          ),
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
      {toast && (
        <div role="status" className="toast">
          <CheckCheck size={16} />
          {toast}
        </div>
      )}
      {error && (
        <p role="alert" className="wrap">
          {error}
        </p>
      )}
      {view === "settings" ? (
        <Settings
          demo={demo}
          onChangeSample={() => changeSample(!demo)}
          ready={ready}
          theme={theme}
          categoryDays={categoryDays}
          setTheme={(t) => {
            try {
              localStorage.setItem(themeKey, t);
              setTheme(t);
              setToast("テーマカラーを変更しました。");
            } catch {
              setError("設定を保存できませんでした。");
            }
          }}
          onSaveCategoryDays={(c, days) => {
            if (!ready) return;
            if (!Number.isInteger(days) || days < 0 || days > 36500) {
              setError("期限は0〜36500の整数で入力してください。");
              return;
            }
            const next = { ...categoryDays, [c]: Math.floor(days) };
            try {
              const previous = localStorage.getItem(daysKey);
              localStorage.setItem(daysKey, JSON.stringify(next));
              if (
                persist(
                  owned.map((i) =>
                    i.category === c &&
                    i.expiryMode !== "manual" &&
                    i.openedDate &&
                    stateOf(i) !== "未開封"
                      ? { ...i, expirationDate: addDays(i.openedDate, next[c]) }
                      : i,
                  ),
                )
              ) {
                setDays(next);
                setToast("カテゴリの管理日数を保存しました。");
              } else if (previous === null) localStorage.removeItem(daysKey);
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
          {demo && (
            <p className="sample-notice">
              <strong>サンプルデータを表示中</strong>
              　架空の5点で使い方を試せます。設定から終了できます。
            </p>
          )}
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
                  : filter === "soon"
                    ? "期限が近いコスメ"
                    : stats.find((s) => s.key === filter)?.title + "のコスメ"}
              </h2>
              <span aria-live="polite">{list.length} アイテム</span>
            </div>
            {items.length > 0 && (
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
                  <Layers3 />
                  <select
                    aria-label="使用状態"
                    value={stateFilter}
                    onChange={(e) => setStateFilter(e.target.value)}
                  >
                    <option value="すべて">全ステータス</option>
                    {STATES.map((s) => (
                      <option key={s}>{s}</option>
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
            )}
            <div className="cards">
              {list.map((i) => (
                <Card
                  key={i.id}
                  demo={demo}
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
                  {items.length
                    ? "条件に合うコスメがありません。検索語や絞り込み条件を変更してください。"
                    : "手持ちのコスメはまだありません。最初の1点を記録しましょう。"}
                </p>
                {items.length ? (
                  <button onClick={() => select("all")}>
                    検索・絞り込みを解除
                  </button>
                ) : (
                  <div className="empty-actions">
                    <button
                      className="primary"
                      onClick={() => setEditing(null)}
                    >
                      コスメを登録
                    </button>
                    <button
                      className="sample-action"
                      onClick={() => changeSample(true)}
                    >
                      サンプルデータで試してみる
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}
      {editing !== undefined && (
        <Editor
          key={editing?.id ?? "new"}
          copying={demo && !!editing}
          item={editing}
          categoryDays={categoryDays}
          close={() => setEditing(undefined)}
          save={save}
          remove={() => {
            if (
              editing &&
              !demo &&
              window.confirm(
                "「" +
                  editing.name +
                  "」を削除しますか？この操作は取り消せません。",
              ) &&
              persist(owned.filter((i) => i.id !== editing.id))
            ) {
              setEditing(undefined);
              setToast("コスメを削除しました。");
            }
          }}
        />
      )}
    </main>
  );
}
