import { Language } from "../../types";

const extensionMap: Record<string, Language> = {
  js: "javascript",
  jsx: "javascript",
  ts: "typescript",
  tsx: "typescript",
  py: "python",
  java: "java",
  go: "go",
  rs: "rust",
};

export function detectLanguageFromFilename(fileName?: string): Language | null {
  if (!fileName) return null;
  const parts = fileName.toLowerCase().split(".");
  const ext = parts[parts.length - 1];
  return extensionMap[ext] ?? null;
}

export function detectLanguageFromContent(content: string): Language {
  const text = content.trim();
  const checks: Array<{ lang: Language; score: number }> = [];

  const pushScore = (lang: Language, score: number) => checks.push({ lang, score });

  if (/^\s*package\s+main\b/m.test(text) || /\bfunc\s+\w+\s*\(/.test(text)) {
    pushScore("go", 3);
  }

  if (/^\s*def\s+\w+\s*\(/m.test(text) || (/\bimport\s+\w+/m.test(text) && /:\s*$/m.test(text))) {
    pushScore("python", 3);
  }

  if (/\bpublic\s+class\s+\w+/m.test(text) || /\bimport\s+java\./m.test(text)) {
    pushScore("java", 3);
  }

  if (/\bimpl\s+\w+\b/.test(text) || /\bpub\s+fn\s+\w+\s*\(/.test(text) || /\bfn\s+\w+\s*\(/.test(text)) {
    pushScore("rust", 3);
  }

  if (/\binterface\s+\w+/.test(text) || /:\s*\w+/.test(text) || /<\w+>/.test(text)) {
    pushScore("typescript", 2);
  }

  if (/\bexport\s+/.test(text) || /\bmodule\.exports\b/.test(text) || /\brequire\(/.test(text)) {
    pushScore("javascript", 1);
  }

  if (checks.length === 0) return "javascript";

  checks.sort((a, b) => b.score - a.score);
  return checks[0].lang;
}

export function detectLanguage(content: string, fileName?: string): Language {
  const fromFile = detectLanguageFromFilename(fileName);
  if (fromFile) return fromFile;
  return detectLanguageFromContent(content);
}
