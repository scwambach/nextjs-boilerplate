"use client";

import { PlusIcon } from "@phosphor-icons/react";
import Badge from "@/components/modules/Badge";
import { getLabel, type OpenEntry } from "@/components/editor/logic";
import {
  COLLECTION_NAMES,
  COLLECTIONS,
  SITE_SECTION_NAMES,
  SITE_SECTIONS,
} from "@/content/schema";
import type { CollectionName, SiteContent } from "@/content/types";
import { formatDate } from "@/utils/common";
import "./styles.scss";

export interface ContentListProps {
  content: SiteContent;
  onOpen: (entry: OpenEntry) => void;
  onCreate: (collection: CollectionName) => void;
}

/** The parts every page shares, then every page, blog post, event and person, with buttons to add more */
export default function ContentList({
  content,
  onOpen,
  onCreate,
}: ContentListProps) {
  return (
    <main className="container content-list">
      <h1>Your content</h1>
      <section aria-label="Whole site">
        <h2>Whole site</h2>
        <ul className="content-list-items">
          {SITE_SECTION_NAMES.map((id) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => onOpen({ collection: "site", id })}
              >
                <span>{SITE_SECTIONS[id].label}</span>
                <small>{SITE_SECTIONS[id].help}</small>
              </button>
            </li>
          ))}
        </ul>
      </section>
      {COLLECTION_NAMES.map((collection) => {
        const { label, itemLabel } = COLLECTIONS[collection];
        const canHide = collection === "pages" || collection === "posts";
        return (
          <section key={collection} aria-label={label}>
            <div className="content-list-heading">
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
            <ul className="content-list-items">
              {content[collection].map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => onOpen({ collection, id: entry.id })}
                  >
                    <span>{getLabel(entry, itemLabel)}</span>
                    {"date" in entry && (
                      <time dateTime={String(entry.date)}>
                        {formatDate(String(entry.date))}
                      </time>
                    )}
                    {canHide && !entry.published && <Badge>Hidden</Badge>}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
