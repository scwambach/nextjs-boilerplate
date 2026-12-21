import type { ReactNode } from "react";
import type { HeadingLevel } from "@/utils/types";

export interface HeadingProps {
  children: ReactNode;
  level?: HeadingLevel;
  className?: string;
}

export default function Heading({
  children,
  level = 2,
  className,
}: HeadingProps) {
  const HeadingTag = `h${level}` as const;

  return <HeadingTag className={className}>{children}</HeadingTag>;
}
