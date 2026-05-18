// constants/colors.js

// 🎨 Splitwise-Inspired Theme (Recommended)
const squadioTheme = {
  primary: "#4491A1",            // Logo teal-blue
  primaryDark: "#357A87",        // Darker for pressed states
  primaryLight: "#6FB2C0",       // Hover / highlights

  background: "#F7FAFB",         // Soft cool off-white
  backgroundLight: "#FFFFFF",    // Card background
  backgroundDark: "#EEF3F5",     // Section contrast

  text: "#0F172A",               // Rich navy-black
  textSecondary: "#475569",      // Muted slate
  textLight: "#94A3B8",          // Placeholders / hints

  border: "#E2E8F0",             // Clean borders
  card: "#FFFFFF",
  cardBorder: "#E5EDF1",

  expense: "#FF6B6B",            // Friendly red
  income: "#4491A1",             // Matches primary

  success: "#22C55E",            // Modern green
  warning: "#F59E0B",            // Amber
  info: "#3B82F6",               // Blue info

  white: "#FFFFFF",
  shadow: "rgba(0, 0, 0, 0.08)",  // Soft shadow for cards
};


// 🟢 Modern Green Theme (Alternative)
const modernGreenTheme = {
  primary: "#10B981",
  primaryDark: "#059669",
  background: "#F0FDF4",
  text: "#1F2937",
  textSecondary: "#6B7280",
  border: "#D1FAE5",
  white: "#FFFFFF",
  textLight: "#9CA3AF",
  expense: "#EF4444",
  income: "#10B981",
  card: "#FFFFFF",
  cardBorder: "#ECFDF5",
  shadow: "#000000",
  success: "#10B981",
  warning: "#F59E0B",
  info: "#3B82F6",
  backgroundLight: "#FFFFFF",
  backgroundDark: "#F9FAFB",
};

// 🔵 Professional Blue Theme
const professionalBlueTheme = {
  primary: "#3B82F6",
  primaryDark: "#2563EB",
  background: "#F8FAFC",
  text: "#0F172A",
  textSecondary: "#64748B",
  border: "#E2E8F0",
  white: "#FFFFFF",
  textLight: "#94A3B8",
  expense: "#F43F5E",
  income: "#10B981",
  card: "#FFFFFF",
  cardBorder: "#F1F5F9",
  shadow: "#000000",
  success: "#10B981",
  warning: "#F59E0B",
  info: "#3B82F6",
  backgroundLight: "#FFFFFF",
  backgroundDark: "#F1F5F9",
};

// 🟣 Premium Purple Theme
const premiumPurpleTheme = {
  primary: "#8B5CF6",
  primaryDark: "#7C3AED",
  background: "#FAFAFC",
  text: "#18181B",
  textSecondary: "#71717A",
  border: "#E4E4E7",
  white: "#FFFFFF",
  textLight: "#A1A1AA",
  expense: "#EF4444",
  income: "#10B981",
  card: "#FFFFFF",
  cardBorder: "#F4F4F5",
  shadow: "#000000",
  success: "#10B981",
  warning: "#F59E0B",
  info: "#3B82F6",
  backgroundLight: "#FFFFFF",
  backgroundDark: "#FAFAFA",
};

// 🌊 Ocean Breeze Theme
const oceanBreezeTheme = {
  primary: "#06B6D4",
  primaryDark: "#0891B2",
  background: "#F0FDFA",
  text: "#134E4A",
  textSecondary: "#6B7280",
  border: "#CCFBF1",
  white: "#FFFFFF",
  textLight: "#99F6E4",
  expense: "#F43F5E",
  income: "#14B8A6",
  card: "#FFFFFF",
  cardBorder: "#F0FDFA",
  shadow: "#000000",
  success: "#14B8A6",
  warning: "#F59E0B",
  info: "#06B6D4",
  backgroundLight: "#FFFFFF",
  backgroundDark: "#F9FAFB",
};

// ☕ Refined Coffee Theme (Updated)
const refinedCoffeeTheme = {
  primary: "#92684A",
  primaryDark: "#7A5639",
  background: "#FFFBF7",
  text: "#2D2419",
  textSecondary: "#6B5F54",
  border: "#E8DED2",
  white: "#FFFFFF",
  textLight: "#9A8478",
  expense: "#DC2626",
  income: "#16A34A",
  card: "#FFFFFF",
  cardBorder: "#F5F1ED",
  shadow: "#000000",
  success: "#16A34A",
  warning: "#EA580C",
  info: "#2563EB",
  backgroundLight: "#FFFFFF",
  backgroundDark: "#FAF7F4",
};

// 🌙 Dark Mode (Bonus)
const darkTheme = {
  primary: "#5BC5A7",
  primaryDark: "#48A88E",
  background: "#0F172A",
  text: "#F1F5F9",
  textSecondary: "#94A3B8",
  border: "#1E293B",
  white: "#FFFFFF",
  textLight: "#64748B",
  expense: "#FF6B6B",
  income: "#5BC5A7",
  card: "#1E293B",
  cardBorder: "#334155",
  shadow: "#000000",
  success: "#10B981",
  warning: "#F59E0B",
  info: "#3B82F6",
  backgroundLight: "#1E293B",
  backgroundDark: "#0F172A",
};

export const THEMES = {
  squadio: squadioTheme,        // ⭐ Recommended
  modernGreen: modernGreenTheme,
  professionalBlue: professionalBlueTheme,
  premiumPurple: premiumPurpleTheme,
  oceanBreeze: oceanBreezeTheme,
  refinedCoffee: refinedCoffeeTheme,
  dark: darkTheme,
};

// 👇 Change this to switch theme
export const COLORS = THEMES.squadio;