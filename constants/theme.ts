import { Platform } from "react-native";

export const Colors = {
  background: "#ffffff",
  black50: "#fafafa",
  black100: "#f5f5f5",
  black200: "#e6e6e6",
  black300: "#d6d6d6",
  black400: "#a5a5a5",
  black500: "#767676",
  black600: "#575757",
  black700: "#434343",
  black800: "#292929",
  black900: "#1a1a1a",
  black950: "#000000",
  success: "#16a34a",
  danger: "#dc2626",
  border: "#e6e6e6",
  card: "#fafafa",
  textPrimary: "#1a1a1a",
  textSecondary: "#575757",
  successLight: "#E8F7EE",
  warning: "#D97706",
  warningLight: "#FFF4E5",
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
