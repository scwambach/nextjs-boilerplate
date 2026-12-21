/** Icons that can be picked in Edit mode. Drawn by the Icon component. */
export const ICON_NAMES = [
  "calendar",
  "camera",
  "chat",
  "check",
  "envelope",
  "facebook",
  "github",
  "globe",
  "heart",
  "instagram",
  "lightning",
  "linkedin",
  "mapPin",
  "music",
  "palette",
  "phone",
  "rocket",
  "star",
  "users",
  "youtube",
] as const;

export type IconName = (typeof ICON_NAMES)[number];
