"use client";

import {
  ArrowCounterClockwiseIcon,
  EyeIcon,
  ListIcon,
  PencilSimpleIcon,
} from "@phosphor-icons/react";
import { useCallback, useState } from "react";
import ContentList from "@/components/editor/ContentList";
import EditCanvas from "@/components/editor/EditCanvas";
import EditPanel, { type PanelActions } from "@/components/editor/EditPanel";
import {
  changeValue,
  copyEntry,
  createEntry,
  getCrumbs,
  getEntryPath,
  getLabel,
  getPublicPath,
  type OpenEntry,
} from "@/components/editor/logic";
import { useContentEditor } from "@/components/editor/useContentEditor";
import type { SaveStatus } from "@/components/editor/autosave";
import PageView from "@/components/global/PageView";
import SiteFrame from "@/components/global/SiteFrame";
import {
  getAt,
  insertAt,
  joinPath,
  moveAt,
  removeAt,
  splitPath,
} from "@/content/path";
import type { CollectionName, Data } from "@/content/types";
import type { Draft } from "@/server/content";
import { classNames } from "@/utils/common";
import EntryPreview from "./EntryPreview";
import "./styles.scss";

const STATUS_TEXT: Record<SaveStatus, string> = {
  saved: "Saved",
  unsaved: "Saving soon...",
  saving: "Saving...",
  error: "Couldn't save. Trying again soon.",
  "signed-out": "You were signed out.",
  changed: "This was changed in another window, so saving stopped.",
};

export interface EditorProps {
  draft: Draft;
  /** Uploaded pictures, newest first */
  photos: string[];
  initialEntry: OpenEntry | null;
  /** Hidden when nobody had to sign in */
  canSignOut: boolean;
}

/** Edit mode. Click anything on the page to change it. */
export default function Editor({
  draft,
  photos,
  initialEntry,
  canSignOut,
}: EditorProps) {
  const editor = useContentEditor(draft);
  const { content, change, status } = editor;
  const [entry, setEntry] = useState(initialEntry);
  const [selected, setSelected] = useState<string | null>(null);
  const [isPreview, setIsPreview] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [uploads, setUploads] = useState(photos);

  // Undo can take back a page that was just added, so look every time
  const entryPath = (entry && getEntryPath(content, entry)) ?? "";
  const isOpen = entry !== null && entryPath !== "";
  const entryCrumbs = getCrumbs(content, entryPath);
  const selectedPath = selected ?? entryPath;
  const foundCrumbs = getCrumbs(content, selectedPath);
  // The header or an event can be clicked on a page, so offer a way back
  const crumbs =
    foundCrumbs[0]?.path === entryPath
      ? foundCrumbs
      : [...entryCrumbs, ...foundCrumbs];
  const crumb = crumbs.at(-1);
  const publicPath = isOpen ? getPublicPath(content, entry) : null;

  const open = (next: OpenEntry | null) => {
    setEntry(next);
    setSelected(null);
    setIsPreview(false);
    window.scrollTo({ top: 0 });
    window.history.replaceState(
      null,
      "",
      next ? `/edit?open=${next.collection}.${next.id}` : "/edit",
    );
  };

  const onChange = useCallback(
    (path: string, value: unknown) =>
      change((before) => changeValue(before, path, value), path),
    [change],
  );

  const addEntry = (collection: CollectionName, added: Data) => {
    change((before) => insertAt(before, collection, 0, added));
    open({ collection, id: String(added.id) });
  };

  const copy = (path: string) => {
    const { list, index } = splitPath(path);
    const collection = list as CollectionName;
    addEntry(collection, copyEntry(content, collection, index));
  };

  const removeEntry = (path: string) => {
    const { list, index } = splitPath(path);
    const name = getLabel(getAt(content, path), "this");
    if (!window.confirm(`Delete "${name}"?`)) return;
    change((before) => removeAt(before, list, index));
    // An event deleted from a page leaves that page open
    if (path === entryPath) open(null);
    else setSelected(null);
  };

  const publish = async () => {
    setIsPublishing(true);
    await editor.publish();
    setIsPublishing(false);
  };

  const actions: PanelActions = {
    content,
    uploads,
    onUpload: (src) => setUploads((list) => [src, ...list]),
    onSelect: setSelected,
    onChange,
    onInsert: (list, at, item) => {
      change((before) => insertAt(before, list, at, item));
      setSelected(joinPath(list, at));
    },
    onMove: (list, at, step) => {
      change((before) => moveAt(before, list, at, step));
      // Stay on the thing that moved, if it is the one that's open
      if (crumbs.at(-1)?.path === joinPath(list, at)) {
        setSelected(joinPath(list, at + step));
      }
    },
    onRemove: (list, at) => {
      change((before) => removeAt(before, list, at));
      // Places in the list shifted, so go back to what holds the list
      setSelected(getCrumbs(content, list).at(-1)?.path ?? null);
    },
  };

  return (
    <div className="editor">
      <header className="editor-bar">
        <button
          type="button"
          className="editor-button editor-button-quiet"
          onClick={() => open(null)}
          disabled={!isOpen}
        >
          <ListIcon size={18} weight="bold" aria-hidden="true" />
          All content
        </button>
        <p className="editor-title">
          {isOpen
            ? getLabel(getAt(content, entryPath), entryCrumbs[0].label)
            : "Edit mode"}
        </p>
        <p
          role="status"
          className={classNames(
            "editor-status",
            ["error", "signed-out", "changed"].includes(status) &&
              "editor-status-problem",
          )}
        >
          {STATUS_TEXT[status]}
          {status === "signed-out" && (
            <>
              {" "}
              <a href="/edit/login" target="_blank" rel="noopener noreferrer">
                Sign in
              </a>
            </>
          )}
          {status === "changed" && (
            <>
              {" "}
              <button
                type="button"
                className="editor-link"
                onClick={() => window.location.reload()}
              >
                Reload
              </button>
            </>
          )}
        </p>
        <div className="editor-actions">
          <button
            type="button"
            className="editor-button editor-button-quiet"
            onClick={editor.undo}
            disabled={!editor.canUndo}
          >
            <ArrowCounterClockwiseIcon
              size={18}
              weight="bold"
              aria-hidden="true"
            />
            Undo
          </button>
          {isOpen && (
            <button
              type="button"
              className="editor-button editor-button-quiet"
              onClick={() => setIsPreview(!isPreview)}
            >
              {isPreview ? (
                <PencilSimpleIcon size={18} weight="bold" aria-hidden="true" />
              ) : (
                <EyeIcon size={18} weight="bold" aria-hidden="true" />
              )}
              {isPreview ? "Edit" : "Preview"}
            </button>
          )}
          <button
            type="button"
            className="editor-button editor-button-publish"
            onClick={publish}
            disabled={!editor.hasUnpublished || isPublishing}
          >
            {isPublishing
              ? "Publishing..."
              : editor.hasUnpublished
                ? "Publish"
                : "Published"}
          </button>
          <a href={publicPath ?? "/"} className="editor-link">
            View site
          </a>
          {canSignOut && (
            <form action="/api/edit/logout" method="post">
              <button type="submit" className="editor-link">
                Sign out
              </button>
            </form>
          )}
        </div>
      </header>

      {!isOpen ? (
        <ContentList
          content={content}
          onOpen={open}
          onCreate={(collection) =>
            addEntry(
              collection,
              createEntry(
                content,
                collection,
                new Date().toLocaleDateString("en-CA"),
              ),
            )
          }
        />
      ) : (
        <div
          className={classNames(
            "editor-workspace",
            isPreview && "editor-workspace-preview",
          )}
        >
          <EditCanvas
            content={content}
            framedPath={
              crumb && (crumb.path !== entryPath || entry.collection === "site")
                ? crumb.path
                : null
            }
            selectedPath={selectedPath}
            isPreview={isPreview}
            onSelect={setSelected}
            onChange={onChange}
          >
            {entry.collection === "events" || entry.collection === "people" ? (
              <main>
                <EntryPreview
                  collection={entry.collection}
                  index={splitPath(entryPath).index}
                  content={content}
                />
              </main>
            ) : (
              <SiteFrame site={content.site}>
                {entry.collection === "site" ? (
                  <p className="editor-page-spot">Each page shows here.</p>
                ) : (
                  <PageView
                    collection={entry.collection}
                    index={splitPath(entryPath).index}
                    content={content}
                  />
                )}
              </SiteFrame>
            )}
          </EditCanvas>
          {!isPreview && (
            <EditPanel
              crumbs={crumbs}
              selectedPath={selectedPath}
              actions={actions}
              onCopyEntry={copy}
              onRemoveEntry={removeEntry}
            />
          )}
        </div>
      )}
    </div>
  );
}
