import { en, type TranslationDictionary } from "./en";
import { km } from "./km";

export const dictionaries: Record<"en" | "km", TranslationDictionary> = {
  en,
  km,
};

export type { TranslationDictionary };
export { en, km };
