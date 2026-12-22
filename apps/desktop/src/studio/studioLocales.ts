import { appName } from "@t3tools/shared/appName";

/** Keep the branded desktop menus aligned with the workbench languages. */
export function brandLocales(locales: ReadonlyArray<string>): ReadonlyArray<string> {
  return appName() === "T3 Code"
    ? locales
    : locales.filter((locale) => locale === "en" || locale === "zh");
}
