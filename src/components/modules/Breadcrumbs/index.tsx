import LinkObject from "@/components/modules/LinkObject";
import { EditableText } from "@/components/utility/Editable";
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
        {items.map((item, index) => (
          <li key={index} className="breadcrumbs-item">
            <LinkObject href={item.href}>
              <EditableText field={`items.${index}.label`}>
                {item.label}
              </EditableText>
            </LinkObject>
          </li>
        ))}
        {current && (
          <li className="breadcrumbs-item" aria-current="page">
            <EditableText field="current">{current}</EditableText>
          </li>
        )}
      </ol>
    </nav>
  );
}
