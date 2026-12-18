import { localeForTag } from "../../../../i18n/locale.js";
import { commandErrorsZh } from "./commandErrors.js";
import { engineErrorsZh } from "./engineErrors.js";
import { sketchErrorsZh } from "./sketchErrors.js";
import { modelingZh } from "./modeling.js";
import { panelsZh } from "./panels.js";
import { ribbonZh } from "./ribbon.js";
import { sketchZh } from "./sketch.js";

// The editor keeps commands, model data and history in the engine's own vocabulary.
// This catalogue is for UI labels only, at the point where a component draws them.
export const editorZh = Object.freeze({
  ...commandErrorsZh, ...engineErrorsZh, ...sketchErrorsZh,
  ...modelingZh, ...panelsZh, ...sketchZh, ...ribbonZh
});

function generated(source) {
  const element = /^(Face|Edge|Vertex) (\d+)$/.exec(source);
  if (element) return `${{ Face: "面", Edge: "边线", Vertex: "顶点" }[element[1]]} ${element[2]}`;
  const progress = /^Building the parts, (\d+) of (\d+)$/.exec(source);
  if (progress) return `正在重建零件 ${progress[1]}/${progress[2]}`;
  const time = /^(\d+) (min|h) ago$/.exec(source);
  if (time) return `${time[1]} ${time[2] === "h" ? "小时前" : "分钟前"}`;
  const fixed = /^(.+) isn't an editable sketch yet: it's built from fixed shapes, so only its sizes change, in the panel\.$/.exec(source);
  if (fixed) return `“${fixed[1]}”由固定形状构成，目前只能在面板中修改尺寸。`;
  const blocked = /^(.+) is used by (.+)\. (Delete|Suppress) .+ first, or ask the agent\.$/.exec(source);
  if (blocked) return `“${blocked[1]}”已被“${blocked[2]}”引用。请先${blocked[3] === "Delete" ? "删除" : "压缩"}引用它的特征，或让 AI 协助处理。`;
  const failed = /^(.+) could not be (deleted|suppressed)\.$/.exec(source);
  if (failed) return `无法${failed[2] === "deleted" ? "删除" : "压缩"}“${failed[1]}”。`;
  return source;
}

// Interpolate once. A filename or a value containing braces or $& stays exactly as supplied.
function makeText(zh) {
  const text = (source, values) => {
    if (typeof source !== "string") return source;
    const shown = !zh ? source : Object.hasOwn(editorZh, source) ? editorZh[source] : generated(source);
    return values ? shown.replace(/\{(\w+)\}/g, (whole, key) =>
      Object.hasOwn(values, key) ? String(values[key]) : whole) : shown;
  };
  return Object.assign(text, { zh });
}
const simplified = makeText(true);
const english = makeText(false);
export const cadText = locale => localeForTag(locale) === "zh-CN" ? simplified : english;
