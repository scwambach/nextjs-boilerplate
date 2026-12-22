"use client";

import {
  useEffect,
  useMemo,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react";
import { InlineHtml, InlineText } from "@/components/editor/InlineEditors";
import {
  EditContext,
  SelectedPathContext,
  type EditTools,
} from "@/components/utility/Editable/context";
import { useCompiledCss } from "@/components/editor/useCompiledCss";
import { ScopedCss } from "@/components/utility/CustomCss";
import {
  LiveCssContext,
  type LiveCssProps,
} from "@/components/utility/CustomCss/context";
import type { SiteContent } from "@/content/types";
import { classNames } from "@/utils/common";
import { findClickedPath, findElement, measure } from "./logic";
import "./styles.scss";

/** Shows a block's styles while they are being typed */
function LiveCss({ id, source, children }: LiveCssProps) {
  const { css } = useCompiledCss(source);
  return (
    <ScopedCss id={id} css={css}>
      {children}
    </ScopedCss>
  );
}

const renderLiveCss = (props: LiveCssProps) => <LiveCss {...props} />;

export interface EditCanvasProps {
  children: ReactNode;
  /** Redraws the frame when content changes */
  content: SiteContent;
  /** Block or item to put a frame around */
  framedPath: string | null;
  /** Exact field that is selected */
  selectedPath: string;
  /** Shows the page the way visitors will see it */
  isPreview: boolean;
  onSelect: (path: string | null) => void;
  onChange: (path: string, value: unknown) => void;
}

/** The page being edited. Every part of it can be clicked. */
export default function EditCanvas({
  children,
  content,
  framedPath,
  selectedPath,
  isPreview,
  onSelect,
  onChange,
}: EditCanvasProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  const tools = useMemo<EditTools>(
    () => ({
      renderText: (path, value) => (
        <InlineText path={path} value={value} onChange={onChange} />
      ),
      renderHtml: (path, html) => (
        <InlineHtml path={path} value={html} onChange={onChange} />
      ),
    }),
    [onChange],
  );

  // Keeps the frame around what is selected as the page changes size
  useEffect(() => {
    const page = pageRef.current;
    const frame = frameRef.current;
    if (!page || !frame) return;

    const place = () => {
      const element = framedPath ? findElement(page, framedPath) : null;
      frame.hidden = !element || isPreview;
      if (!element) return;
      const box = measure(element);
      const origin = page.getBoundingClientRect();
      frame.style.top = `${box.top - origin.top}px`;
      frame.style.left = `${box.left - origin.left}px`;
      frame.style.width = `${box.width}px`;
      frame.style.height = `${box.height}px`;
    };

    place();
    const observer = new ResizeObserver(place);
    observer.observe(page);
    // Slides and tabs move after a click, without changing the page's size
    page.addEventListener("transitionend", place);
    return () => {
      observer.disconnect();
      page.removeEventListener("transitionend", place);
    };
  }, [content, framedPath, isPreview]);

  // Brings something picked in the panel into view
  useEffect(() => {
    const element =
      pageRef.current && framedPath
        ? findElement(pageRef.current, framedPath)
        : null;
    if (!element) return;
    const { top, bottom } = measure(element);
    if (bottom > 80 && top < window.innerHeight - 80) return;
    window.scrollTo({ top: window.scrollY + top - 100, behavior: "smooth" });
  }, [framedPath]);

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as Element;
    // Links and forms would leave the page
    if (target.closest("a, [type='submit']")) e.preventDefault();
    if (isPreview || !pageRef.current) return;

    // Pictures open the panel instead of what they do for visitors
    if (target.closest("[data-edit-kind='mark']")) e.stopPropagation();
    onSelect(findClickedPath(target, pageRef.current));
  };

  return (
    <div
      className={classNames("edit-canvas", !isPreview && "edit-canvas-editing")}
    >
      <div
        ref={pageRef}
        className="edit-canvas-page"
        onClickCapture={handleClick}
        onSubmitCapture={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onFocusCapture={(e) => {
          // Moving with the Tab key selects too
          if (isPreview || !(e.target as HTMLElement).isContentEditable) return;
          onSelect((e.target as HTMLElement).dataset.editPath ?? null);
        }}
      >
        <EditContext value={isPreview ? null : tools}>
          <SelectedPathContext value={isPreview ? null : selectedPath}>
            <LiveCssContext value={renderLiveCss}>{children}</LiveCssContext>
          </SelectedPathContext>
        </EditContext>
      </div>
      <div ref={frameRef} className="edit-canvas-frame" hidden />
    </div>
  );
}
