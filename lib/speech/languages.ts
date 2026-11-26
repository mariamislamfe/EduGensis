export interface LanguageOption {
  code: string;
  label: string;
}

export const LECTURE_LANGUAGES: LanguageOption[] = [
  { code: "ar-EG", label: "العربية (مصر)" },
  { code: "ar-SA", label: "العربية (فصحى)" },
  { code: "en-US", label: "English" },
  { code: "en-GB", label: "English (UK)" },
  { code: "fr-FR", label: "Français" },
  { code: "de-DE", label: "Deutsch" },
];

export const DEFAULT_LANGUAGE = LECTURE_LANGUAGES[0].code;

/** Language used for announcements such as "Slide 3 of 10". */
export const INTERFACE_LANGUAGE = "ar-EG";
