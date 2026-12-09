/**
 * Which cards have a real photo, by the id of what they show. The rest keep their tint and
 * icon, so the prototype shows both: a card with a picture, and one without.
 * Each photo is from Unsplash, free to use under the Unsplash License, except the post's
 * (mvp-post: iStock's watermarked preview of "Blur nature background" by SandroSalomon, not yet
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
