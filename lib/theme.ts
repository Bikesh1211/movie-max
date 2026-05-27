import { createTheme } from "@mantine/core";

export const theme = createTheme({
  fontFamily: "Inter, system-ui, sans-serif",
  fontFamilyMonospace: "Geist Mono, monospace",
  headings: {
    fontFamily: '"Instrument Serif", Georgia, serif',
    fontWeight: "600",
  },
  primaryColor: "cineSphereViolet",
  primaryShade: 5,
  colors: {
    cineSphereViolet: [
      "#f3e8ff",
      "#e5d0ff",
      "#d4b0ff",
      "#c08aff",
      "#a966ff",
      "#7c3aed",
      "#6d28d9",
      "#5b21b6",
      "#4c1d95",
      "#3b0f7a",
    ],
    cineSphereDark: [
      "#0a0a0f",
      "#12121a",
      "#1a1a26",
      "#222233",
      "#2a2a3a",
      "#3a3a4a",
      "#505065",
      "#707085",
      "#a0a0b5",
      "#d0d0e0",
    ],
  },
  defaultRadius: "md",
  radius: {
    xs: "4px",
    sm: "6px",
    md: "8px",
    lg: "12px",
    xl: "16px",
  },
  shadows: {
    xs: "0 1px 2px rgba(0,0,0,0.3)",
    sm: "0 2px 4px rgba(0,0,0,0.35)",
    md: "0 4px 12px rgba(0,0,0,0.4)",
    lg: "0 8px 30px rgba(0,0,0,0.5)",
    xl: "0 20px 60px rgba(0,0,0,0.6)",
  },
  components: {
    Button: {
      defaultProps: {
        radius: "md",
      },
      styles: {
        root: {
          fontWeight: 600,
          letterSpacing: "0.02em",
        },
      },
    },
    Card: {
      defaultProps: {
        radius: "lg",
      },
    },
    Modal: {
      defaultProps: {
        radius: "lg",
      },
    },
    Paper: {
      defaultProps: {
        bg: "var(--mantine-color-cineSphereDark-1)",
      },
    },
  },
  other: {
    gradientPrimary:
      "linear-gradient(135deg, #7c3aed, #ec4899, #f97316)",
    gradientSubtle:
      "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(236,72,153,0.10))",
  },
});
