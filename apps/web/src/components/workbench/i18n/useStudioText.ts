import { useLocale } from "gt-react";

import { homeZh } from "./homeZh";
import { projectZh } from "./projectZh";
import { toolboxZh } from "./toolboxZh";
import { settingsZh } from "./settingsZh";
import { workspaceZh } from "./workspaceZh";

type Values = Readonly<Record<string, string | number>>;
export type StudioText = (source: string, values?: Values) => string;
const chinese = new Map<string, string>(
  Object.entries({
    ...homeZh,
    ...projectZh,
    ...toolboxZh,
    ...workspaceZh,
    ...settingsZh,
  }),
);

// These keys are Studio UI copy only. Interpolate names once, after looking up the template.
// There is deliberately no global replacement in chat messages, file names or model parameters.
export const english: StudioText = (source, values) =>
  values
    ? source.replace(/\{(\w+)\}/g, (match, key: string) =>
        Object.hasOwn(values, key) ? String(values[key]) : match,
      )
    : source;
const simplified: StudioText = (source, values) => english(chinese.get(source) ?? source, values);

export function useStudioText(): StudioText {
  return useLocale() === "zh" ? simplified : english;
}
