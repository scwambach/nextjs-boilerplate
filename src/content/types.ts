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
  /** Ids from the people list */
  authors?: string[];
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

/** Everything that can be edited on the site */
export interface SiteContent {
  pages: PageEntry[];
  posts: PostEntry[];
  events: EventEntry[];
  people: PersonEntry[];
}

export type CollectionName = keyof SiteContent;
