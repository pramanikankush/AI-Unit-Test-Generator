import { FunctionMetadata } from "../../types";

interface FallbackParseResult {
  functions: FunctionMetadata[];
  classes: string[];
  interfaces: string[];
  exports: string[];
  dependencies: string[];
}

const jsFuncRegex = /\bfunction\s+(\w+)\s*\(([^)]*)\)/g;
const arrowFuncRegex = /\bconst\s+(\w+)\s*=\s*\(([^)]*)\)\s*=>/g;
const exportFuncRegex = /\bexport\s+function\s+(\w+)\s*\(([^)]*)\)/g;

const parseParams = (raw: string) =>
  raw
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => ({ name: p }));

export function parseFallback(code: string): FallbackParseResult {
  const functions: FunctionMetadata[] = [];
  const exports: string[] = [];
  const classes: string[] = [];

  let match: RegExpExecArray | null;

  while ((match = jsFuncRegex.exec(code)) !== null) {
    functions.push({
      name: match[1],
      params: parseParams(match[2]),
      isAsync: false,
      isExported: false,
      kind: "function",
    });
  }

  while ((match = arrowFuncRegex.exec(code)) !== null) {
    functions.push({
      name: match[1],
      params: parseParams(match[2]),
      isAsync: false,
      isExported: false,
      kind: "function",
    });
  }

  while ((match = exportFuncRegex.exec(code)) !== null) {
    exports.push(match[1]);
  }

  return { functions, classes, interfaces: [], exports, dependencies: [] };
}
