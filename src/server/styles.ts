import "server-only";
import { compileString, Exception, Logger } from "sass";
import { BLOCK_TAG } from "@/components/utility/CustomCss/logic";
import type { Data, SiteContent } from "@/content/types";

export interface CompiledCss {
  /** Finished CSS. Missing when something is wrong. */
  css?: string;
  /** What is wrong, for the person typing */
  problem?: string;
}

const PAIRS: Record<string, string> = { "{": "}", "(": ")", "[": "]" };

/** Things whose brackets and quotes don't count */
const SKIPPED =
  /\\[^]|\/\*[^]*?\*\/|"(?:\\[^]|[^"\\\n])*"|'(?:\\[^]|[^'\\\n])*'|url\(\s*[^"'()\s]*\s*\)|\/\/.*/g;

/** Sass modules have to come before everything else */
const MODULES = /^[ \t]*@use\s+["']sass:[\w-]+["'][^;{}\n]*;/gm;

/** Finds mistakes that would let styles leak out of their block */
const findLeak = (source: string): string | null => {
  const plain = source.replace(SKIPPED, " ");
  if (/@import|@at-root/i.test(plain)) {
    return "@import and @at-root don't work here.";
  }

  const open: string[] = [];
  for (const letter of plain) {
    if (letter in PAIRS) open.push(PAIRS[letter]);
    else if ("})]".includes(letter) && open.pop() !== letter) {
      return `There is an extra ${letter}`;
    }
  }
  return open.length > 0 ? `A ${open.at(-1)} is missing.` : null;
};

/**
 * Turns a block's SCSS into CSS that only styles the block
 * @param source - SCSS. Lines on their own style the block itself.
 * @returns CSS with BLOCK_TAG for the block, or what is wrong
 */
export const compileScss = (source: string): CompiledCss => {
  const leak = findLeak(source);
  if (leak) return { problem: leak };

  const modules: string[] = [];
  // Blank lines keep the line numbers in messages right
  const rest = source.replace(MODULES, (module) => {
    modules.push(module.trim());
    return "";
  });

  try {
    const { css } = compileString(
      `${modules.join("")}${BLOCK_TAG} {\n${rest}\n}`,
      { logger: Logger.silent, charset: false },
    );
    if (/<\/|<!--/.test(css)) return { problem: "Only use SCSS here." };
    return { css };
  } catch (error) {
    if (!(error instanceof Exception)) throw error;
    const line = error.span.start.line;
    return { problem: `Line ${line}: ${error.sassMessage}` };
  }
};

const addToData = (data: Data): Data => {
  const rest = { ...data };
  delete rest.compiledCss;
  if (typeof rest.css !== "string") return rest;
  return { ...rest, compiledCss: compileScss(rest.css).css ?? "" };
};

/**
 * Adds finished CSS beside all SCSS, so visitors never wait for it
 * @param content - Site content
 * @returns Copy with compiledCss. SCSS with a mistake gets none.
 */
export const compileContent = (content: SiteContent): SiteContent => {
  const compileBlocks = <T extends Pick<SiteContent["pages"][0], "blocks">>(
    entry: T,
  ): T => ({
    ...entry,
    blocks: entry.blocks.map((block) => ({
      ...block,
      props: addToData(block.props),
    })),
  });

  return {
    ...content,
    site: {
      ...content.site,
      header: addToData(content.site.header),
      footer: addToData(content.site.footer),
    },
    pages: content.pages.map(compileBlocks),
    posts: content.posts.map(compileBlocks),
  };
};
