"use client";

import { ListIcon, XIcon } from "@phosphor-icons/react";
import { useContext, useId, useState, type MouseEvent } from "react";
import ThemeToggle from "@/components/global/ThemeToggle";
import Button, { type ButtonProps } from "@/components/modules/Button";
import ImageObject from "@/components/modules/ImageObject";
import LinkObject from "@/components/modules/LinkObject";
import {
  EditableMark,
  EditableScope,
  EditableText,
} from "@/components/utility/Editable";
import { SelectedPathContext } from "@/components/utility/Editable/context";
import { classNames } from "@/utils/common";
import { getSizesAtHeight } from "@/utils/picture";
import type { ImageData } from "@/utils/types";
import { isPathInside } from "./logic";
import MenuItem, { type MenuItemData } from "./MenuItem";
import "./styles.scss";

export interface SiteHeaderProps {
  siteName: string;
  /** Shown in place of the site name */
  logo?: ImageData;
  /** Shown in place of the logo in dark mode */
  darkLogo?: ImageData;
  menu: MenuItemData[];
  button?: ButtonProps;
}

/** The top of every page: logo, main menu and a button */
export default function SiteHeader({
  siteName,
  logo,
  darkLogo,
  menu,
  button,
}: SiteHeaderProps) {
  const id = useId();
  const [isToggled, setIsToggled] = useState(false);
  // Picking a menu item in the Edit panel opens the small-screen menu
  const isPicked = isPathInside(
    useContext(SelectedPathContext),
    "site.header",
    false,
  );
  const isOpen = isToggled || isPicked;

  const handleClick = (e: MouseEvent<HTMLElement>) => {
    // This stays on screen when the page changes, so close it ourselves
    if ((e.target as Element).closest("a")) setIsToggled(false);
  };

  return (
    <EditableMark field="/site.header" isBlock>
      <header className="site-header">
        <div className="container site-header-content">
          <LinkObject href="/" className="site-header-name">
            {logo ? (
              <>
                <EditableMark field="/site.settings.logo">
                  <ImageObject
                    {...logo}
                    alt={siteName}
                    sizes={getSizesAtHeight(logo, 44, 192)}
                    className={darkLogo && "site-logo-light"}
                  />
                </EditableMark>
                {darkLogo && (
                  <EditableMark field="/site.settings.darkLogo">
                    <ImageObject
                      {...darkLogo}
                      alt={siteName}
                      sizes={getSizesAtHeight(darkLogo, 44, 192)}
                      className="site-logo-dark"
                    />
                  </EditableMark>
                )}
              </>
            ) : (
              <EditableText field="/site.settings.siteName">
                {siteName}
              </EditableText>
            )}
          </LinkObject>

          <button
            type="button"
            className="site-header-toggle"
            aria-label="Menu"
            aria-expanded={isOpen}
            aria-controls={id}
            onClick={() => setIsToggled(!isOpen)}
          >
            {isOpen ? <XIcon size={24} /> : <ListIcon size={24} />}
          </button>

          <EditableScope field="/site.header">
            <div
              id={id}
              className={classNames(
                "site-header-menu",
                isOpen && "site-header-menu-open",
              )}
              onClick={handleClick}
            >
              {menu.length > 0 && (
                <nav aria-label="Main">
                  <ul className="site-menu">
                    {menu.map((item, index) => (
                      <EditableScope key={index} field={`menu.${index}`}>
                        <MenuItem {...item} />
                      </EditableScope>
                    ))}
                  </ul>
                </nav>
              )}
              {button && (
                <EditableScope field="button">
                  <Button {...button} />
                </EditableScope>
              )}
              <ThemeToggle />
            </div>
          </EditableScope>
        </div>
      </header>
    </EditableMark>
  );
}
