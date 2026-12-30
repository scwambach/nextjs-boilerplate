import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import HomePage from "@/components/examples/HomePage";
import PageView from "@/components/global/PageView";
import { getLiveContent } from "@/server/content";

/**
 * Makes each page the first time someone visits it. Making them while the site
 * is being built could keep content that is older than the last publish.
 */
export const generateStaticParams = () => [];

const getPage = cache(async (slug: string) => {
  const content = await getLiveContent();
  const index = content.pages.findIndex(
    (page) => page.slug === slug && page.published,
  );
  return index < 0 ? null : { content, index };
});

export async function generateMetadata({
  params,
}: PageProps<"/[[...slug]]">): Promise<Metadata> {
  const { slug } = await params;
  const page = slug?.length === 1 ? await getPage(slug[0]) : null;
  if (!page) return {};
  const { title, description } = page.content.pages[page.index];
  return { title, description };
}

/** The home page, or a page made in Edit mode, such as /blocks */
export default async function ContentPage({
  params,
}: PageProps<"/[[...slug]]">) {
  const { slug } = await params;
  if (!slug) return <HomePage />;

  // Pages have one-part addresses, so /a/b is never one
  const page = slug.length === 1 ? await getPage(slug[0]) : null;
  if (!page) notFound();
  return <PageView collection="pages" {...page} />;
}
