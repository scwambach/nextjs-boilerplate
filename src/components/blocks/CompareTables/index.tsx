import CompareTable, {
  type CompareTableProps,
} from "@/components/modules/CompareTable";
import BlockWrapper from "@/components/utility/BlockWrapper";
import Grid from "@/components/utility/Grid";
import type { BlockProps, ColumnCount } from "@/utils/types";
import { getChildHeadingLevel } from "@/utils/common";

export interface CompareTablesProps extends BlockProps {
  items: CompareTableProps[];
}

export default function CompareTables({
  items,
  headingLevel = 2,
  ...block
}: CompareTablesProps) {
  const columns = Math.min(Math.max(items.length, 1), 4) as ColumnCount;

  return (
    <BlockWrapper {...block} headingLevel={headingLevel}>
      <Grid columns={columns}>
        {items.map((item) => (
          <CompareTable
            key={item.heading}
            headingLevel={
              block.heading ? getChildHeadingLevel(headingLevel) : headingLevel
            }
            {...item}
          />
        ))}
      </Grid>
    </BlockWrapper>
  );
}
