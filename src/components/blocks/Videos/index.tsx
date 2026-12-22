import Button, { type ButtonProps } from "@/components/modules/Button";
import VideoBlock, {
  type VideoBlockProps,
} from "@/components/modules/VideoBlock";
import BlockWrapper from "@/components/utility/BlockWrapper";
import { EditableScope } from "@/components/utility/Editable";
import Grid from "@/components/utility/Grid";
import type { BlockProps, ColumnCount } from "@/utils/types";
import { getChildHeadingLevel } from "@/utils/common";
import "./styles.scss";

export interface VideosProps extends BlockProps {
  items: VideoBlockProps[];
  columns?: ColumnCount;
  button?: ButtonProps;
}

export default function Videos({
  items,
  columns = 2,
  button,
  headingLevel = 2,
  ...block
}: VideosProps) {
  return (
    <BlockWrapper {...block} headingLevel={headingLevel}>
      <Grid columns={columns}>
        {items.map((item, index) => (
          <EditableScope key={index} field={`items.${index}`}>
            <VideoBlock
              headingLevel={
                block.heading
                  ? getChildHeadingLevel(headingLevel)
                  : headingLevel
              }
              {...item}
            />
          </EditableScope>
        ))}
      </Grid>
      {button && (
        <div className="videos-button">
          <EditableScope field="button">
            <Button {...button} />
          </EditableScope>
        </div>
      )}
    </BlockWrapper>
  );
}
