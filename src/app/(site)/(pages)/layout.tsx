import type { Metadata } from "next";
import SiteFrame from "@/components/global/SiteFrame";
import { getLiveContent } from "@/server/content";

// Finished pages are kept, so visitors don't wait for them to be made.
// Publishing throws them away, and so does an hour going by, just in case.
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { siteName = "", description } = (await getLiveContent()).site.settings;
  return {
    title: { default: siteName, template: `%s | ${siteName}` },
    description,
  };
}

/** Puts the header and footer around every page visitors see */
export default async function PagesLayout({ children }: LayoutProps<"/">) {
  const { site } = await getLiveContent();
  return <SiteFrame site={site}>{children}</SiteFrame>;
}
