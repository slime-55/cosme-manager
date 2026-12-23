import type { Category } from "../lib/types";

const shapes: Record<Category, string> = {
  ファンデーション: "bottle",
  下地: "base",
  プライマー: "primer",
  BBクリーム: "tube",
  コンシーラー: "wand",
  フェイスパウダー: "powder",
  シェーディング: "bronzer",
  ハイライト: "glow",
  アイシャドウ: "palette",
  アイライナー: "liner",
  マスカラ: "mascara",
  アイブロウ: "brow",
  チーク: "blush",
  リップ: "lip",
  スキンケア: "jar",
  その他: "pot",
};
export function Artwork({
  category,
  brand = "",
}: {
  category: Category;
  brand?: string;
}) {
  return (
    <div aria-hidden="true" className={"object " + shapes[category]}>
      <div className="case">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="cap" />
      <b>{brand}</b>
    </div>
  );
}
