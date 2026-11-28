export const BIT_TREE_THEMES = {
  classic: {
    id: "classic",
    name: "Royal Plum",
    badge: "Classic",
    bgClass: "bg-gradient-to-br from-purple-700 via-fuchsia-700 to-indigo-800",
    textClass: "text-white",
    subtextClass: "text-purple-100",
    cardClass: "bg-white/95 text-slate-900 hover:bg-purple-50 hover:scale-[1.01]",
    badgeClass: "bg-white/15 text-white border-white/25 hover:bg-white/25",
    ringClass: "ring-purple-300/60",
    swatchHex: "#7e22ce",
  },
  emerald: {
    id: "emerald",
    name: "Lime Forest",
    badge: "Fresh",
    bgClass: "bg-gradient-to-br from-[#254f1a] via-[#1c3d14] to-[#0f240b]",
    textClass: "text-[#f4fce3]",
    subtextClass: "text-[#d2e823]/90",
    cardClass: "bg-[#d2e823] text-[#1a3812] hover:bg-[#ddf04a] hover:scale-[1.01]",
    badgeClass: "bg-[#d2e823]/15 text-[#d2e823] border-[#d2e823]/30 hover:bg-[#d2e823]/25",
    ringClass: "ring-[#d2e823]/70",
    swatchHex: "#254f1a",
  },
  midnight: {
    id: "midnight",
    name: "Midnight Slate",
    badge: "Minimal",
    bgClass: "bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950",
    textClass: "text-slate-50",
    subtextClass: "text-slate-300",
    cardClass: "bg-slate-800/90 text-white border border-slate-700 hover:bg-slate-700 hover:scale-[1.01]",
    badgeClass: "bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700",
    ringClass: "ring-sky-400/60",
    swatchHex: "#0f172a",
  },
  sunset: {
    id: "sunset",
    name: "Sunset Coral",
    badge: "Vibrant",
    bgClass: "bg-gradient-to-br from-rose-600 via-orange-500 to-amber-500",
    textClass: "text-white",
    subtextClass: "text-amber-50",
    cardClass: "bg-white/95 text-rose-950 hover:bg-amber-50 hover:scale-[1.01]",
    badgeClass: "bg-white/20 text-white border-white/30 hover:bg-white/30",
    ringClass: "ring-amber-200/80",
    swatchHex: "#e11d48",
  },
}

export const THEME_LIST = Object.values(BIT_TREE_THEMES)

export function getTheme(themeId) {
  return BIT_TREE_THEMES[themeId] || BIT_TREE_THEMES.classic
}

