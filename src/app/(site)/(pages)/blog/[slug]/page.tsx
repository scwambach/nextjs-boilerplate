import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import PageView from "@/components/global/PageView";
import { getLiveContent } from "@/server/content";

/**
 * Makes each post the first time someone visits it. Making them while the site
 * is being built could keep content that is older than the last publish.
 */
export const generateStaticParams = () => [];

const getPost = cache(async (slug: string) => {
  const content = await getLiveContent();
  const index = content.posts.findIndex(
    (post) => post.slug === slug && post.published,
  );
  return index < 0 ? null : { content, index };
});

export async function generateMetadata({
  params,
}: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  const { title, description } = post.content.posts[post.index];
  return { title, description };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return <PageView collection="posts" {...post} />;
}
