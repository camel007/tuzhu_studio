import { materialWords } from "../../../../lib/materialWords.js";

// Only the catalogue's display names are translated. The stored grade and picker value stay intact.
const names = {
  "ABS, flame retardant": "阻燃 ABS",
  "Alloy steel 52100, hardened low tempered": "合金钢 52100（淬火及低温回火）",
  "Alloy steel 1215, cold drawn": "合金钢 1215（冷拔）",
  "Alloy steel 4140, quenched tempered": "合金钢 4140（调质）",
  "Alloy steel 4340, quenched tempered": "合金钢 4340（调质）",
  "Aluminum AlSi10Mg, as built": "铝合金 AlSi10Mg（成形态）",
  "Aluminum 2024, aerospace": "航空铝合金 2024",
  "Aluminum 2A12-T4": "铝合金 2A12-T4", "Aluminum 5052-H32": "铝合金 5052-H32",
  "Aluminum 6061-T6": "铝合金 6061-T6", "Aluminum 7075-T6": "铝合金 7075-T6",
  Borosilicate: "硼硅玻璃",
  "Brass C360, half hard": "黄铜 C360（半硬）", "Brass C360, soft annealed": "黄铜 C360（软化退火）",
  "Bronze C51000, phosphor": "磷青铜 C51000", "Bronze C90500, tin": "锡青铜 C90500",
  "Bronze C93200, bearing": "轴承青铜 C93200", "CFRP, plate": "碳纤维复合板 CFRP",
  "Cardboard, corrugated": "瓦楞纸板", Castable: "可铸造树脂", Ceramic: "陶瓷",
  "Copper C110, annealed": "铜 C110（退火）", "Engineered wood MDF": "中密度纤维板 MDF",
  "Engineered wood OSB": "定向刨花板 OSB", Felt: "毛毡", Flexible: "柔性树脂", Foamboard: "泡沫板",
  "Gold, pure": "纯金", "Hardwood, american cherry": "美国樱桃木", "Hardwood, ash": "白蜡木",
  "Hardwood, beech": "榉木", "Hardwood, birch": "桦木", Hardwood: "硬木", "Hardwood, maple": "枫木",
  "Hardwood, oak": "橡木", "Hardwood, walnut": "胡桃木", "High-temperature resin": "耐高温树脂",
  Leather: "皮革", "Magnesium, structural": "结构用镁合金",
  "Mild steel 1018, cold drawn": "碳钢 1018（冷拔）", "Mild steel 1045, cold drawn": "碳钢 1045（冷拔）",
  "Mild steel A36, hot rolled": "低碳钢 A36（热轧）", "Mild steel, plain carbon": "普通低碳钢",
  "Nylon PA12": "尼龙 PA12", "Nylon PA12 GF35": "尼龙 PA12 GF35", "Nylon PA12, sintered": "尼龙 PA12（烧结）",
  "Nylon PA6": "尼龙 PA6", "PLA, carbon filled": "碳填充 PLA", "Paper, office": "办公用纸",
  "PEEK, molded": "PEEK（模塑）", "PEEK, printed": "PEEK（打印）", "Phenolic, bakelite": "酚醛塑料（电木）",
  Rubber: "橡胶", "Silver, pure": "纯银", "Soda-lime glass": "钠钙玻璃", Softwood: "软木材",
  "Softwood, pine": "松木", "Softwood, spruce": "云杉木", "Spring steel, quenched tempered": "弹簧钢（调质）",
  "Stainless steel 201, annealed": "不锈钢 201（退火）", "Stainless steel 303, annealed": "不锈钢 303（退火）",
  "Stainless steel 304, annealed": "不锈钢 304（退火）", "Stainless steel 316L, annealed": "不锈钢 316L（退火）",
  "Stainless steel 316L, as built": "不锈钢 316L（成形态）", "Stainless steel 430, annealed": "不锈钢 430（退火）",
  "Stainless steel 430, cold worked": "不锈钢 430（冷加工）", Standard: "标准树脂",
  "TPU Shore 95A": "TPU（邵氏硬度 95A）", "TPU, sintered": "TPU（烧结）",
  "Titanium grade 5, annealed": "钛合金 Grade 5（退火）", "Titanium TC4, as built": "钛合金 TC4（成形态）",
  "Tool steel A2, hardened": "工具钢 A2（淬硬）", "Tool steel A3, hardened": "工具钢 A3（淬硬）",
  "Tool steel D2, hardened": "工具钢 D2（淬硬）", "Tool steel, as built": "工具钢（成形态）",
  "Tool steel H13, hardened": "工具钢 H13（淬硬）", "Tool steel O1, hardened": "工具钢 O1（淬硬）",
  "Tool steel S7, hardened": "工具钢 S7（淬硬）", Tough: "高韧性树脂", Transparent: "透明树脂", Woven: "机织物"
};

export function materialLabel(t, name) {
  const label = materialWords(name);
  return t.zh && Object.hasOwn(names, label) ? names[label] : label;
}
