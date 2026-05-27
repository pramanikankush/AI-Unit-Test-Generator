import { FunctionMetadata } from "../../types";

interface PythonParseResult {
  functions: FunctionMetadata[];
  classes: string[];
  interfaces: string[];
  exports: string[];
  dependencies: string[];
}

export function parsePython(code: string): PythonParseResult {
  const lines = code.split("\n");
  const functions: FunctionMetadata[] = [];
  const classes: string[] = [];
  const dependencies: string[] = [];
  let currentClass: string | undefined = undefined;
  let currentIndent = -1;

  lines.forEach((line) => {
    const indent = line.search(/\S/);
    if (indent === -1) return;

    const importMatch = line.match(/^\s*(import|from)\s+([\w.]+)/);
    if (importMatch && !dependencies.includes(importMatch[2])) dependencies.push(importMatch[2]);

    const classMatch = line.match(/^\s*class\s+(\w+)/);
    if (classMatch) {
      currentClass = classMatch[1];
      classes.push(classMatch[1]);
      currentIndent = indent;
      return;
    }

    if (currentClass && indent <= currentIndent) {
      currentClass = undefined;
      currentIndent = -1;
    }

    const defMatch = line.match(/^\s*(async\s+)?def\s+(\w+)\s*\(([^)]*)\)\s*(?:->\s*([^:]+))?:/);
    if (defMatch) {
      const isAsync = Boolean(defMatch[1]);
      const name = defMatch[2];
      const params = defMatch[3]
        .split(",")
        .map((p) => p.trim())
        .filter((p) => p && p !== "self")
        .map((p) => {
          const [paramName, paramType] = p.split(":").map((t) => t.trim());
          return { name: paramName, type: paramType };
        });
      const returnType = defMatch[4]?.trim();
      functions.push({
        name,
        params,
        returnType,
        isAsync,
        isExported: !currentClass,
        className: currentClass,
        kind: currentClass ? "method" : "function",
      });
    }
  });

  const exports = functions.filter((fn) => fn.isExported).map((fn) => fn.name);
  return { functions, classes, interfaces: [], exports, dependencies };
}
