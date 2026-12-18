import { useI18n } from "../../../../i18n/react.js";
import { cadText } from "./terms.js";

/** The active viewer owns the language, even with several editors in the same page. */
export function useCadText() {
  return cadText(useI18n().locale);
}
