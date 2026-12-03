import Image, { type StaticImageData } from "next/image";
import { readTokens } from "@/lib/tokens";
import favicon from "@/components/primitives/Logo/assets/favicon.svg";
import appleTouchIcon from "@/components/primitives/Logo/assets/apple-touch-icon.png";
import icon192 from "@/components/primitives/Logo/assets/icon-192.png";
import icon512 from "@/components/primitives/Logo/assets/icon-512.png";
import iconMaskable from "@/components/primitives/Logo/assets/icon-maskable-512.png";
import ogDefault from "@/components/primitives/Logo/assets/og/og-default.png";
import ogDefaultLight from "@/components/primitives/Logo/assets/og/og-default-light.png";
import ogSquare from "@/components/primitives/Logo/assets/og/og-square.png";
import ogSquareLight from "@/components/primitives/Logo/assets/og/og-square-light.png";
import templateDefaultDark from "@/components/primitives/Logo/assets/og/templates/og-template-default-dark.svg";
import templateDefaultLight from "@/components/primitives/Logo/assets/og/templates/og-template-default-light.svg";
import templateSquareDark from "@/components/primitives/Logo/assets/og/templates/og-template-square-dark.svg";
import templateSquareLight from "@/components/primitives/Logo/assets/og/templates/og-template-square-light.svg";

/**
 * The app icons and share images, as dev needs them: every file by name, its
 * size and where it is used. The files live in components/primitives/Logo/assets;
 * wiring them into the page head and the web manifest is Kate's (see the
 * handoff note).
 */

interface Asset {
  file: string;
  size: string;
  use: string;
  image: StaticImageData;
  /** How wide the preview is drawn here, in px. */
  shown: number;
  /** The background the preview sits on: what the file is drawn for. */
  stage?: string;
}

const FAVICON_SIZES = [16, 32, 48];

const HOME_SCREEN: Asset[] = [
  { file: "apple-touch-icon.png", size: "180 × 180", use: "iPhone and iPad home screen, Safari “Add to Dock”. Solid, square: iOS rounds the corners.", image: appleTouchIcon, shown: 96 },
  { file: "icon-192.png", size: "192 × 192", use: "Android home screen and Chrome install.", image: icon192, shown: 96 },
  { file: "icon-512.png", size: "512 × 512", use: "Chrome and Edge desktop install, and the splash screen.", image: icon512, shown: 96 },
  { file: "icon-maskable-512.png", size: "512 × 512", use: "Android adaptive icons. The mark sits inside the centre circle (80%), so any mask shape keeps it whole.", image: iconMaskable, shown: 96 },
];

const SHARE: Asset[] = [
  { file: "og-default.png", size: "1200 × 630", use: "The default: link previews in feeds and messages.", image: ogDefault, shown: 320 },
  { file: "og-default-light.png", size: "1200 × 630", use: "The light alternative.", image: ogDefaultLight, shown: 320 },
  { file: "og-square.png", size: "1200 × 1200", use: "The default where a feed crops square.", image: ogSquare, shown: 200 },
  { file: "og-square-light.png", size: "1200 × 1200", use: "The light alternative, square.", image: ogSquareLight, shown: 200 },
];

const TEMPLATES: Asset[] = [
  { file: "og-template-default-dark.svg", size: "1200 × 630", use: "Dark, the default.", image: templateDefaultDark, shown: 320 },
  { file: "og-template-default-light.svg", size: "1200 × 630", use: "Light.", image: templateDefaultLight, shown: 320 },
  { file: "og-template-square-dark.svg", size: "1200 × 1200", use: "Dark, the default.", image: templateSquareDark, shown: 200 },
  { file: "og-template-square-light.svg", size: "1200 × 1200", use: "Light.", image: templateSquareLight, shown: 200 },
];

/** The install colors are tokens; their values are read from tokens.css. */
const INSTALL: { label: string; value?: string; token?: string }[] = [
  { label: "Theme color", token: "--brand-blue-800" },
  { label: "Splash background", token: "--brand-blue-800" },
  { label: "Short name", value: "ExecEngine" },
];

function AssetList({ assets, download }: { assets: Asset[]; download?: boolean }) {
  return (
    <ul className="styleguide__logos">
      {assets.map((asset) => (
        <li className="styleguide__step" key={asset.file}>
          <div className="styleguide__logo-stage">
            <Image
              src={asset.image}
              alt=""
              width={asset.shown}
              height={Math.round((asset.shown * asset.image.height) / asset.image.width)}
              unoptimized
            />
          </div>
          <div className="styleguide__step-body">
            <span className="styleguide__step-name">
              {download ? (
                <a href={asset.image.src} download={asset.file}>
                  {asset.file}
                </a>
              ) : (
                asset.file
              )}
            </span>
            <code className="styleguide__step-value">{asset.size}</code>
            <span className="styleguide__group-note">{asset.use}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function AppIconGuide() {
  // First declaration wins: the brand value, not the greyscale block's restatement.
  const tokens = new Map<string, string>();
  for (const token of readTokens()) if (!tokens.has(token.name)) tokens.set(token.name, token.value);
  return (
    <>
      <div className="styleguide__group">
        <h3 className="styleguide__scale-title">The mark</h3>
        <ul className="styleguide__icon-rules">
          <li>The two-tone EE: the serif E from “Exec” in bright yellow and the sans E from “Engine” in light blue, cut from the logo itself, on navy.</li>
          <li>The logo&apos;s light colors on navy, so the icon reads on light and dark browser tabs alike. No dark-mode variant needed.</li>
          <li>One master at 512 × 512 (<code>icon-master.svg</code>), square and full-bleed. Every other icon is drawn from it.</li>
        </ul>
      </div>

      <div className="styleguide__group">
        <h3 className="styleguide__scale-title">Favicon</h3>
        <p className="styleguide__group-note">
          <code>favicon.svg</code> for modern browser tabs: the master on a rounded tile. <code>favicon.ico</code> holds
          16, 32 and 48 in one file for older browsers and Windows shortcuts, each a straight scale-down of the SVG.
          Shown here at true size.
        </p>
        <ul className="styleguide__icon-sizes">
          {FAVICON_SIZES.map((size) => (
            <li className="styleguide__icon-size" key={size}>
              <span className="styleguide__icon-size-stage">
                <Image src={favicon} alt="" width={size} height={size} unoptimized />
              </span>
              <span className="styleguide__step-name">{size}px</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="styleguide__group">
        <h3 className="styleguide__scale-title">Home screen and install</h3>
        <p className="styleguide__group-note">Square, full-bleed navy, no transparency. Each platform cuts its own shape.</p>
        <AssetList assets={HOME_SCREEN} />
      </div>

      <div className="styleguide__group">
        <h3 className="styleguide__scale-title">Install colors and name</h3>
        <ul className="styleguide__logos">
          {INSTALL.map((item) => (
            <li className="styleguide__step" key={item.label}>
              <div className="styleguide__step-body">
                <span className="styleguide__step-name">{item.label}</span>
                <code className="styleguide__step-value">{item.value ?? tokens.get(item.token ?? "")}</code>
                {item.token ? <span className="styleguide__token-note">{item.token}, navy</span> : null}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="styleguide__group">
        <h3 className="styleguide__scale-title">Share images</h3>
        <ul className="styleguide__icon-rules">
          <li>Two crops only: 1200 × 630 and 1200 × 1200.</li>
          <li>The logo alone, 720px wide, centred inside the safe area (the centre 1000 × 500). Nothing in the bottom-left corner.</li>
          <li>Dark (navy, light logo) is the default; light (stone, dark logo) is the alternative. Neither is pure white, so both hold on light and dark feeds.</li>
          <li>PNG, sRGB, under 300KB (each is about 20KB).</li>
        </ul>
        <AssetList assets={SHARE} />
      </div>

      <div className="styleguide__group">
        <h3 className="styleguide__scale-title">Share image templates</h3>
        <p className="styleguide__group-note">
          For a page&apos;s own share image later (the Playbook, the Daily Briefing). Layered SVGs: Background, Logo,
          Title (edit) and Safe area (hide before export). Logo 600px wide; title in Rethink Sans Regular 75px, about 22
          characters a line, two lines at most. Edit the title only. Select a file name to download it.
        </p>
        <AssetList assets={TEMPLATES} download />
      </div>
    </>
  );
}
