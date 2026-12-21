"use client";

import { CaretDownIcon } from "@phosphor-icons/react";
import { usePathname } from "next/navigation";
import {
  useContext,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import LinkObject from "@/components/modules/LinkObject";
import { EditableText } from "@/components/utility/Editable";
import {
  SelectedPathContext,
  useEditable,
} from "@/components/utility/Editable/context";
import { isCurrentPage, isPathInside } from "./logic";

export interface MenuLink {
  label?: string;
  href?: string;
}

export interface MenuItemData extends MenuLink {
  /** Links in the dropdown */
  items?: MenuLink[];
}

/** One main menu link, with a dropdown if it has links of its own */
export default function MenuItem({ label, href, items = [] }: MenuItemData) {
  const id = useId();
  const pathname = usePathname();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [isToggled, setIsToggled] = useState(false);
  const { tools, path } = useEditable("");
  const selected = useContext(SelectedPathContext);

  // In Edit mode the dropdown stays open while any part of it is selected
  const isOpen = tools
    ? isPathInside(selected, `${path}.items`) ||
      (isToggled && isPathInside(selected, path))
    : isToggled;

  const text = <EditableText field="label">{label}</EditableText>;

  if (items.length === 0) {
    return (
      <li className="site-menu-item">
        {href ? (
          <LinkObject href={href} isCurrent={isCurrentPage(href, pathname)}>
            {text}
          </LinkObject>
        ) : (
          <span>{text}</span>
        )}
      </li>
    );
  }

  const toggleProps = {
    ref: toggleRef,
    type: "button" as const,
    "aria-expanded": isOpen,
    "aria-controls": id,
    onClick: () => setIsToggled(!isOpen),
  };
  const caret = (
    <CaretDownIcon
      size={14}
      weight="bold"
      aria-hidden="true"
      className="site-menu-caret"
    />
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLLIElement>) => {
    if (e.key !== "Escape" || !isOpen) return;
    setIsToggled(false);
    toggleRef.current?.focus();
  };
  const handleBlur = (e: FocusEvent<HTMLLIElement>) => {
    if (!tools && !e.currentTarget.contains(e.relatedTarget)) {
      setIsToggled(false);
    }
  };
  const handleLinkClick = (e: MouseEvent<HTMLUListElement>) => {
    if ((e.target as Element).closest("a") && !tools) setIsToggled(false);
  };

  return (
    <li
      className="site-menu-item"
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    >
      {href ? (
        <>
          <LinkObject href={href} isCurrent={isCurrentPage(href, pathname)}>
            {text}
          </LinkObject>
          <button {...toggleProps} aria-label={`More in ${label ?? "menu"}`}>
            {caret}
          </button>
        </>
      ) : (
        <button {...toggleProps}>
          {text}
          {caret}
        </button>
      )}
      <ul
        id={id}
        className="site-menu-dropdown"
        hidden={!isOpen}
        onClick={handleLinkClick}
      >
        {items.map((item, index) => {
          const itemText = (
            <EditableText field={`items.${index}.label`}>
              {item.label}
            </EditableText>
          );
          return (
            <li key={index}>
              {item.href ? (
                <LinkObject
                  href={item.href}
                  isCurrent={isCurrentPage(item.href, pathname)}
                >
                  {itemText}
                </LinkObject>
              ) : (
                <span>{itemText}</span>
              )}
            </li>
          );
        })}
      </ul>
    </li>
  );
}
