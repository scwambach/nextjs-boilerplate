"use client";

import { useEffect, useState } from "react";

export interface LiveCss {
  /** The last CSS that worked, so the page doesn't flicker while you type */
  css?: string;
  /** What is wrong with what is typed now */
  problem?: string;
}

const TYPING_PAUSE = 250;

const answers = new Map<string, LiveCss>();

const compile = async (source: string): Promise<LiveCss> => {
  const known = answers.get(source);
  if (known) return known;

  try {
    const response = await fetch("/api/edit/styles", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source }),
    });
    if (!response.ok) throw new Error(String(response.status));
    const answer: LiveCss = await response.json();
    answers.set(source, answer);
    return answer;
  } catch {
    return { problem: "Couldn't check this. Are you still signed in?" };
  }
};

/**
 * Turns SCSS into CSS each time you stop typing
 * @param source - SCSS
 * @returns CSS, and what is wrong if there is a mistake
 */
export const useCompiledCss = (source = ""): LiveCss => {
  const [live, setLive] = useState<LiveCss>({});
  const isEmpty = source.trim() === "";

  useEffect(() => {
    if (isEmpty) return;
    let isLatest = true;
    const timer = setTimeout(async () => {
      const { css, problem } = await compile(source);
      if (isLatest) setLive((last) => ({ css: css ?? last.css, problem }));
    }, TYPING_PAUSE);
    return () => {
      isLatest = false;
      clearTimeout(timer);
    };
  }, [source, isEmpty]);

  return isEmpty ? {} : live;
};
