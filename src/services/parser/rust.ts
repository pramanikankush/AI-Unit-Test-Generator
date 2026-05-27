import { FunctionMetadata } from "../../types";

interface RustParseResult {
  functions: FunctionMetadata[];
  classes: string[];
  interfaces: string[];
  exports: string[];
  dependencies: string[];
}

export function parseRust(code: string): RustParseResult {
  const functions: FunctionMetadata[] = [];
  const dependencies: string[] = [];

  const useRegex = /^\s*use\s+([\w:]+);/gm;
  let match: RegExpExecArray | null;
  while ((match = useRegex.exec(code)) !== null) {
    if (!dependencies.includes(match[1])) dependencies.push(match[1]);
  }

  const fnRegex = /^\s*(pub\s+)?fn\s+(\w+)\s*\(([^)]*)\)\s*(?:->\s*([^\s{]+))?\s*\{/gm;
  while ((match = fnRegex.exec(code)) !== null) {
    const name = match[2];
    const params = match[3]
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => {
        const [paramName, paramType] = p.split(":").map((t) => t.trim());
        return { name: paramName, type: paramType };
      });
    functions.push({
      name,
      params,
      returnType: match[4] ?? undefined,
      isAsync: false,
      isExported: Boolean(match[1]),
      kind: "function",
    });
  }

  const exports = functions.filter((fn) => fn.isExported).map((fn) => fn.name);
  return { functions, classes: [], interfaces: [], exports, dependencies };
}
