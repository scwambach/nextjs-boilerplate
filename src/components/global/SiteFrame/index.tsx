import type { ReactNode } from "react";
import { getProps } from "@/components/global/PageBuilder/logic";
import SiteFooter, {
  type SiteFooterProps,
} from "@/components/global/SiteFooter";
import SiteHeader, {
  type SiteHeaderProps,
} from "@/components/global/SiteHeader";
import CustomCss from "@/components/utility/CustomCss";
import { SITE_SECTIONS } from "@/content/schema";
import type { SiteSections } from "@/content/types";
import "./styles.scss";

export interface SiteFrameProps {
  site: SiteSections;
  children: ReactNode;
}

/** The header and footer around a page. Visitors and Edit mode both use this. */
export default function SiteFrame({ site, children }: SiteFrameProps) {
  const { siteName = "", logo, darkLogo } = site.settings;
  const header = getProps(
    SITE_SECTIONS.header.fields,
    site.header,
    "site.header",
  ) as unknown as SiteHeaderProps;
  const footer = getProps(
    SITE_SECTIONS.footer.fields,
    site.footer,
    "site.footer",
  ) as unknown as SiteFooterProps;

  return (
    <div className="site-frame">
      <CustomCss id="site-header" css={site.header.css as string | undefined}>
        <SiteHeader
          {...header}
          siteName={siteName}
          logo={logo}
          darkLogo={darkLogo}
        />
      </CustomCss>
      <main>{children}</main>
      <CustomCss id="site-footer" css={site.footer.css as string | undefined}>
        <SiteFooter {...footer} siteName={siteName} />
      </CustomCss>
    </div>
  );
}
