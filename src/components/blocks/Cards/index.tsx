"use client";

import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { useSyncExternalStore } from "react";
import Button, { type ButtonProps } from "@/components/modules/Button";
import Card, { type CardProps } from "@/components/modules/Card";
import BlockWrapper from "@/components/utility/BlockWrapper";
import { EditableScope } from "@/components/utility/Editable";
import Grid from "@/components/utility/Grid";
import type { BlockProps, ColumnCount } from "@/utils/types";
import { getChildHeadingLevel } from "@/utils/common";
import { getPage, getPageItems, goToPage, subscribeToPage } from "./logic";
import "./styles.scss";

export interface CardsProps extends BlockProps {
  items: CardProps[];
  columns?: ColumnCount;
  paginated?: boolean;
  itemsPerPage?: number;
  /** Name used in the page address. Set it when a page has two paginated lists. */
  pageParam?: string;
  button?: ButtonProps;
}

export default function Cards({
  items,
  columns = 3,
  paginated = false,
  itemsPerPage = 6,
  pageParam = "page",
  button,
  headingLevel = 2,
  ...block
}: CardsProps) {
  const perPage = Math.max(1, Math.floor(itemsPerPage));
  const pageCount = Math.max(1, Math.ceil(items.length / perPage));
  const page = useSyncExternalStore(
    subscribeToPage,
    () => getPage(window.location.search, pageParam, pageCount),
    () => 1,
  );
  const firstIndex = paginated ? (page - 1) * perPage : 0;
  const shownItems = paginated ? getPageItems(items, page, perPage) : items;

  return (
    <BlockWrapper {...block} headingLevel={headingLevel}>
      {shownItems.length > 0 ? (
        <Grid columns={columns}>
          {shownItems.map((item, index) => (
            <EditableScope
              key={firstIndex + index}
              field={item.editPath ?? `items.${firstIndex + index}`}
            >
              <Card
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
      ) : (
        <p>There is nothing to show yet.</p>
      )}
      {paginated && pageCount > 1 && (
        <nav aria-label="Pagination" className="cards-pagination">
          <button
            type="button"
            aria-label="Previous page"
            disabled={page === 1}
            onClick={() => goToPage(pageParam, page - 1)}
          >
            <CaretLeftIcon size={16} weight="bold" />
          </button>
          {Array.from({ length: pageCount }, (_, index) => index + 1).map(
            (number) => (
              <button
                key={number}
                type="button"
                className="cards-page"
                aria-label={`Go to page ${number}`}
                aria-current={number === page ? "page" : undefined}
                onClick={() => goToPage(pageParam, number)}
              >
                {number}
              </button>
            ),
          )}
          <button
            type="button"
            aria-label="Next page"
            disabled={page === pageCount}
            onClick={() => goToPage(pageParam, page + 1)}
          >
            <CaretRightIcon size={16} weight="bold" />
          </button>
        </nav>
      )}
      {button && (
        <div className="cards-button">
          <EditableScope field="button">
            <Button {...button} />
          </EditableScope>
        </div>
      )}
    </BlockWrapper>
  );
}
