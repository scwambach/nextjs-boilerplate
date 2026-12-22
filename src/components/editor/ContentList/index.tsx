"use client";

import {
  AlignBottomIcon,
  AlignTopIcon,
  ArticleIcon,
  CalendarBlankIcon,
  CaretRightIcon,
  FileIcon,
  GearIcon,
  PenNibIcon,
  PlusIcon,
  UsersIcon,
  type Icon,
} from "@phosphor-icons/react";
import { useState } from "react";
import Badge from "@/components/modules/Badge";
import type { OpenEntry } from "@/components/editor/logic";
import {
  COLLECTION_NAMES,
  COLLECTIONS,
  SITE_SECTION_NAMES,
  SITE_SECTIONS,
} from "@/content/schema";
import type {
  CollectionName,
  SiteContent,
  SiteSectionName,
} from "@/content/types";
import { getRows } from "./logic";
import "./styles.scss";

const ICONS: Record<CollectionName | SiteSectionName, Icon> = {
  settings: GearIcon,
  header: AlignTopIcon,
  footer: AlignBottomIcon,
  pages: FileIcon,
  posts: ArticleIcon,
  authors: PenNibIcon,
  events: CalendarBlankIcon,
  people: UsersIcon,
};

export interface ContentListProps {
  content: SiteContent;
  /** Which kind of content the second pane lists */
  collection: CollectionName;
  /** What is open in the form */
  entry: OpenEntry | null;
  onCollection: (collection: CollectionName) => void;
  onOpen: (entry: OpenEntry) => void;
  onCreate: (collection: CollectionName) => void;
}

/** Two panes: every kind of content, then everything of the picked kind */
export default function ContentList({
  content,
  collection,
  entry,
  onCollection,
  onOpen,
  onCreate,
}: ContentListProps) {
  const isSite = entry?.collection === "site";

  return (
    <>
      <nav className="content-types" aria-label="Kinds of content">
        <h2>Content</h2>
        <ul>
          {SITE_SECTION_NAMES.map((id) => {
            const Icon = ICONS[id];
            return (
              <li key={id}>
                <button
                  type="button"
                  className="content-row"
                  aria-current={(isSite && entry.id === id) || undefined}
                  onClick={() => onOpen({ collection: "site", id })}
                >
                  <Icon size={20} aria-hidden="true" />
                  <span className="content-row-title">
                    {SITE_SECTIONS[id].label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <ul className="content-types-lists">
          {COLLECTION_NAMES.map((name) => {
            const Icon = ICONS[name];
            return (
              <li key={name}>
                <button
                  type="button"
                  className="content-row"
                  aria-current={(!isSite && collection === name) || undefined}
                  onClick={() => onCollection(name)}
                >
                  <Icon size={20} aria-hidden="true" />
                  <span className="content-row-title">
                    {COLLECTIONS[name].label}
                  </span>
                  <CaretRightIcon size={14} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      {!isSite && (
        // The key clears the search when another kind is picked
        <EntryList
          key={collection}
          content={content}
          collection={collection}
          openId={entry?.id}
          onOpen={onOpen}
          onCreate={onCreate}
        />
      )}
    </>
  );
}

interface EntryListProps extends Pick<
  ContentListProps,
  "content" | "collection" | "onOpen" | "onCreate"
> {
  openId?: string;
}

function EntryList({
  content,
  collection,
  openId,
  onOpen,
  onCreate,
}: EntryListProps) {
  const [search, setSearch] = useState("");
  const { label, itemLabel } = COLLECTIONS[collection];
  const rows = getRows(content, collection, search);
  const Icon = ICONS[collection];

  return (
    <section className="content-entries" aria-label={label}>
      <div className="content-entries-top">
        <div className="content-entries-heading">
          <h2>{label}</h2>
          <button
            type="button"
            className="editor-button"
            onClick={() => onCreate(collection)}
          >
            <PlusIcon size={16} weight="bold" aria-hidden="true" />
            New {itemLabel.toLowerCase()}
          </button>
        </div>
        <input
          type="search"
          aria-label={`Search ${label.toLowerCase()}`}
          placeholder="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <ul>
        {rows.map(({ id, title, detail, picture, isHidden }) => (
          <li key={id}>
            <button
              type="button"
              className="content-row"
              aria-current={id === openId || undefined}
              onClick={() => onOpen({ collection, id })}
            >
              <span className="content-row-picture">
                {picture ? (
                  <img src={picture} alt="" />
                ) : (
                  <Icon size={18} aria-hidden="true" />
                )}
              </span>
              <span className="content-row-title">
                {title}
                {detail && <small>{detail}</small>}
              </span>
              {isHidden && <Badge>Hidden</Badge>}
            </button>
          </li>
        ))}
      </ul>
      {rows.length === 0 && (
        <p className="content-entries-empty">
          {search ? "Nothing matches." : "Nothing here yet."}
        </p>
      )}
    </section>
  );
}
