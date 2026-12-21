import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Editor from "@/components/editor/Editor";
import { findEntry } from "@/components/editor/logic";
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

  const [{ open, page }, draft, photos] = await Promise.all([
    searchParams,
    getDraft(),
    listPhotos(),
  ]);

  return (
    <Editor
      draft={draft}
      photos={photos}
      initialEntry={findEntry(draft.content, {
        open: getFirst(open),
        page: getFirst(page),
      })}
      canSignOut={!isSignInSkipped()}
    />
  );
}
