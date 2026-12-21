import type { ReactNode } from "react";
import type { MenuLink } from "@/components/global/SiteHeader/MenuItem";
import LinkObject from "@/components/modules/LinkObject";
import {
  EditableMark,
  EditableScope,
  EditableText,
} from "@/components/utility/Editable";
import "./styles.scss";

export interface FooterMenu {
  heading?: string;
  links: MenuLink[];
}

export interface FooterSocial extends MenuLink {
  icon?: ReactNode;
}

export interface SiteFooterProps {
  siteName: string;
  /** Formatted words */
  text?: ReactNode;
  menus: FooterMenu[];
  socials: FooterSocial[];
  /** Small print after the year and site name */
  copyright?: string;
}

/** The bottom of every page: words, menus, social links and small print */
export default function SiteFooter({
  siteName,
  text,
  menus,
  socials,
  copyright,
}: SiteFooterProps) {
  return (
    <EditableMark field="/site.footer" isBlock>
      <footer className="site-footer">
        <EditableScope field="/site.footer">
          <div className="container site-footer-content">
            {text && <div className="site-footer-text">{text}</div>}
            {menus.map((menu, index) => (
              <nav
                key={index}
                className="site-footer-menu"
                aria-label={menu.heading || `Footer ${index + 1}`}
              >
                {menu.heading && (
                  <h2>
                    <EditableText field={`menus.${index}.heading`}>
                      {menu.heading}
                    </EditableText>
                  </h2>
                )}
                <ul>
                  {menu.links.map(({ label, href }, linkIndex) => {
                    const words = (
                      <EditableText
                        field={`menus.${index}.links.${linkIndex}.label`}
                      >
                        {label}
                      </EditableText>
                    );
                    return (
                      <li key={linkIndex}>
                        {href ? (
                          <LinkObject href={href}>{words}</LinkObject>
                        ) : (
                          words
                        )}
                      </li>
                    );
                  })}
                </ul>
              </nav>
            ))}
          </div>
          <div className="container site-footer-end">
            <p>
              &copy; {new Date().getFullYear()}{" "}
              <EditableText field="/site.settings.siteName">
                {siteName}
              </EditableText>
              {copyright && (
                <>
                  {". "}
                  <EditableText field="copyright">{copyright}</EditableText>
                </>
              )}
            </p>
            {socials.length > 0 && (
              <ul className="site-footer-socials">
                {socials.map(({ label, href, icon }, index) => (
                  <li key={index}>
                    {href && (
                      <LinkObject
                        href={href}
                        ariaLabel={icon ? label : undefined}
                      >
                        <EditableMark field={`socials.${index}`}>
                          {icon ?? <span>{label}</span>}
                        </EditableMark>
                      </LinkObject>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </EditableScope>
      </footer>
    </EditableMark>
  );
}
