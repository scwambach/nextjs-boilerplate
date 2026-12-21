import type { ReactNode } from "react";
import Link from "next/link";
import { getLinkType } from "./logic";

export interface LinkObjectProps {
  href: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  /** Marks the link to the page you are on */
  isCurrent?: boolean;
}

export default function LinkObject({
  href,
  children,
  className,
  ariaLabel,
  isCurrent = false,
}: LinkObjectProps) {
  const type = getLinkType(href);

  if (type === "internal") {
    return (
      <Link
        href={href}
        className={className}
        aria-label={ariaLabel}
        aria-current={isCurrent ? "page" : undefined}
      >
        {children}
      </Link>
    );
  }

  return (
    <a
      href={href}
      className={className}
      aria-label={ariaLabel}
      {...(type === "external" && {
        target: "_blank",
        rel: "noopener noreferrer",
      })}
    >
      {children}
    </a>
  );
}
