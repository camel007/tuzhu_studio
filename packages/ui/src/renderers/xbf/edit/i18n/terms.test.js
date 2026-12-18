import test from "node:test";
import assert from "node:assert/strict";
import { findCommands } from "../commandSearch.js";
import { materialLabel } from "./materials.js";
import { commandErrorsZh } from "./commandErrors.js";
import { engineErrorsZh } from "./engineErrors.js";
import { sketchErrorsZh } from "./sketchErrors.js";
import { modelingZh } from "./modeling.js";
import { panelsZh } from "./panels.js";
import { displayTitles, ribbonZh } from "./ribbon.js";
import { sketchZh } from "./sketch.js";
import { cadText, editorZh } from "./terms.js";

const zh = cadText("zh-CN");
const en = cadText("en-US");

test("all built-in editor and sketch commands have a Chinese label, with an English fallback", () => {
  for (const sketching of [true, false]) {
    const commands = findCommands("", { sketching });
    assert.ok(commands.length > 0);
    for (const { label, detail } of commands) {
      assert.match(zh(label), /\p{Script=Han}/u, label);
      if (detail) assert.match(zh(detail), /\p{Script=Han}/u, detail);
      assert.equal(en(label), label);
    }
  }
  assert.equal(cadText("zh_Hans")("Extruded Boss/Base"), "拉伸凸台/基体");
  assert.equal(cadText("zh-TW")("Sketch"), "Sketch");
  assert.equal(en("Sketch"), "Sketch");
});

test("one meaning per shared label, with exactly the source substitutions", () => {
  const fields = label => (label.match(/\{\w+\}/g) || []).sort();
  for (const catalog of [commandErrorsZh, engineErrorsZh, sketchErrorsZh, modelingZh, panelsZh, ribbonZh, sketchZh]) {
    for (const [source, translation] of Object.entries(catalog)) {
      assert.ok(translation.trim().length > 0, source);
      assert.equal(editorZh[source], translation, source);
      assert.deepEqual(fields(translation), fields(source), source);
    }
  }
});

test("display values and unknown engine details are not translated recursively", () => {
  const file = "Sketch1$&{line}.py";
  assert.equal(zh("{file}, line {line}", { file, line: 2 }), file + "，第 2 行");
  assert.equal(en("{file}, line {line}", { file, line: 2 }), file + ", line 2");
  assert.equal(zh("Face 12"), "面 12");
  assert.equal(zh("Building the parts, 2 of 5"), "正在重建零件 2/5");
  assert.equal(zh("Custom error: Face 12"), "Custom error: Face 12");
  assert.equal(materialLabel(zh, "Alu_G6061_T6"), "铝合金 6061-T6");
  assert.equal(materialLabel(en, "Alu_G6061_T6"), "Aluminum 6061-T6");
});

test("automatic feature titles change language independently of explicitly named features and sketches", () => {
  const titles = new Map([["a", "Boss-Extrude1"], ["b", "Fillet6"], ["s", "Sketch1"]]);
  const tree = { features: [{ id: "a", sketch: { id: "s" } }, { id: "b", named: true }] };
  const state = { features: [{ key: "a", sketch: { name: "Sketch1" } }] };
  assert.deepEqual([...displayTitles(zh, titles, tree, state).values()], ["凸台-拉伸1", "Fillet6", "Sketch1"]);
  assert.equal(displayTitles(zh, titles, tree, {}).get("s"), "草图1");
  assert.equal(displayTitles(en, titles, tree, state), titles);
  assert.equal(titles.get("a"), "Boss-Extrude1");
});
