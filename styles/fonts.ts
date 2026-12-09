import { Google_Sans, Inter, Libre_Baskerville, Rethink_Sans } from "next/font/google";

/**
 * The prototype's typefaces, one per role. This is the one place a typeface
 * is chosen: swapping one means changing it here and nothing else.
 *
 * Each face is exposed as a CSS variable named for its role, not its family,
 * and styles/tokens.css builds the font tokens on those, with fallbacks:
 *
 *   Rethink Sans      → headings                 → --font-display-face → --font-display
 *   Libre Baskerville → pull quotes, editorial   → --font-serif-face   → --font-serif
 *   Inter             → body copy and interface  → --font-body-face    → --font-body
 *
 * Rethink Sans is a variable font (400–800), set at its own spacing.
 *
 * Only next/font/google may load a face — no new packages, no <link> tags,
 * no @import from Google Fonts. app/layout.tsx applies the `.variable`
 * classes to <html>.
 */

export const displayFont = Rethink_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display-face",
});

export const serifFont = Libre_Baskerville({
  subsets: ["latin"],
  display: "swap",
  // 600 for Your direction on the Plan.
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif-face",
});

export const bodyFont = Inter({
  subsets: ["latin"],
  display: "swap",
  // Italic for the date that matters on Home's move cards (8 Dec), drawn, not slanted by the browser.
  style: ["normal", "italic"],
  variable: "--font-body-face",
});

/**
 * Google Sans, for the Continue with Google button only: Google's branding
 * guidelines set its text in Google Sans Medium. The
 * button applies its `.className` itself, so nothing else uses it.
 */
export const googleFont = Google_Sans({
  subsets: ["latin"],
  display: "swap",
  weight: ["500"],
  variable: "--font-google-face",
});
