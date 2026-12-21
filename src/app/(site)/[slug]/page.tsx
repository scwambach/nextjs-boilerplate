import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import PageView from "@/components/global/PageView";
import { getLiveContent } from "@/server/content";

// Published changes show up right away
export const dynamic = "force-dynamic";

const getPage = cache(async (slug: string) => {
  const content = await getLiveContent();
  const index = content.pages.findIndex(
    (page) => page.slug === slug && page.published,
  );
  return index < 0 ? null : { content, index };
});

export async function generateMetadata({
  params,
}: PageProps<"/[slug]">): Promise<Metadata> {
  const page = await getPage((await params).slug);
  if (!page) return {};
  const { title, description } = page.content.pages[page.index];
  return { title, description };
}

export default async function ContentPage({ params }: PageProps<"/[slug]">) {
  const page = await getPage((await params).slug);
  if (!page) notFound();
  return <PageView collection="pages" {...page} />;
}
