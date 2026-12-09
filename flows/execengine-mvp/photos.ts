/**
 * Which cards have a real photo, by the id of what they show. The rest keep their tint and
 * icon, so the prototype shows both: a card with a picture, and one without.
 * Each photo is from Unsplash, free to use under the Unsplash License, except the post's
 * (mvp-post: a crop of iStock's preview of "Blur nature background" by SandroSalomon, not yet
 * licensed, https://www.istockphoto.com/photo/blur-nature-background-gm856291978-140959701).
 * Each is drawn from styles/app.css as `photo--<name>`.
 */
const PHOTOS: Record<string, string> = {
  "adtech-measurement-forum": "mvp-adtech-forum",
  "commercial-strategy-summit": "mvp-strategy-summit",
  "marketing-leaders-podcast": "mvp-podcast",
  "attribution-is-broken": "mvp-post",
  "commercial-leader-quarterly": "mvp-magazine",
  "planning-season": "mvp-read-planning",
  "planning-review-people-attend": "mvp-read-review",
};

/** The photo for a card, or undefined when it keeps its tint. */
export const photoOf = (id: string): string | undefined => PHOTOS[id];

/**
 * A podcast's cover on Home's moves (8 Dec): the show's square art, whole, inside a navy band. The
 * real product loads it from the show's own feed; these shows are stand-ins, so each has a
 * stand-in square in a picture colour carrying its name.
 */
const COVERS: Record<string, string> = {
  "marketing-leaders-podcast": "article",
  "signal-and-noise": "read",
  "scope-and-scale": "event",
};

/** The stand-in cover's colour for a podcast, or undefined when it has none. */
export const coverToneOf = (id: string): string | undefined => COVERS[id];

/**
 * Each podcast's stand-in cover art (8 Dec), drawn from styles/app.css as `cover--<name>`:
 * - mvp-podcast-cover: the real show "AI and Design" (Dan Saffer and Nik Martelaro), from its
 *   Spotify page, https://open.spotify.com/show/12uwSiaDHpzcFqHbLRNb6c. Someone else's artwork,
 *   not licensed: replace before launch.
 * - mvp-podcast-cover-scope: an abstract painting in yellow and orange, supplied by the designer.
 * - mvp-podcast-cover-marketing: floating cream cubes and spheres on deep violet, supplied by the
 *   designer.
 */
const COVER_ART: Record<string, string> = {
  "marketing-leaders-podcast": "mvp-podcast-cover-marketing",
  "scope-and-scale": "mvp-podcast-cover-scope",
};

/** The cover art for a podcast: its own, or the shared stand-in. */
export const coverArtOf = (id: string): string => COVER_ART[id] ?? "mvp-podcast-cover";

/**
 * Sites that give only their logo, no photo (8 Dec): the card shows the logo whole on a navy band.
 * The prototype sets the publication's name as a wordmark in its place.
 */
const LOGOS = new Set(["cmo-letter-roundup"]);

/** Whether this item's picture is its site's logo. */
export const hasLogo = (id: string): boolean => LOGOS.has(id);
