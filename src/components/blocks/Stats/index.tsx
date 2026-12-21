import Stat, { type StatProps } from "@/components/modules/Stat";
import BlockWrapper from "@/components/utility/BlockWrapper";
import { EditableScope } from "@/components/utility/Editable";
import Grid from "@/components/utility/Grid";
import type { BlockProps, ColumnCount } from "@/utils/types";

export interface StatsProps extends BlockProps {
  items: StatProps[];
}

export default function Stats({ items, ...block }: StatsProps) {
  const columns = Math.min(Math.max(items.length, 1), 6) as ColumnCount;

  return (
    <BlockWrapper {...block}>
      <Grid columns={columns}>
        {items.map((item, index) => (
          <EditableScope key={index} field={`items.${index}`}>
            <Stat {...item} />
          </EditableScope>
        ))}
      </Grid>
    </BlockWrapper>
  );
}
