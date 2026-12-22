import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Editor from "@/components/editor/Editor";
import { findCollection, findEntry } from "@/components/editor/logic";
import { canEdit, isSignInSkipped } from "@/server/auth";
import { getDraft } from "@/server/content";
import { listPhotos } from "@/server/photos";

export const metadata: Metadata = {
  title: "Edit mode",
  robots: { index: false },
};

const getFirst = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export default async function EditPage({ searchParams }: PageProps<"/edit">) {
  if (!(await canEdit())) redirect("/edit/login");

  const [{ open, page, list, view }, draft, photos] = await Promise.all([
    searchParams,
    getDraft(),
    listPhotos(),
  ]);

  const entry = findEntry(draft.content, {
    open: getFirst(open),
    page: getFirst(page),
  });

  return (
    <Editor
      draft={draft}
      photos={photos}
      initialEntry={entry}
      initialCollection={findCollection(getFirst(list), entry)}
      // The Edit button on a page keeps you on that page
      initialView={page || getFirst(view) === "page" ? "page" : "form"}
      canSignOut={!isSignInSkipped()}
    />
  );
}
