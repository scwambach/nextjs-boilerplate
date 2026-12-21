import LinkObject from "@/components/modules/LinkObject";
import type { LinkData } from "@/utils/types";
import "./styles.scss";

export interface BreadcrumbsProps {
  items?: LinkData[];
  current?: string;
}

export default function Breadcrumbs({ items = [], current }: BreadcrumbsProps) {
  if (!items.length && !current) return null;

  return (
    <nav aria-label="Breadcrumb" className="breadcrumbs">
      <ol className="breadcrumbs-list">
        {items.map((item) => (
          <li key={item.href} className="breadcrumbs-item">
            <LinkObject href={item.href}>{item.label}</LinkObject>
          </li>
        ))}
        {current && (
          <li className="breadcrumbs-item" aria-current="page">
            {current}
          </li>
        )}
      </ol>
    </nav>
  );
}
