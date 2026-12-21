import type { ReactNode } from "react";
import Badge from "@/components/modules/Badge";
import { EditableMark, EditableText } from "@/components/utility/Editable";
import type { ThemeColor } from "@/utils/types";
import { formatStat, type StatFormat } from "./logic";
import "./styles.scss";

export interface StatProps {
  title: string;
  value: number;
  format?: StatFormat;
  /** Shows cents on currency values */
  decimals?: boolean;
  /** Larger values are shown as this number with a plus sign */
  maxValue?: number;
  prefix?: string;
  suffix?: string;
  subtitle?: string;
  icon?: ReactNode;
  tags?: string[];
  variant?: ThemeColor;
}

export default function Stat({
  title,
  value,
  format,
  decimals,
  maxValue,
  prefix,
  suffix,
  subtitle,
  icon,
  tags,
  variant = "primary",
}: StatProps) {
  return (
    <div className={`stat stat-${variant}`}>
      {icon && (
        <div className="stat-icon" aria-hidden="true">
          <EditableMark field="icon">{icon}</EditableMark>
        </div>
      )}
      <p className="stat-title">
        <EditableText field="title">{title}</EditableText>
      </p>
      <p className="stat-value">
        <EditableMark field="value">
          {prefix}
          {formatStat(value, { format, decimals, maxValue })}
          {suffix}
        </EditableMark>
      </p>
      {subtitle && (
        <p>
          <EditableText field="subtitle">{subtitle}</EditableText>
        </p>
      )}
      {tags && tags.length > 0 && (
        <div className="stat-tags">
          {tags.map((tag, index) => (
            <Badge key={index} variant={variant}>
              <EditableText field={`tags.${index}`}>{tag}</EditableText>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
