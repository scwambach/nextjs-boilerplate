import Person, { type PersonProps } from "@/components/modules/Person";
import BlockWrapper from "@/components/utility/BlockWrapper";
import { EditableScope } from "@/components/utility/Editable";
import Grid from "@/components/utility/Grid";
import type { BlockProps, ColumnCount } from "@/utils/types";
import { getChildHeadingLevel } from "@/utils/common";

export interface PeopleProps extends BlockProps {
  items: PersonProps[];
  columns?: ColumnCount;
}

export default function People({
  items,
  columns = 3,
  headingLevel = 2,
  ...block
}: PeopleProps) {
  return (
    <BlockWrapper {...block} headingLevel={headingLevel}>
      <Grid columns={columns}>
        {items.map((item, index) => (
          <EditableScope key={index} field={item.editPath ?? `items.${index}`}>
            <Person
              headingLevel={
                block.heading
                  ? getChildHeadingLevel(headingLevel)
                  : headingLevel
              }
              layout={{ container: block.container, columns }}
              {...item}
            />
          </EditableScope>
        ))}
      </Grid>
    </BlockWrapper>
  );
}
