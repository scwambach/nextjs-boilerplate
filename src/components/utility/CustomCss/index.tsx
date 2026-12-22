"use client";

import { useContext, type ReactNode } from "react";
import { LiveCssContext } from "./context";
import { scopeCss } from "./logic";
import "./styles.scss";

export interface ScopedCssProps {
  /** Must be different for everything on the page */
  id: string;
  /** CSS made from SCSS */
  css?: string;
  children: ReactNode;
}

/** Styles only what is inside */
export function ScopedCss({ id, css, children }: ScopedCssProps) {
  return (
    <>
      {css && <style dangerouslySetInnerHTML={{ __html: scopeCss(id, css) }} />}
      <div className="custom-css" data-custom-css={id}>
        {children}
      </div>
    </>
  );
}

export interface CustomCssProps {
  id: string;
  /** The block or part of the site, with the SCSS it was given */
  data: { css?: unknown; compiledCss?: unknown };
  children: ReactNode;
}

/** Puts a block's own styles on it. Adds nothing to the page without any. */
export default function CustomCss({ id, data, children }: CustomCssProps) {
  const renderLive = useContext(LiveCssContext);
  if (renderLive) {
    const source = data.css as string | undefined;
    return <>{renderLive({ id, source, children })}</>;
  }

  if (!data.compiledCss) return <>{children}</>;
  return (
    <ScopedCss id={id} css={data.compiledCss as string}>
      {children}
    </ScopedCss>
  );
}
