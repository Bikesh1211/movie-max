/**
 * The interactive state Clerk hands to an element style callback. Clerk
 * types these as a broad union; only these two flags are read here, and
 * naming them keeps the file free of `any`.
 */
interface ClerkElementState {
  hovered?: boolean;
  focused?: boolean;
}

export const clerkAppearance = {
  variables: {
    colorPrimary: "#7c3aed",
    colorBackground: "#12121a",
    colorText: "#f0f0f5",
    colorTextSecondary: "#9090a5",
    colorInputBackground: "#1a1a26",
    colorInputText: "#f0f0f5",
    borderRadius: "0.5rem",
    fontFamily: "Inter, system-ui, sans-serif",
    fontFamilyHeadings: '"Instrument Serif", Georgia, serif',
  },
  elements: {
    card: {
      background: "rgba(18, 18, 26, 0.75)",
      backdropFilter: "blur(16px)",
      WebkitBackdropFilter: "blur(16px)",
      border: "1px solid rgba(124, 58, 237, 0.15)",
      boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 0 60px rgba(124, 58, 237, 0.05)",
      borderRadius: "12px",
      padding: "24px",
      width: "100%",
      maxWidth: "100%",
    },
    socialButtonsBlockButton: (state: ClerkElementState) => ({
      background: state.hovered
        ? "rgba(26,26,38,0.85)"
        : "rgba(26,26,38,0.6)",
      backdropFilter: "blur(8px)",
      WebkitBackdropFilter: "blur(8px)",
      color: "#f0f0f5",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: "0.5rem",
      boxShadow: state.hovered
        ? "0 4px 12px rgba(0,0,0,0.3)"
        : "none",
      transition: "all 0.2s ease",
    }),
    formFieldInput: (state: ClerkElementState) => ({
      background: "#1a1a26",
      border: state.focused ? "1px solid #7c3aed" : "1px solid #2a2a3a",
      color: "#f0f0f5",
      borderRadius: "0.5rem",
      boxShadow: state.focused
        ? "0 0 0 2px rgba(124,58,237,0.25)"
        : "0 0 0 0 transparent",
      transition: "border-color 0.2s ease, box-shadow 0.2s ease",
    }),
    formFieldLabel: { color: "#f0f0f5" },
    formButtonPrimary: (state: ClerkElementState) => ({
      background: "linear-gradient(135deg, #7c3aed, #ec4899)",
      borderRadius: "9999px",
      fontWeight: 600,
      letterSpacing: "0.02em",
      boxShadow: state.hovered
        ? "0 0 24px rgba(124,58,237,0.45)"
        : "0 4px 14px rgba(124,58,237,0.25)",
      filter: state.hovered ? "brightness(1.08)" : "brightness(1)",
      transition: "all 0.3s ease",
    }),
    footerActionLink: { color: "#7c3aed" },
    dividerLine: { background: "#2a2a3a" },
    dividerText: { color: "#606075" },
  },
};
