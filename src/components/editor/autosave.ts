import type { SiteContent } from "@/content/types";

export type SaveStatus =
  "saved" | "unsaved" | "saving" | "error" | "signed-out" | "changed";

const STATUS_BY_CODE: Record<number, SaveStatus> = {
  401: "signed-out",
  409: "changed",
};

const RETRY_DELAY = 5000;

const put = async (url: string, body: unknown) => {
  try {
    const response = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (response.ok)
      return { status: "saved" as const, data: await response.json() };
    return { status: STATUS_BY_CODE[response.status] ?? "error", data: null };
  } catch {
    return { status: "error" as const, data: null };
  }
};

export interface AutosaveOptions {
  content: SiteContent;
  savedAt: string | null;
  onStatus: (status: SaveStatus) => void;
  onSaved: (savedAt: string) => void;
  /** How long to wait after the last change */
  delay?: number;
}

/**
 * Saves changes a moment after typing stops, one save at a time
 * @param options - Starting content and callbacks
 * @returns Functions to update, save now, and publish
 */
export const createAutosave = ({
  content,
  savedAt,
  onStatus,
  onSaved,
  delay = 800,
}: AutosaveOptions) => {
  let latest = content;
  let saved = content;
  let basedOn = savedAt;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running: Promise<boolean> | null = null;
  /** Set when saving would undo changes made somewhere else */
  let isStopped = false;

  const saveAll = async (): Promise<boolean> => {
    if (isStopped) return false;

    while (latest !== saved) {
      const sending = latest;
      onStatus("saving");
      const { status, data } = await put("/api/edit/content", {
        content: sending,
        basedOn,
      });

      if (status !== "saved") {
        onStatus(status);
        isStopped = status === "changed";
        if (status === "error") timer = setTimeout(save, RETRY_DELAY);
        return false;
      }

      saved = sending;
      basedOn = data.savedAt;
      onSaved(data.savedAt);
    }

    onStatus("saved");
    return true;
  };

  /** Saves right away. Changes made while saving are saved too. */
  const save = (): Promise<boolean> => {
    clearTimeout(timer);
    running ??= saveAll().finally(() => {
      running = null;
    });
    return running;
  };

  return {
    update: (next: SiteContent) => {
      latest = next;
      if (isStopped) return;
      onStatus("unsaved");
      clearTimeout(timer);
      timer = setTimeout(save, delay);
    },
    save,
    /** Saves, then shows the draft to visitors */
    publish: async (): Promise<boolean> => {
      if (!(await save())) return false;
      const { status } = await put("/api/edit/publish", { basedOn });
      if (status !== "saved") onStatus(status);
      return status === "saved";
    },
  };
};
