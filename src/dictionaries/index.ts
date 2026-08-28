import { en, type Dictionary } from "./en";
import { km } from "./km";

export type Locale = "en" | "km";

export const dictionaries: Record<Locale, Dictionary> = {
  en,
  km,
};

export type { Dictionary };
export { en, km };
