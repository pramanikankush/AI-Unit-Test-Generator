import { FileMetadata, Language } from "../../types";
import { detectDependencies } from "./dependencies";
import { parseFallback } from "./fallback";
import { parseBabel } from "./babel";
import { parsePython } from "./python";
import { parseJava } from "./java";
import { parseGo } from "./go";
import { parseRust } from "./rust";

export function analyzeFile(sourceCode: string, language: Language): FileMetadata {
  if (!sourceCode.trim()) {
    return {
      language,
      functions: [],
      interfaces: [],
      classes: [],
      exports: [],
      dependencies: [],
    };
  }

  const deps = detectDependencies(sourceCode, language);

  try {
    switch (language) {
      case "javascript":
        return { language, ...parseBabel(sourceCode, false), dependencies: deps };
      case "typescript":
        return { language, ...parseBabel(sourceCode, true), dependencies: deps };
      case "python":
        return { language, ...parsePython(sourceCode), dependencies: deps };
      case "java":
        return { language, ...parseJava(sourceCode), dependencies: deps };
      case "go":
        return { language, ...parseGo(sourceCode), dependencies: deps };
      case "rust":
        return { language, ...parseRust(sourceCode), dependencies: deps };
      default:
        return { language, ...parseBabel(sourceCode, false), dependencies: deps };
    }
  } catch {
    return { language, ...parseFallback(sourceCode), dependencies: deps };
  }
}
