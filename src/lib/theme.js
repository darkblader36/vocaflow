import { CATEGORIES } from "../data/words";

export const COLOR_MAP = {
  emerald: { bg: "bg-emerald-50", text: "text-emerald-700", bar: "bg-emerald-500", solid: "bg-emerald-500" },
  blue: { bg: "bg-blue-50", text: "text-blue-700", bar: "bg-blue-500", solid: "bg-blue-500" },
  orange: { bg: "bg-orange-50", text: "text-orange-700", bar: "bg-orange-500", solid: "bg-orange-500" },
  teal: { bg: "bg-teal-50", text: "text-teal-700", bar: "bg-teal-500", solid: "bg-teal-500" },
  purple: { bg: "bg-purple-50", text: "text-purple-700", bar: "bg-purple-500", solid: "bg-purple-500" },
  violet: { bg: "bg-violet-50", text: "text-violet-700", bar: "bg-violet-500", solid: "bg-violet-500" },
  amber: { bg: "bg-amber-50", text: "text-amber-700", bar: "bg-amber-500", solid: "bg-amber-500" },
  rose: { bg: "bg-rose-50", text: "text-rose-700", bar: "bg-rose-500", solid: "bg-rose-500" },
  indigo: { bg: "bg-indigo-50", text: "text-indigo-700", bar: "bg-indigo-500", solid: "bg-indigo-500" },
  sky: { bg: "bg-sky-50", text: "text-sky-700", bar: "bg-sky-500", solid: "bg-sky-500" },
};

export const themeFor = (catKey) =>
  COLOR_MAP[CATEGORIES.find((c) => c.key === catKey)?.color] || COLOR_MAP.indigo;
