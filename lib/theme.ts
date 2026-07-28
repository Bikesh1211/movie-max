import { createTheme, type MantineColorsTuple } from "@mantine/core";

/**
 * CineLinq theme.
 *
 * Three colour roles, no more:
 *   cineSphereViolet — every interactive/active/focus state (now red;
 *                      the key name is kept so existing call sites resolve)
 *   cineAmber        — ratings only
 *   cineSphereDark   — the surface ramp
 *
 * Layout rhythm (gutters, poster widths, motion) lives in `other` so
 * components read one source of truth instead of inlining magic numbers.
 */

const red: MantineColorsTuple = [
  "#ffe9eb",
  "#ffccd1",
  "#fa9aa3",
  "#f56773",
  "#f03e4d",
  "#d91f2d",
  "#c11826",
  "#a3111e",
  "#850c17",
  "#66060f",
];

const amber: MantineColorsTuple = [
  "#fff8e6",
  "#ffedc2",
  "#ffdf94",
  "#fcd06a",
  "#f5b544",
  "#eda32b",
  "#d98a1c",
  "#b06c14",
  "#8a5410",
  "#6b400c",
];

const dark: MantineColorsTuple = [
  "#08080c",
  "#101017",
  "#181822",
  "#20202c",
  "#292937",
  "#3a3a4a",
  "#525266",
  "#75758c",
  "#a4a4b8",
  "#d6d6e2",
];

export const theme = createTheme({
  fontFamily: "Inter, system-ui, sans-serif",
  fontFamilyMonospace: "Geist Mono, monospace",
  headings: {
    fontFamily: '"Instrument Serif", Georgia, serif',
    fontWeight: "600",
    sizes: {
      h1: { fontSize: "clamp(2.25rem, 5vw, 3.75rem)", lineHeight: "1.08" },
      h2: { fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)", lineHeight: "1.15" },
      h3: { fontSize: "clamp(1.375rem, 2.5vw, 1.75rem)", lineHeight: "1.2" },
      h4: { fontSize: "clamp(1.125rem, 1.8vw, 1.375rem)", lineHeight: "1.25" },
    },
  },
  primaryColor: "cineSphereViolet",
  primaryShade: { light: 6, dark: 5 },
  colors: {
    cineSphereViolet: red,
    cineAmber: amber,
    cineSphereDark: dark,
  },
  focusRing: "auto",
  defaultRadius: "md",
  radius: {
    xs: "4px",
    sm: "6px",
    md: "10px",
    lg: "14px",
    xl: "20px",
  },
  shadows: {
    xs: "0 1px 2px rgba(0,0,0,0.3)",
    sm: "0 2px 6px rgba(0,0,0,0.35)",
    md: "0 6px 24px rgba(0,0,0,0.4)",
    lg: "0 12px 40px rgba(0,0,0,0.5)",
    xl: "0 24px 72px rgba(0,0,0,0.6)",
  },
  components: {
    Button: {
      defaultProps: {
        radius: "xl",
      },
      styles: {
        root: {
          fontWeight: 600,
          letterSpacing: "0.01em",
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
        overlayProps: { backgroundOpacity: 0.7, blur: 6 },
        transitionProps: { transition: "fade", duration: 200 },
      },
    },
    Paper: {
      defaultProps: {
        bg: "var(--cine-layer-1)",
      },
    },
    Tooltip: {
      defaultProps: {
        radius: "md",
        withArrow: true,
        openDelay: 350,
      },
    },
  },
  other: {
    gutter: "var(--cine-gutter)",
    maxWidth: "var(--cine-max-width)",
    rowGap: "var(--cine-row-gap)",
    posterWidth: "var(--cine-poster-width)",
    stillWidth: "var(--cine-still-width)",
    easeOut: "var(--cine-ease-out)",
    duration: "var(--cine-duration)",
  },
});
