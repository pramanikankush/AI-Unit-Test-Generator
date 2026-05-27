import { FunctionMetadata } from "../../types";

interface JavaParseResult {
  functions: FunctionMetadata[];
  classes: string[];
  interfaces: string[];
  exports: string[];
  dependencies: string[];
}

export function parseJava(code: string): JavaParseResult {
  const functions: FunctionMetadata[] = [];
  const classes: string[] = [];
  const dependencies: string[] = [];

  const classRegex = /\b(class|interface)\s+(\w+)/g;
  const importRegex = /^\s*import\s+([\w.]+);/gm;
  const methodRegex = /(?:public|protected|private)?\s*(static\s+)?([\w<>[\]]+)\s+(\w+)\s*\(([^)]*)\)\s*(?:throws\s+[\w,\s]+)?\s*\{/g;

  let currentClass = "";
  let match: RegExpExecArray | null;

  while ((match = classRegex.exec(code)) !== null) {
    if (!classes.includes(match[2])) classes.push(match[2]);
  }

  while ((match = importRegex.exec(code)) !== null) {
    if (!dependencies.includes(match[1])) dependencies.push(match[1]);
  }

  const lines = code.split("\n");
  lines.forEach((line) => {
    const classMatch = line.match(/\b(class|interface)\s+(\w+)/);
    if (classMatch) currentClass = classMatch[2];
  });

  while ((match = methodRegex.exec(code)) !== null) {
    const returnType = match[2];
    const name = match[3];
    if (["if", "for", "while", "switch"].includes(name)) continue;
    const params = match[4]
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => {
        const parts = p.split(/\s+/);
        return { name: parts[parts.length - 1], type: parts.slice(0, -1).join(" ") };
      });
    functions.push({
      name,
      params,
      returnType,
      isAsync: false,
      isExported: true,
      className: currentClass || undefined,
      kind: "method",
      throws: /throws\s+/.test(match[0]),
    });
  }

  return { functions, classes, interfaces: [], exports: classes.slice(), dependencies };
}
