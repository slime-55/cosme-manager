import NextImage from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Camera, X } from "lucide-react";
import { CATEGORIES, type Category, type Cosmetic } from "../lib/types";

export type FormData = Pick<
  Cosmetic,
  | "brand"
  | "name"
  | "category"
  | "purchaseDate"
  | "openedDate"
  | "imageUrl"
  | "finished"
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
  categoryDays,
  close,
  save,
  remove,
}: {
  item: Cosmetic | null;
  categoryDays: Record<Category, number>;
  close: () => void;
  save: (data: FormData) => boolean;
  remove: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState<FormData>(
    item || {
      brand: "",
      name: "",
      category: "リップ",
      purchaseDate: "",
      openedDate: "",
      imageUrl: "",
      finished: false,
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
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!form.brand.trim() || !form.name.trim()) {
      setError("ブランド名と商品名を入力してください。");
      return;
    }
    if (!save({ ...form, brand: form.brand.trim(), name: form.name.trim() }))
      setError("保存できませんでした。ブラウザの空き容量を確認してください。");
  }
  return (
    <dialog ref={dialog} onCancel={close} className="editor">
      <div className="row">
        <h2>{item ? "コスメを編集" : "コスメを登録"}</h2>
        <button onClick={close} aria-label="閉じる">
          <X size={20} />
        </button>
      </div>
      <form onSubmit={submit}>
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
            {form.imageUrl ? "画像を変更" : "画像を登録"}
            <input
              type="file"
              accept="image/*"
              disabled={busy}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                setBusy(true);
                setError("");
                try {
                  update("imageUrl", await readPhoto(file));
                } catch {
                  setError(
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
        <label>
          ブランド名
          <input
            required
            className="field"
            value={form.brand}
            onChange={(e) => update("brand", e.target.value)}
          />
        </label>
        <label>
          商品名
          <input
            required
            className="field"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
          />
        </label>
        <label>
          カテゴリ
          <select
            className="field"
            value={form.category}
            onChange={(e) => update("category", e.target.value as Category)}
          >
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <div className="dates">
          <label>
            購入日
            <input
              type="date"
              className="field"
              value={form.purchaseDate}
              onChange={(e) => update("purchaseDate", e.target.value)}
            />
          </label>
          <label>
            開封日
            <input
              required
              type="date"
              className="field"
              value={form.openedDate}
              onChange={(e) => update("openedDate", e.target.value)}
            />
          </label>
        </div>
        <p>
          推奨使用期限の目安は開封から {categoryDays[form.category]} 日です。
        </p>
        <label>
          <input
            type="checkbox"
            checked={!!form.finished}
            onChange={(e) => update("finished", e.target.checked)}
          />{" "}
          使い切ったコスメとして記録
        </label>
        {error && <p role="alert">{error}</p>}
        <div className="row">
          {item && (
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
