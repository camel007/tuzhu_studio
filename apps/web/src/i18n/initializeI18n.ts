import { brandCopy } from "@t3tools/shared/studioBrandCopy";
import { initializeGTSPA } from "gt-react";

import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "./locales";

// English is the source text, so it never loads a chunk.
async function loadTranslations(locale: string): Promise<unknown> {
  if (locale === DEFAULT_LOCALE) return {};
  const module: { default: unknown } = await import(`./translations/${locale}.json`);
  if (locale !== "zh" || !import.meta.env.VITE_APP_LAYOUT) return module.default;
  // Keep the original GT hashes. Brand only translated UI strings, before inserting variables.
  const branded = (value: unknown): unknown => {
    if (typeof value === "string") return brandCopy(value);
    if (Array.isArray(value)) return value.map(branded);
    if (typeof value !== "object" || !value) return value;
    return Object.fromEntries(Object.entries(value).map(([key, text]) => [key, branded(text)]));
  };
  return branded(module.default);
}

/** Sets up GT's singletons. `onLocaleRequest` receives GT's own locale changes. */
export function initializeI18n(onLocaleRequest: (locale: string) => void): void {
  void initializeGTSPA({
    defaultLocale: DEFAULT_LOCALE,
    locales: [...SUPPORTED_LOCALES],
    locale: DEFAULT_LOCALE,
    loadTranslations,
    // GT's default drops a catalog from its cache after 60 s; call-time `m()` reads that cache.
    cacheExpiryTime: null,
    _reload: (state) => onLocaleRequest(state.locale),
  });
}
