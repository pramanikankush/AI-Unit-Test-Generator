import { FunctionMetadata } from "../../types";

interface GoParseResult {
  functions: FunctionMetadata[];
  classes: string[];
  interfaces: string[];
  exports: string[];
  dependencies: string[];
}

export function parseGo(code: string): GoParseResult {
  const functions: FunctionMetadata[] = [];
  const dependencies: string[] = [];

  const importRegex = /^\s*import\s+(\(|".*"|[\w./"]+)/gm;
  let match: RegExpExecArray | null;

  while ((match = importRegex.exec(code)) !== null) {
    if (match[1] === "(") continue;
    const moduleName = match[1].replace(/"/g, "");
    if (moduleName && !dependencies.includes(moduleName)) dependencies.push(moduleName);
  }

  const funcRegex = /^\s*func\s+(\([^)]*\)\s*)?(\w+)\s*\(([^)]*)\)\s*(\w+|\(.*\))?\s*\{/gm;
  while ((match = funcRegex.exec(code)) !== null) {
    const name = match[2];
    const params = match[3]
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => {
        const parts = p.split(/\s+/);
        return { name: parts[0], type: parts[1] };
      });

    functions.push({
      name,
      params,
      returnType: match[4] ?? undefined,
      isAsync: false,
      isExported: /^[A-Z]/.test(name),
      kind: match[1] ? "method" : "function",
    });
  }

  const exports = functions.filter((fn) => fn.isExported).map((fn) => fn.name);
  return { functions, classes: [], interfaces: [], exports, dependencies };
}
