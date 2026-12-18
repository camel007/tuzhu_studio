import { X } from "lucide-react";
import { featureTitle } from "./i18n/ribbon.js";
import { useCadText } from "./i18n/useCadText.js";
import { TREE_GLYPH_STROKE } from "@cad/ui/primitives/tree-row";
import { cn } from "@cad/ui/utils";
import {
  FileSheetControlRow,
  FileSheetSettingsSection,
  FileSheetValueInput
} from "../../kit/inspector/FileSheet.js";
import {
  FileSheetCheckboxRow,
  FileSheetSelectRow
} from "../../kit/inspector/FileSheetRows.js";
import { Button } from "@cad/ui/primitives/button";
import { TOOL_PANEL_BUTTON_CLASS } from "../../kit/tools/ToolPanel.jsx";
import { SketchIcon } from "./cadIcons.jsx";
import { ConfirmButtons } from "./ConfirmButtons.jsx";
import { SelectionList } from "./EditCommand.jsx";
import { ORIGIN_PLANES, selectionItems } from "./editMode.js";
import { nxPlane } from "./nx.js";
import { formatValue, MODEL_TOOLS, MODIFY_TOOLS, newCurves, PATTERN_TOOLS, patternOp, patternSettings, polygonSides, relationsFor, relationsOn, sketchTool,
  toolSize } from "./sketchMode.js";
import { WORKSPACE_PRESS_CLASS } from "../../../lib/workspaceSurface.js";
import { EDIT_TEXT_CLASSES } from "./editText.js";

const STATUS_CLASSES = Object.freeze({ "Fully defined": "text-foreground", "Under defined": "text-info",
  "Over defined": "text-destructive" });
const CHIP_CLASS = `rounded-md border border-border px-2 py-0.5 text-tiny text-foreground hover:bg-accent/50 disabled:opacity-50 ${WORKSPACE_PRESS_CLASS}`;

// The sketch engine numbers its entities and constraints (Line1, Horizontal2). Only
// their display names change. The selection, dimension IDs and formulas retain the source IDs.
function entityLabel(t, id) {
  if (!t.zh || !id) return id;
  if (id === "Origin") return t(id);
  const match = /^(Line|Point|Arc|Circle|Spline|Fillet|Chamfer|Horizontal|Vertical|Parallel|Perpendicular|Coincident|Collinear|Tangent|Concentric|Equal|Midpoint|Symmetric|Fixed|OnEdge|Pattern|Offset)([1-9]\d*)$/.exec(id);
  return match ? t(match[1]) + match[2] : id;
}

/** A sketch tool's size, typed over as SolidWorks' PropertyManager takes it: a number, or a size's name. */
function SizeRow({ label, value, unit, disabled, onCommit }) {
  return <FileSheetControlRow label={label} trailing={<span className="flex shrink-0 items-center gap-1">
    <FileSheetValueInput value={value} ariaLabel={label} disabled={disabled}
      onValueCommit={draft => { const text = String(draft).trim(); if (text) onCommit(text); }} />
    <span className="w-6 text-tiny text-muted-foreground">{unit}</span>
  </span>} />;
}

function Header({ title, detail, actions = null }) {
  return <div className="flex items-center gap-1.5 border-b border-border px-2 py-1.5">
    <SketchIcon className="size-5 shrink-0" />
    <h2 className="min-w-0 flex-1 truncate text-xs font-normal leading-4 text-foreground">{title}</h2>
    {detail ? <span className="shrink-0 truncate text-tiny text-muted-foreground">{detail}</span> : null}
    {actions}
  </div>;
}

/**
 * A sketch pattern's PropertyManager, as SolidWorks' Linear and Circular Sketch Pattern set theirs
 * out: the entities selected to copy, a linear pattern's spacing, instances and angle, a circular
 * one's instances, total angle and the point it turns about; the copies are drawn dashed on the
 * sketch until the pattern is made.
 */
function PatternSettings({ edit, tool, units, disabled }) {
  const t = useCadText();
  const settings = edit.sketchSettings || {};
  const pattern = patternSettings(tool, settings, edit.sketchSelection, edit.sketch?.state, units);
  const set = key => text => edit.setSketchSettings({ [key]: text });
  const make = async () => {
    const reply = await edit.sketchOp(patternOp(pattern));
    if (reply?.ok) edit.selectInSketch([]);
  };
  return <>
    <p className={`${EDIT_TEXT_CLASSES} pb-1`}>{t("Entities to pattern")}</p>
    {pattern.items.length ? <ul aria-label={t("Entities to pattern")} className="mx-2 mb-1.5 flex flex-col rounded-md border border-border px-2 py-1 text-tiny leading-5 text-foreground">
      {pattern.items.map(id => <li key={id} className="truncate">{entityLabel(t, id)}</li>)}
    </ul> : <p className={`${EDIT_TEXT_CLASSES} pb-1.5`}>{t("None selected yet.")}</p>}
    {pattern.type === "linear" ? <>
      <SizeRow label={t("Spacing")} value={pattern.spacing} unit={units} disabled={disabled} onCommit={set("linearSpacing")} />
      <SizeRow label={t("Instances")} value={String(pattern.count)} unit="" disabled={disabled} onCommit={set("linearCount")} />
      <SizeRow label={t("Angle")} value={pattern.angle} unit={t("deg")} disabled={disabled} onCommit={set("linearAngle")} />
    </> : <>
      <SizeRow label={t("Instances")} value={String(pattern.count)} unit="" disabled={disabled} onCommit={set("circularCount")} />
      <SizeRow label={t("Total angle")} value={pattern.angle} unit={t("deg")} disabled={disabled} onCommit={set("circularAngle")} />
      <FileSheetControlRow label={t("About")} value={entityLabel(t, pattern.center || "Origin")} />
    </>}
    <div className="flex px-2 pb-2 pt-1">
      <Button size="sm" disabled={disabled || !pattern.items.length} onClick={() => void make()}>{t("Make the pattern")}</Button>
    </div>
  </>;
}

/** The Sketch command waiting for its plane, as SolidWorks asks for one: the origin's three, or a flat face. */
function PlanePicker({ edit, onPlane }) {
  const t = useCadText();
  return <div role="dialog" aria-label={t("Sketch")} className="flex shrink-0 flex-col" data-cad-sketch-picker=""
    onKeyDown={event => { if (event.key === "Escape") { event.stopPropagation(); edit.stopPicking(); } }}>
    <Header title={t("Sketch")} />
    <p className={`${EDIT_TEXT_CLASSES} py-2`}>{t("Select a plane to sketch on: one of these, a plane in the design tree, or a flat face of the model.")}</p>
    {/* An offset plane, as SolidWorks' Plane at an Offset distance: the one picked, moved along its normal. */}
    <SizeRow label={t("Offset distance")} value={edit.planeOffset || "0"} unit={edit.state?.units || ""} disabled={edit.saving}
      onCommit={text => edit.setPlaneOffset(text === "0" ? "" : text)} />
    <div className="flex flex-col gap-1 px-2 pb-2">
      {ORIGIN_PLANES.map(plane => <button key={plane} type="button" className={cn(CHIP_CLASS, "text-left")} disabled={edit.saving}
        onClick={() => onPlane(plane)}>{t(nxPlane(plane))}</button>)}
    </div>
    <ConfirmButtons onCancel={edit.stopPicking} className="border-t border-border px-2 py-2" />
  </div>;
}

/**
 * Convert Entities' own settings, as SolidWorks' PropertyManager asks for them: the edges and faces
 * selected on the model (Entities to Convert), and Convert, which brings them into the sketch.
 */
function ConvertEntities({ edit, references }) {
  const t = useCadText();
  const items = selectionItems(references);
  const settings = edit.sketchSettings || {};
  const units = edit.state?.units || "";
  // Offset from the model, as SolidWorks' Offset Entities takes a model's edges: they come in as
  // construction geometry to hold the offset curves at the distance.
  const offset = String(settings.convertOffset ?? "").trim();
  const construction = Boolean(settings.convertConstruction) || Boolean(offset);
  const convert = async () => {
    const before = edit.sketch?.state;
    const reply = await edit.sketchOp({ kind: "convert", items, ...(construction ? { construction: true } : {}) });
    if (!reply?.ok) return;
    if (offset) {
      const made = newCurves(before, reply.sketch?.state);
      if (made.length) await edit.sketchOp({ kind: "offset", items: made, distance: offset, reverse: Boolean(settings.convertReverse), construction: false });
    }
    edit.setSketchTool(null);
  };
  return <>
    <p className={`${EDIT_TEXT_CLASSES} pb-1`}>{t("Entities to Convert")}</p>
    <SelectionList items={items} prompt="Select edges or a face on the model." />
    <FileSheetCheckboxRow label={t("For construction")} checked={construction} disabled={Boolean(offset)}
      onCheckedChange={value => edit.setSketchSettings({ convertConstruction: Boolean(value) })} />
    <SizeRow label={t("Offset")} value={offset || "0"} unit={units} disabled={edit.saving}
      onCommit={text => edit.setSketchSettings({ convertOffset: text === "0" ? "" : text })} />
    {offset ? <FileSheetCheckboxRow label={t("Reverse direction")} checked={Boolean(settings.convertReverse)}
      onCheckedChange={value => edit.setSketchSettings({ convertReverse: Boolean(value) })} /> : null}
    <div className="flex justify-end px-2 pb-2 pt-1">
      <Button type="button" size="sm" disabled={!items.length || edit.saving} onClick={() => void convert()}>{t("Convert")}</Button>
    </div>
  </>;
}

/** Intersection Curve, as SolidWorks' brings in where the part crosses the sketch's plane, held there as the part changes. */
function IntersectionCurve({ edit }) {
  const t = useCadText();
  const settings = edit.sketchSettings || {};
  const bring = async () => {
    const reply = await edit.sketchOp({ kind: "intersection", ...(settings.convertConstruction ? { construction: true } : {}) });
    if (reply?.ok) edit.setSketchTool(null);
  };
  return <>
    <FileSheetCheckboxRow label={t("For construction")} checked={Boolean(settings.convertConstruction)}
      onCheckedChange={value => edit.setSketchSettings({ convertConstruction: Boolean(value) })} />
    <div className="flex justify-end px-2 pb-2 pt-1">
      <Button type="button" size="sm" disabled={edit.saving} onClick={() => void bring()}>{t("Bring it in")}</Button>
    </div>
  </>;
}

/**
 * Sketch mode's PropertyManager, docked at the viewer's left above the design tree, as SolidWorks
 * shows one while a sketch is edited: the sketch and how defined it is; the tool in hand, what it
 * asks for next and whether it draws construction geometry; and for what is selected, the
 * relations it can take (Add Relations), the ones it has (Existing Relations, each deleted with its
 * X), a dimension's value, and For construction. The sketch tools' own settings sit with them:
 * Sketch Fillet's radius, Offset Entities' distance with Reverse direction and Select chain, the
 * entities Mirror Entities has, and the model's edges and faces Convert Entities takes. In its
 * dialog's foot Finish Sketch builds the part again and Discard Changes
 * leaves it as it was.
 *
 * @param {{ edit: ReturnType<typeof import("./useEditMode.js").useEditMode>, onPlane(plane: string): void, references?: object[] }} props
 *   `references`: the faces and edges selected on the model, for Convert Entities.
 */
const PROFILE_PIECES = [{ value: "line", label: "Line" }, { value: "arc", label: "Tangent arc" }];

export default function SketchPanel({ edit, onPlane, references = [] }) {
  const t = useCadText();
  if (!edit.sketch) return edit.picking ? <PlanePicker edit={edit} onPlane={onPlane} /> : null;
  const { sketch } = edit;
  const state = sketch.state;
  const units = edit.state?.units || "";
  const disabled = edit.saving;
  const tool = sketchTool(edit.sketchTool);
  const settings = edit.sketchSettings || {};
  const selection = edit.sketchSelection;
  const curves = new Map((state?.curves || []).map(curve => [curve.id, curve]));
  // A dimension selected, or a fillet's arc, whose radius is its dimension.
  const filletArc = selection.length === 1 ? curves.get(selection[0])?.dimension : null;
  const dimension = selection.length === 1
    ? (state?.dimensions || []).find(each => each.id === selection[0] || (filletArc && each.id === filletArc)) : null;
  const selectedCurves = selection.filter(id => curves.has(id));
  const allConstruction = selectedCurves.length > 0 && selectedCurves.every(id => curves.get(id).construction);
  const relations = state && selection.length ? relationsFor(state, selection) : [];
  const existing = state && selection.length && !dimension ? relationsOn(state, selection) : [];
  const status = state?.status || "";
  const statusText = !state ? t("Not solved") : status === "Under defined"
    ? t(state.dof === 1 ? "Under defined, {count} way it can still move" : "Under defined, {count} ways it can still move", { count: state.dof })
    : t(status);
  const title = t.zh && sketch.created ? featureTitle(sketch.name) : sketch.name;
  const finish = { onOk: () => void edit.exitSketch(), onCancel: () => void edit.cancelSketch(), okLabel: "Exit Sketch",
    cancelLabel: "Discard Changes", busy: disabled };
  return <div role="dialog" aria-label={title} className="flex shrink-0 flex-col" data-cad-sketch-panel=""
    onKeyDown={event => { if (event.key === "Escape" && edit.sketchTool) { event.stopPropagation(); edit.setSketchTool(null); } }}>
    <Header title={t("Editing {name}", { name: title })} detail={sketch.plane && sketch.plane !== "Plane" ? t(nxPlane(sketch.plane)) : ""} />
    <p className={cn(EDIT_TEXT_CLASSES, "py-1.5", STATUS_CLASSES[status])} aria-live="polite">{edit.saving ? t("Solving") : statusText}</p>
    {sketch.error && !state ? <p className={`${EDIT_TEXT_CLASSES} pb-2 text-destructive`}>{sketch.error}</p> : null}
    {tool ? <FileSheetSettingsSection title={t(tool.label)} sectionId="sketch-tool">
      <p className={`${EDIT_TEXT_CLASSES} pb-1`} aria-live="polite">{t(tool.prompts[Math.min(edit.sketchStep, tool.prompts.length - 1)])}</p>
      {tool.id === "fillet" ? <SizeRow label={t("Fillet radius")} value={toolSize(settings.filletRadius, units, "fillet")} unit={units}
        disabled={disabled} onCommit={text => edit.setSketchSettings({ filletRadius: text })} /> : null}
      {tool.id === "chamfer" ? <SizeRow label={t("Distance")} value={toolSize(settings.chamferDistance, units, "chamfer")} unit={units}
        disabled={disabled} onCommit={text => edit.setSketchSettings({ chamferDistance: text })} /> : null}
      {tool.id === "offset" ? <>
        <SizeRow label={t("Offset distance")} value={toolSize(settings.offsetDistance, units, "offset")} unit={units} disabled={disabled}
          onCommit={text => edit.setSketchSettings({ offsetDistance: text })} />
        <FileSheetCheckboxRow label={t("Reverse direction")} checked={settings.offsetReverse} onCheckedChange={value => edit.setSketchSettings({ offsetReverse: Boolean(value) })} />
        <FileSheetCheckboxRow label={t("Select chain")} checked={settings.offsetChain} onCheckedChange={value => edit.setSketchSettings({ offsetChain: Boolean(value) })} />
        {/* Construction geometry, as SolidWorks' Offset Entities sets it: the picked base dashed, or the offset. */}
        <p className={`${EDIT_TEXT_CLASSES} pt-1`}>{t("Construction geometry")}</p>
        <FileSheetCheckboxRow label={t("Base geometry")} checked={Boolean(settings.offsetBase)} onCheckedChange={value => edit.setSketchSettings({ offsetBase: Boolean(value) })} />
        <FileSheetCheckboxRow label={t("Offset geometry")} checked={Boolean(settings.offsetConstruction)} onCheckedChange={value => edit.setSketchSettings({ offsetConstruction: Boolean(value) })} />
      </> : null}
      {/* Profile's Object Type, as NX's has it: the next piece a line, or an arc tangent to the last (A flips it). */}
      {tool.id === "profile" ? <FileSheetSelectRow label={t("Next piece")} value={settings.arcNext ? "arc" : "line"}
        options={PROFILE_PIECES.map(piece => ({ ...piece, label: t(piece.label) }))} onValueChange={value => edit.setSketchSettings({ arcNext: value === "arc" })} /> : null}
      {/* Polygon's Parameters: how many sides it is drawn with. */}
      {tool.id === "polygon" ? <SizeRow label={t("Sides")} value={String(polygonSides(settings.polygonSides))} unit="" disabled={disabled}
        onCommit={text => edit.setSketchSettings({ polygonSides: text })} /> : null}
      {PATTERN_TOOLS.includes(tool.id) ? <PatternSettings edit={edit} tool={tool.id} units={units} disabled={disabled} /> : null}
      {tool.id === "convert" ? <ConvertEntities edit={edit} references={references} /> : null}
      {tool.id === "intersection" ? <IntersectionCurve edit={edit} /> : null}
      {tool.id === "mirror" && selection.length ? <>
        <p className={`${EDIT_TEXT_CLASSES} pb-1`}>{t("Entities to mirror")}</p>
        <ul aria-label={t("Entities to mirror")} className="mx-2 mb-1.5 flex flex-col rounded-md border border-border px-2 py-1 text-tiny leading-5 text-foreground">
          {selection.map(id => <li key={id} className="truncate">{entityLabel(t, id)}</li>)}
        </ul>
      </> : null}
      {tool.id !== "dimension" && tool.id !== "centerline" && !MODIFY_TOOLS.includes(tool.id) && !MODEL_TOOLS.includes(tool.id) ? <FileSheetCheckboxRow label={t("For construction")} checked={edit.construction}
        onCheckedChange={value => edit.setConstruction(Boolean(value))} /> : null}
    </FileSheetSettingsSection> : null}
    {!tool && !selection.length && state ? <p className={`${EDIT_TEXT_CLASSES} pb-2`}>
      {t("Pick a tool in the ribbon to draw, or select the sketch's lines and points to relate or dimension them; Smart Dimension sizes them. Drag what is blue to move it. Click a relation's glyph to pick it; Delete takes it off. To look around the part, drag with the middle button or Alt; Normal To faces the sketch again.")}
    </p> : null}
    {/* SolidWorks' View, Sketch Relations: each relation's glyph beside what it holds, a click on one picks it. */}
    {!tool && state ? <FileSheetCheckboxRow label={t("Show relations")} checked={settings.relations !== false}
      onCheckedChange={value => edit.setSketchSettings({ relations: Boolean(value) })} /> : null}
    {dimension ? <FileSheetSettingsSection title={filletArc ? entityLabel(t, selection[0]) : dimension.id} sectionId="sketch-dimension">
      <FileSheetControlRow label={dimension.named ? dimension.formula : filletArc || dimension.kind === "fillet" ? t("Radius") : t("Value")} trailing={<span className="flex shrink-0 items-center gap-1">
        <FileSheetValueInput value={formatValue(dimension.value, units, "plain")} ariaLabel={t("{label} value", { label: dimension.id })} disabled={disabled || dimension.driven}
          onValueCommit={draft => { const text = String(draft).trim(); if (text) void edit.sketchOp({ kind: "value", dimension: dimension.id, text }); }} />
        <span className="w-6 text-tiny text-muted-foreground">{dimension.kind === "angle" ? t("deg") : units}</span>
      </span>} />
      {/* SolidWorks' Driven option: a dimension that measures, holding nothing, shown in parentheses. */}
      {filletArc || dimension.kind === "fillet" || dimension.kind === "chamfer" ? null
        : <FileSheetCheckboxRow label={t("Driven")} checked={Boolean(dimension.driven)} disabled={disabled}
          onCheckedChange={value => void edit.sketchOp({ kind: "driven", dimension: dimension.id, on: Boolean(value) })} />}
      <p className={`${EDIT_TEXT_CLASSES} pb-1`}>{dimension.driven
        ? t("Driven: it measures what the sketch sets. Untick Driven to size with it.")
        : t("Type a number, or a size of the part by its name.")}</p>
    </FileSheetSettingsSection> : null}
    {selection.length && !dimension && tool?.id !== "mirror" ? <FileSheetSettingsSection title={t("Selected Entities")} sectionId="sketch-selection">
      <ul aria-label={t("Selected")} className="mx-2 mb-1 flex flex-col rounded-md border border-border px-2 py-1 text-tiny leading-5 text-foreground">
        {selection.map(id => <li key={id} className="truncate">{entityLabel(t, id)}</li>)}
      </ul>
      {relations.length ? <>
        <p className={`${EDIT_TEXT_CLASSES} pb-1`}>{t("Add Relations")}</p>
        <div className="flex flex-wrap gap-1 px-2 pb-1.5">
          {relations.map(({ relation, label }) => <button key={relation} type="button" className={CHIP_CLASS} disabled={disabled}
            onClick={() => void edit.sketchOp({ kind: "relate", relation, refs: selection })}>{t(label)}</button>)}
        </div>
      </> : null}
      {existing.length ? <>
        <p className={`${EDIT_TEXT_CLASSES} pb-1`}>{t("Existing Relations")}</p>
        <ul className="mx-2 mb-1.5 flex flex-col">
          {existing.map(item => <li key={item.id} className="flex min-h-6 items-center gap-1 text-tiny text-foreground">
            <span className={cn("min-w-0 flex-1 truncate", item.redundant && "text-destructive")}>
              {item.value !== undefined ? t("{id}, {value}", { id: entityLabel(t, item.id), value: formatValue(item.value, units, item.kind) }) : entityLabel(t, item.id)}
            </span>
            <button type="button" aria-label={t("Delete {name}", { name: entityLabel(t, item.id) })} className={TOOL_PANEL_BUTTON_CLASS} disabled={disabled}
              onClick={() => void edit.sketchOp({ kind: "delete", items: [item.id] })}>
              <X className="size-3" strokeWidth={TREE_GLYPH_STROKE} aria-hidden="true" />
            </button>
          </li>)}
        </ul>
      </> : null}
      {selectedCurves.length ? <FileSheetCheckboxRow label={t("For construction")} checked={allConstruction} disabled={disabled}
        onCheckedChange={value => void edit.sketchOp({ kind: "construction", items: selectedCurves, on: Boolean(value) })} /> : null}
    </FileSheetSettingsSection> : null}
    <ConfirmButtons {...finish} className="border-t border-border px-2 py-2" />
  </div>;
}
