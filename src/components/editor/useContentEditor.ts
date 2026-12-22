"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/content/types";
import type { Draft } from "@/server/content";
import { createAutosave, type SaveStatus } from "./autosave";

const MAX_UNDO = 100;

/** Typing in one spot counts as one change until you pause this long */
const TYPING_PAUSE = 1500;

/**
 * Holds the content being edited, saves it, and remembers changes for Undo
 * @param draft - Saved draft
 * @returns Content and functions to change it
 */
export const useContentEditor = (draft: Draft) => {
  const [content, setContent] = useState(draft.content);
  const [undoList, setUndoList] = useState<SiteContent[]>([]);
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [savedAt, setSavedAt] = useState(draft.savedAt);
  const [liveSavedAt, setLiveSavedAt] = useState(draft.liveSavedAt);
  const [autosave] = useState(() =>
    createAutosave({
      content: draft.content,
      savedAt: draft.savedAt,
      onStatus: setStatus,
      onSaved: setSavedAt,
    }),
  );
  const latest = useRef(draft.content);
  const lastChange = useRef({ key: "", time: 0 });

  /** Changes content. Changes with the same key in a row are undone together. */
  const change = useCallback(
    (getNext: (content: SiteContent) => SiteContent, key = "") => {
      const before = latest.current;
      const next = getNext(before);
      if (next === before) return;

      const now = Date.now();
      const { key: lastKey, time } = lastChange.current;
      const isSameTyping =
        key !== "" && key === lastKey && now - time < TYPING_PAUSE;
      lastChange.current = { key, time: now };
      if (!isSameTyping) {
        setUndoList((list) => [...list, before].slice(-MAX_UNDO));
      }

      latest.current = next;
      setContent(next);
      autosave.update(next);
    },
    [autosave],
  );

  const undo = () => {
    const before = undoList.at(-1);
    if (!before) return;
    lastChange.current = { key: "", time: 0 };
    latest.current = before;
    setUndoList(undoList.slice(0, -1));
    setContent(before);
    autosave.update(before);
  };

  const publish = async (): Promise<boolean> => {
    const isPublished = await autosave.publish();
    if (isPublished) {
      // The draft may have been saved just now, so read its newest time
      setSavedAt((time) => {
        setLiveSavedAt(time);
        return time;
      });
    }
    return isPublished;
  };

  // Warn before leaving with changes that aren't saved yet
  useEffect(() => {
    if (status === "saved") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [status]);

  return {
    content,
    change,
    status,
    canUndo: undoList.length > 0,
    undo,
    publish,
    hasUnpublished:
      status !== "saved" || (savedAt !== null && savedAt !== liveSavedAt),
  };
};
