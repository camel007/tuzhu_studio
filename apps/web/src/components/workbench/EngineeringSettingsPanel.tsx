import { useStudioText } from "./i18n/useStudioText";
import {
  DEFAULT_CLIENT_SETTINGS,
  DRAFTING_STANDARDS,
  type DraftingStandard,
  usualGeneralTolerance,
  VIEWER_MICE,
  type ViewerMouse,
} from "@t3tools/contracts";

import { updateClientSettings, useClientSettings } from "../../hooks/useSettings";
import {
  SettingResetButton,
  SettingsPageContainer,
  SettingsRow,
  SettingsSection,
} from "../settings/settingsLayout";
import {
  useScopedSettings,
  useScopedSettingsMixed,
  useUpdateScopedSettings,
} from "../settings/useScopedSettings";
import { DraftInput } from "../ui/draft-input";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "../ui/select";
import { Switch } from "../ui/switch";
import { Toggle, ToggleGroup } from "../ui/toggle-group";
import { STANDARD_LABELS } from "./briefFolder";

const MOUSE_LABELS: Record<ViewerMouse, string> = {
  studio: "Studio",
  solidworks: "SolidWorks",
  nx: "NX",
  fusion: "Fusion",
  onshape: "Onshape",
};

// Each CAD's buttons as its own help states them (text-to-cad's `viewerControlsHost` applies them).
// NX's drag zoom is left out until it is checked in NX itself.
const MOUSE_HOW: Record<ViewerMouse, string> = {
  studio: "Orbit with a left drag, pan with a right drag, zoom with the wheel.",
  solidworks:
    "Orbit with a middle drag, pan with Ctrl and a middle drag, zoom with the wheel or Shift and a middle drag.",
  nx: "Orbit with a middle drag, pan with Shift and a middle drag, zoom with the wheel.",
  fusion:
    "Orbit with Shift and a middle drag, pan with a middle drag, zoom with the wheel or Ctrl, Shift and a middle drag.",
  onshape:
    "Orbit with a right drag, pan with a middle drag or Ctrl and a right drag, zoom with the wheel.",
};

const STANDARD_HOW: Record<DraftingStandard, string> = {
  ISO: "ISO GPS, first-angle projection.",
  ASME: "ASME Y14.5, third-angle projection.",
};

/**
 * Settings, Engineering: what an engineer sets once, as their CAD has it. How the mouse moves a CAD
 * view is this device's own (`viewerMouse`, `viewerReverseWheel`, `viewerZoomToPointer`), sent to each
 * view by `PluginViewFrame` as `studio/viewerControls`.
 */
export function EngineeringSettingsPanel() {
  const t = useStudioText();
  const mouse = useClientSettings((settings) => settings.viewerMouse);
  const reverseWheel = useClientSettings((settings) => settings.viewerReverseWheel);
  const zoomToPointer = useClientSettings((settings) => settings.viewerZoomToPointer);
  return (
    <SettingsPageContainer>
      <SettingsSection id="engineering-mouse" title={t("Mouse and view")}>
        <SettingsRow
          id="viewer-mouse"
          devicePreference
          title={t("Navigate like")}
          description={
            mouse === "studio"
              ? t(MOUSE_HOW.studio)
              : t("{controls} The left button selects. Needs a mouse with a middle button.", {
                  controls: t(MOUSE_HOW[mouse]),
                })
          }
          resetAction={
            mouse !== DEFAULT_CLIENT_SETTINGS.viewerMouse ? (
              <SettingResetButton
                ariaLabel={t("Reset Navigate like to Studio")}
                onClick={() =>
                  void updateClientSettings({ viewerMouse: DEFAULT_CLIENT_SETTINGS.viewerMouse })
                }
              />
            ) : null
          }
          control={
            <Select
              value={mouse}
              onValueChange={(value) => {
                const next = VIEWER_MICE.find((entry) => entry === value);
                if (next !== undefined) void updateClientSettings({ viewerMouse: next });
              }}
            >
              <SelectTrigger size="sm" className="w-full sm:w-44" aria-label={t("Navigate like")}>
                <SelectValue>{MOUSE_LABELS[mouse]}</SelectValue>
              </SelectTrigger>
              <SelectPopup align="end" alignItemWithTrigger={false} sideOffset={6}>
                {VIEWER_MICE.map((value) => (
                  <SelectItem key={value} hideIndicator value={value}>
                    {MOUSE_LABELS[value]}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          }
        />
        <SettingsRow
          id="viewer-reverse-wheel"
          devicePreference
          title={t("Reverse wheel zoom")}
          description={t(
            "Roll the wheel toward you to zoom in. A pinch on a trackpad is unchanged.",
          )}
          control={
            <Switch
              checked={reverseWheel}
              onCheckedChange={(checked) =>
                void updateClientSettings({ viewerReverseWheel: Boolean(checked) })
              }
              aria-label={t("Reverse wheel zoom")}
            />
          }
        />
        <SettingsRow
          id="viewer-zoom-to-pointer"
          devicePreference
          title={t("Zoom toward the pointer")}
          description={t(
            "Zoom into what is under the pointer. Off, the wheel zooms into the middle of the view.",
          )}
          control={
            <Switch
              checked={zoomToPointer}
              onCheckedChange={(checked) =>
                void updateClientSettings({ viewerZoomToPointer: Boolean(checked) })
              }
              aria-label={t("Zoom toward the pointer")}
            />
          }
        />
      </SettingsSection>
      <NewProjectSettings />
      <TitleBlockSettings />
    </SettingsPageContainer>
  );
}

/**
 * What a new project's brief starts with. Each project keeps its own after that, changed from its
 * setup, so changing these never changes a project already made.
 */
function NewProjectSettings() {
  const t = useStudioText();
  const settings = useScopedSettings();
  const updateSettings = useUpdateScopedSettings();
  const mixedTolerance = useScopedSettingsMixed(["newProjectGeneralTolerance"]);
  const units = settings.newProjectUnits;
  const standard = settings.newProjectStandard;
  return (
    <SettingsSection id="engineering-new-projects" title={t("New projects")}>
      <SettingsRow
        id="new-project-units"
        serverScoped
        settingKeys={["newProjectUnits"]}
        title={t("Units")}
        description={t(
          "What a new project is designed and drawn in. Each project can change its own.",
        )}
        control={
          <ToggleGroup
            aria-label={t("Units")}
            value={[units]}
            onValueChange={(next) => {
              const value = next[0];
              if ((value === "mm" || value === "in") && value !== units)
                updateSettings({ newProjectUnits: value });
            }}
          >
            <Toggle value="mm">mm</Toggle>
            <Toggle value="in">in</Toggle>
          </ToggleGroup>
        }
      />
      <SettingsRow
        id="new-project-standard"
        serverScoped
        settingKeys={["newProjectStandard"]}
        title={t("Drafting standard")}
        description={t("{standard} Whose rules a new project's drawings are read by.", {
          standard: t(STANDARD_HOW[standard]),
        })}
        control={
          <Select
            value={standard}
            onValueChange={(value) => {
              const next = DRAFTING_STANDARDS.find((entry) => entry === value);
              if (next !== undefined) updateSettings({ newProjectStandard: next });
            }}
          >
            <SelectTrigger size="sm" className="w-full sm:w-44" aria-label={t("Drafting standard")}>
              <SelectValue>{STANDARD_LABELS[standard]}</SelectValue>
            </SelectTrigger>
            <SelectPopup align="end" alignItemWithTrigger={false} sideOffset={6}>
              {DRAFTING_STANDARDS.map((value) => (
                <SelectItem key={value} hideIndicator value={value}>
                  {STANDARD_LABELS[value]}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>
        }
      />
      <SettingsRow
        id="new-project-general-tolerance"
        serverScoped
        settingKeys={["newProjectGeneralTolerance"]}
        title={t("General tolerance")}
        description={t(
          "What every size without its own tolerance is held to. Leave empty for the standard's usual.",
        )}
        control={
          <DraftInput
            size="sm"
            className="w-full sm:w-44"
            value={mixedTolerance ? "" : settings.newProjectGeneralTolerance}
            onCommit={(next) => updateSettings({ newProjectGeneralTolerance: next })}
            placeholder={mixedTolerance ? t("Mixed") : usualGeneralTolerance(standard, units)}
            spellCheck={false}
            aria-label={t("General tolerance")}
          />
        }
      />
    </SettingsSection>
  );
}

/** The person's name on every drawing, in every project: read by the agent each turn. */
function TitleBlockSettings() {
  const t = useStudioText();
  const settings = useScopedSettings();
  const updateSettings = useUpdateScopedSettings();
  const mixedCompany = useScopedSettingsMixed(["titleBlockCompany"]);
  const mixedDrawnBy = useScopedSettingsMixed(["titleBlockDrawnBy"]);
  return (
    <SettingsSection id="engineering-title-block" title={t("Title block")}>
      <SettingsRow
        id="title-block-company"
        serverScoped
        settingKeys={["titleBlockCompany"]}
        title={t("Company")}
        description={t("Printed in every drawing's title block.")}
        control={
          <DraftInput
            size="sm"
            className="w-full sm:w-56"
            value={mixedCompany ? "" : settings.titleBlockCompany}
            onCommit={(next) => updateSettings({ titleBlockCompany: next })}
            placeholder={mixedCompany ? t("Mixed") : t("None")}
            aria-label={t("Company")}
          />
        }
      />
      <SettingsRow
        id="title-block-drawn-by"
        serverScoped
        settingKeys={["titleBlockDrawnBy"]}
        title={t("Drawn by")}
        description={t("The name in every drawing's DRAWN cell.")}
        control={
          <DraftInput
            size="sm"
            className="w-full sm:w-56"
            value={mixedDrawnBy ? "" : settings.titleBlockDrawnBy}
            onCommit={(next) => updateSettings({ titleBlockDrawnBy: next })}
            placeholder={mixedDrawnBy ? t("Mixed") : t("None")}
            aria-label={t("Drawn by")}
          />
        }
      />
    </SettingsSection>
  );
}
