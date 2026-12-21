import type { ReactNode } from "react";
import BlockWrapper from "@/components/utility/BlockWrapper";
import Grid from "@/components/utility/Grid";
import type { BlockProps, ColumnCount } from "@/utils/types";
import { classNames } from "@/utils/common";
import "./styles.scss";

export interface RichTextProps extends BlockProps {
  /** One entry for each column, up to four */
  columns: ReactNode[];
  centered?: boolean;
}

export default function RichText({
  columns,
  centered = false,
  ...block
}: RichTextProps) {
  const count = Math.min(Math.max(columns.length, 1), 4) as ColumnCount;

  return (
    <BlockWrapper {...block}>
      <Grid
        columns={count}
        className={classNames("rich-text", centered && "rich-text-centered")}
      >
        {columns.map((column, index) => (
          <div key={index} className="rich-text-column">
            {column}
          </div>
        ))}
      </Grid>
    </BlockWrapper>
  );
}
