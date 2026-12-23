import NextImage from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Camera, X } from "lucide-react";
import {
  CATEGORIES,
  STATES,
  stateOf,
  type ItemState,
  type Category,
  type Cosmetic,
} from "../lib/types";

import { addDays } from "../lib/expiration";
import { productPhoto } from "../lib/mock-data";

export type FormData = Pick<
  Cosmetic,
  | "brand"
  | "name"
  | "category"
  | "purchaseDate"
  | "openedDate"
  | "imageUrl"
  | "finished"
  | "state"
  | "expiryMode"
  | "expirationDate"
>;

async function readPhoto(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 720 / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error();
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.78);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function Editor({
  item,
  copying,
  categoryDays,
  close,
  save,
  remove,
}: {
  item: Cosmetic | null;
  copying: boolean;
  categoryDays: Record<Category, number>;
  close: () => void;
  save: (data: FormData) => boolean;
  remove: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState<FormData>(
    item
      ? {
          ...item,
          imageUrl: productPhoto(item.imageUrl),
          state: stateOf(item),
          expiryMode: item.expiryMode || "auto",
        }
      : {
          brand: "",
          name: "",
          category: "リップ",
          purchaseDate: "",
          openedDate: "",
          imageUrl: "",
          finished: false,
          state: "使用中",
          expiryMode: "auto",
          expirationDate: "",
        },
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    return () => d.close();
  }, []);
  function update<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }
  const [attempted, setAttempted] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const opened = form.state === "未開封" ? "" : form.openedDate;
  const manual = form.expiryMode === "manual";
  const expiry = manual
    ? form.expirationDate
    : !opened
      ? ""
      : item &&
          !copying &&
          item.expiryMode !== "manual" &&
          item.category === form.category &&
          item.openedDate === opened
        ? item.expirationDate
        : addDays(opened, categoryDays[form.category]);
  const problems = {
    name: !form.name.trim() ? "商品名を入力してください。" : "",
    openedDate:
      opened && form.purchaseDate && opened < form.purchaseDate
        ? "購入日以降の日付を入力してください。"
        : "",
    expirationDate:
      manual && !expiry ? "手動設定する期限を入力してください。" : "",
  };
  function submit(e: FormEvent) {
    e.preventDefault();
    setAttempted(true);
    const invalid = Object.entries(problems).find(([, v]) => v);
    if (invalid) {
      dialog.current
        ?.querySelector<HTMLElement>('[name="' + invalid[0] + '"]')
        ?.focus();
      return;
    }
    if (
      (form.state === "処分済み" || form.state === "使い切り") &&
      (!item || stateOf(item) !== form.state) &&
      !window.confirm(
        "「" +
          form.name +
          "」を" +
          form.state +
          "として記録しますか？あとから編集できます。",
      )
    )
      return;
    if (
      !save({
        ...form,
        openedDate: opened,
        expirationDate: expiry,
        finished: form.state === "使い切り",
        brand: form.brand.trim(),
        name: form.name.trim(),
      })
    )
      setError("保存できませんでした。ブラウザの空き容量を確認してください。");
  }
  return (
    <dialog
      aria-labelledby="editor-title"
      ref={dialog}
      onCancel={close}
      className="editor"
    >
      <div className="row">
        <h2 id="editor-title">
          {copying ? "手持ちにコピー" : item ? "コスメを編集" : "コスメを登録"}
        </h2>
        <button onClick={close} aria-label="閉じる">
          <X size={20} />
        </button>
      </div>
      <form noValidate onSubmit={submit}>
        <div className="upload">
          {form.imageUrl && (
            <NextImage
              unoptimized
              width={55}
              height={55}
              src={form.imageUrl}
              alt="登録画像"
            />
          )}
          <label>
            <Camera size={16} />
            {form.imageUrl ? "画像を変更" : "画像を登録（任意）"}
            <input
              type="file"
              accept="image/*"
              disabled={busy}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                setBusy(true);
                setPhotoError("");
                try {
                  update("imageUrl", await readPhoto(file));
                } catch {
                  setPhotoError(
                    "画像を読み込めませんでした。別の画像を選んでください。",
                  );
                } finally {
                  setBusy(false);
                }
              }}
            />
          </label>
          {form.imageUrl && (
            <button type="button" onClick={() => update("imageUrl", "")}>
              画像を外す
            </button>
          )}
        </div>
        {photoError && <p role="alert">{photoError}</p>}
        <label>
          商品名（必須）
          <input
            className="field"
            name="name"
            required
            placeholder="例：ローズティント 02"
            value={form.name}
            aria-invalid={attempted && !!problems.name}
            onChange={(e) => update("name", e.target.value)}
          />
          {attempted && problems.name && <em role="alert">{problems.name}</em>}
        </label>
        <label>
          ブランド名（任意）
          <input
            className="field"
            placeholder="例：CANMAKE"
            value={form.brand}
            onChange={(e) => update("brand", e.target.value)}
          />
        </label>
        <div className="dates">
          <label>
            カテゴリ（必須）
            <select
              required
              className="field"
              value={form.category}
              onChange={(e) => update("category", e.target.value as Category)}
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            使用状態（必須）
            <select
              required
              className="field"
              name="state"
              value={form.state}
              onChange={(e) => update("state", e.target.value as ItemState)}
            >
              {STATES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="dates">
          <label>
            購入日（任意）
            <input
              name="purchaseDate"
              type="date"
              className="field"
              value={form.purchaseDate}
              onChange={(e) => update("purchaseDate", e.target.value)}
            />
          </label>
          {form.state !== "未開封" && (
            <label>
              開封日（任意）
              <input
                name="openedDate"
                type="date"
                className="field"
                value={form.openedDate}
                onChange={(e) => update("openedDate", e.target.value)}
              />
              {attempted && problems.openedDate && (
                <em role="alert">{problems.openedDate}</em>
              )}
            </label>
          )}
        </div>
        <div className="expiry-box">
          <label>
            期限の設定方法
            <select
              className="field"
              name="mode"
              value={form.expiryMode}
              onChange={(e) =>
                update("expiryMode", e.target.value as "auto" | "manual")
              }
            >
              <option value="auto">開封日から自動算出</option>
              <option value="manual">商品ごとに手動設定</option>
            </select>
          </label>
          {manual ? (
            <label>
              推奨使用期限（必須）
              <input
                type="date"
                name="expirationDate"
                className="field"
                value={form.expirationDate}
                onChange={(e) => update("expirationDate", e.target.value)}
              />
              {attempted && problems.expirationDate && (
                <em role="alert">{problems.expirationDate}</em>
              )}
            </label>
          ) : (
            <p aria-live="polite">
              推奨使用期限　<strong>{expiry || "期限未設定"}</strong>
              <br />
              {opened
                ? "カテゴリの管理日数：" + categoryDays[form.category] + "日"
                : "開封日が分かったら、あとから入力できます。"}
            </p>
          )}
          <p>
            期限は管理上の目安です。メーカー指定の使用期限・開封後使用期間を優先してください。
          </p>
        </div>
        {error && <p role="alert">{error}</p>}
        <div className="row">
          {item && !copying && (
            <button type="button" className="remove" onClick={remove}>
              このコスメを削除
            </button>
          )}
          <button type="submit" disabled={busy} className="primary">
            {busy ? "画像を処理中…" : "保存する"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
