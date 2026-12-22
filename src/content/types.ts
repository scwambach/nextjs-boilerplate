import type { ImageData } from "@/utils/types";
import type { BlockType } from "./schema";

/** A plain, savable object */
export type Data = Record<string, unknown>;

export interface BlockData {
  id: string;
  type: BlockType;
  props: Data;
}

export interface PageEntry {
  id: string;
  title: string;
  /** Page address without the slash */
  slug: string;
  description?: string;
  published?: boolean;
  blocks: BlockData[];
}

export interface PostEntry extends PageEntry {
  /** ISO date, e.g. "2026-08-19" */
  date: string;
  image?: ImageData;
  tags?: { label: string; variant?: "neutral" | "primary" }[];
  /** Ids from the authors list */
  authors?: string[];
}

/** Someone who writes blog posts */
export interface AuthorEntry {
  id: string;
  name: string;
  image?: ImageData;
  [key: string]: unknown;
}

export interface EventEntry {
  id: string;
  title: string;
  date: string;
  startTime: string;
  [key: string]: unknown;
}

export interface PersonEntry {
  id: string;
  name: string;
  image?: ImageData;
  [key: string]: unknown;
}

/** Things that show on every page. The fields are listed in SITE_SECTIONS. */
export interface SiteSections {
  settings: {
    siteName?: string;
    description?: string;
    logo?: ImageData;
    /** Used in dark mode. Without it, the logo stays the same. */
    darkLogo?: ImageData;
  };
  header: Data;
  footer: Data;
}

export type SiteSectionName = keyof SiteSections;

/** Everything that can be edited on the site */
export interface SiteContent {
  site: SiteSections;
  pages: PageEntry[];
  posts: PostEntry[];
  authors: AuthorEntry[];
  events: EventEntry[];
  people: PersonEntry[];
}

/** The lists that can be added to */
export type CollectionName = Exclude<keyof SiteContent, "site">;
