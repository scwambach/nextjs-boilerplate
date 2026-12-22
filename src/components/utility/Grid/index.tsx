import type { ReactNode } from "react";
import type { ColumnCount } from "@/utils/types";
import { classNames } from "@/utils/common";
import "./styles.scss";

export interface GridProps {
  children: ReactNode;
  columns?: ColumnCount;
  className?: string;
}

export default function Grid({ children, columns = 3, className }: GridProps) {
  return (
    <div className={classNames("grid", `grid-${columns}`, className)}>
      {children}
    </div>
  );
}
