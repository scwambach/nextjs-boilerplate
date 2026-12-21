import type { ReactNode } from "react";
import Link from "next/link";
import { getLinkType } from "./logic";

export interface LinkObjectProps {
  href: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}

export default function LinkObject({
  href,
  children,
  className,
  ariaLabel,
}: LinkObjectProps) {
  const type = getLinkType(href);

  if (type === "internal") {
    return (
      <Link href={href} className={className} aria-label={ariaLabel}>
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
