import { useCadText } from "./i18n/useCadText.js";
import { useState } from "react";
import {
  FileSheetControlRow,
  FileSheetSettingsSection
} from "../../kit/inspector/FileSheet.js";
import { FileSheetSelectRow } from "../../kit/inspector/FileSheetRows.js";
import { MassPropertiesIcon } from "./cadIcons.jsx";
import { ConfirmButtons } from "./ConfirmButtons.jsx";
import { inertiaRows, massRows } from "./editMode.js";
import ErrorWords from "./ErrorWords.jsx";
import { materialLabel } from "./i18n/materials.js";
import { WORKSPACE_PRESS_CLASS } from "../../../lib/workspaceSurface.js";
import { EDIT_TEXT_CLASSES } from "./editText.js";

const NONE = "none";

/**
 * Mass Properties, as SolidWorks' Evaluate tab shows them in a dialog of their own: the material
 * the part is weighed in (the project's own as it opens, or any of the table's picked), and what
 * the server worked out of the part as it is (`edit.mass`): its mass in that material, volume,
 * surface area, center of mass (marked on the model), overall size and, with a material, its
 * moments of inertia, in the part's units. Close,
 * or Escape, puts it away.
 *
 * @param {{ edit: ReturnType<typeof import("./useEditMode.js").useEditMode> }} props
 */
export default function MassProperties({ edit }) {
  const t = useCadText();
  const units = edit.state?.units || "mm";
  const mass = edit.mass;
  const [picked, setPicked] = useState(null);
  // The part's own material, as its script keeps it ("" for none: then the project's is weighed in).
  const own = edit.state?.material || "";
  const key = picked ?? mass?.material ?? NONE;
  const material = (mass?.materials || []).find(each => each.key === key) || null;
  const rows = mass?.volume ? massRows(mass, units, material?.density || null) : [];
  const inertia = mass?.volume ? inertiaRows(mass, units, material?.density || null) : [];
  return <div role="dialog" aria-label={t("Mass Properties")} data-cad-mass-properties="" className="flex shrink-0 flex-col"
    onKeyDown={event => { if (event.key === "Escape") { event.stopPropagation(); edit.stopInspecting(); } }}>
    <div className="flex items-center gap-1.5 border-b border-border px-2 py-1.5">
      <MassPropertiesIcon className="size-5 shrink-0" />
      <h2 className="min-w-0 flex-1 truncate text-xs font-normal leading-4 text-foreground">{t("Mass Properties")}</h2>
    </div>
    <FileSheetSettingsSection title={t("Material")} sectionId="mass-material">
      <FileSheetSelectRow label={t("Material")} value={key} onValueChange={setPicked}
        options={[{ value: NONE, label: t("None") }, ...(mass?.materials || []).map(each => ({ value: each.key, label: materialLabel(t, each.name) }))]} />
      {material ? <FileSheetControlRow label={t("Density")} value={`${material.density} g/cm³`} />
        : <p className={`${EDIT_TEXT_CLASSES} pb-1`}>{t("Pick a material to weigh the part.")}</p>}
      {/* Edit Material, as SolidWorks applies one: kept in the part (its script's MATERIAL), weighed in from then on. */}
      {typeof edit.setMaterial === "function" && key !== (own || NONE) ? <div className="flex justify-end px-2 pb-1.5">
        <button type="button" data-cad-apply-material="" disabled={edit.saving}
          className={`rounded-md border border-border px-2 py-0.5 text-tiny text-foreground hover:bg-accent/50 disabled:opacity-50 ${WORKSPACE_PRESS_CLASS}`}
          onClick={() => void edit.setMaterial(key === NONE ? "" : key)}>{key === NONE ? t("Remove from Part") : t("Apply to Part")}</button>
      </div> : null}
    </FileSheetSettingsSection>
    <FileSheetSettingsSection title={t("Properties")} sectionId="mass-properties">
      {mass?.status === "failed" ? <ErrorWords error={mass.error} className="px-2 pb-1 leading-4" aria-live="polite" />
        : rows.length ? rows.map(row => <FileSheetControlRow key={row.label} label={t(row.label)} value={row.value} />)
          : <p className={`${EDIT_TEXT_CLASSES} pb-1`} aria-live="polite">{t("Working out the mass properties")}</p>}
    </FileSheetSettingsSection>
    {/* Moments of inertia, about the center of mass: they need the material's density. */}
    {inertia.length ? <FileSheetSettingsSection title={t("Moments of Inertia")} sectionId="mass-inertia">
      {inertia.map(row => <FileSheetControlRow key={row.label} label={row.label} value={t.zh ? row.value.replace(" about ", " 绕轴 ") : row.value} />)}
    </FileSheetSettingsSection> : null}
    <ConfirmButtons className="border-t border-border px-2 py-2" onCancel={edit.stopInspecting} cancelLabel={t("Close")} />
  </div>;
}
