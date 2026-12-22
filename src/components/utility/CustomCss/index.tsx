import type { ReactNode } from "react";
import { getScopedCss } from "./logic";
import "./styles.scss";

export interface CustomCssProps {
  /** Must be different for everything on the page */
  id: string;
  css?: string;
  children: ReactNode;
}

/** Styles only what is inside. Adds nothing to the page without any CSS. */
export default function CustomCss({ id, css, children }: CustomCssProps) {
  const scoped = getScopedCss(id, css);
  if (!scoped) return <>{children}</>;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: scoped }} />
      <div className="custom-css" data-custom-css={id}>
        {children}
      </div>
    </>
  );
}
