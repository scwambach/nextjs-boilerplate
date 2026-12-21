import type { Metadata } from "next";
import SiteFrame from "@/components/global/SiteFrame";
import { getLiveContent } from "@/server/content";

// Published changes show up right away
export const dynamic = "force-dynamic";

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
