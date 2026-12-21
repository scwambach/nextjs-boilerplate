import type { ReactNode } from "react";
import Badge from "@/components/modules/Badge";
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
          {icon}
        </div>
      )}
      <p className="stat-title">{title}</p>
      <p className="stat-value">
        {prefix}
        {formatStat(value, { format, decimals, maxValue })}
        {suffix}
      </p>
      {subtitle && <p>{subtitle}</p>}
      {tags && tags.length > 0 && (
        <div className="stat-tags">
          {tags.map((tag) => (
            <Badge key={tag} variant={variant}>
              {tag}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
