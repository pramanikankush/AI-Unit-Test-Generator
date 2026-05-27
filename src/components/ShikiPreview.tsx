import * as React from "react";
import { getHighlighter, Highlighter } from "shiki";

interface ShikiPreviewProps {
  code: string;
  language: string;
}

const langMap: Record<string, string> = {
  javascript: "javascript",
  typescript: "typescript",
  python: "python",
  java: "java",
  go: "go",
  rust: "rust",
};

let sharedHighlighter: Highlighter | null = null;
let sharedHighlighterPromise: Promise<Highlighter> | null = null;

function getSharedHighlighter() {
  if (sharedHighlighter) return Promise.resolve(sharedHighlighter);
  if (!sharedHighlighterPromise) {
    sharedHighlighterPromise = getHighlighter({
      themes: ["github-dark"],
      langs: ["javascript", "typescript", "python", "java", "go", "rust"],
    }).then((h) => {
      sharedHighlighter = h;
      return h;
    });
  }
  return sharedHighlighterPromise;
}

export function ShikiPreview({ code, language }: ShikiPreviewProps) {
  const [html, setHtml] = React.useState<string>("");

  React.useEffect(() => {
    let active = true;
    const load = async () => {
      const highlighter = await getSharedHighlighter();
      const lang = langMap[language] || "typescript";
      const snippet = code.split("\n").slice(0, 12).join("\n");
      const htmlContent = highlighter.codeToHtml(snippet || "// no preview", { lang, themes: { light: "github-dark", dark: "github-dark" } });
      if (active) setHtml(htmlContent);
    };
    load();
    return () => {
      active = false;
    };
  }, [code, language]);

  return (
    <div className="rounded-md border bg-[#1e1e1e] p-3 text-xs text-white [&_pre]:m-0 [&_pre]:bg-transparent [&_pre]:!p-0 [&_pre]:inline [&_code]:font-mono [&_code]:text-xs" dangerouslySetInnerHTML={{ __html: html }} />
  );
}
