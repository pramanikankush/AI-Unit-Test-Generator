export function detectDependencies(code: string, language: string): string[] {
  const deps: string[] = [];
  const pushDep = (name: string) => {
    if (name && !deps.includes(name)) deps.push(name);
  };

  if (language === "javascript" || language === "typescript") {
    const importRegex = /import\s+.*?from\s+["'`](.*?)["'`]/g;
    const requireRegex = /require\(["'`](.*?)["'`]\)/g;
    let match: RegExpExecArray | null;
    while ((match = importRegex.exec(code)) !== null) pushDep(match[1]);
    while ((match = requireRegex.exec(code)) !== null) pushDep(match[1]);
  }

  if (language === "python") {
    const importRegex = /^\s*import\s+(\w+)/gm;
    const fromRegex = /^\s*from\s+(\w+)\s+import/gm;
    let match: RegExpExecArray | null;
    while ((match = importRegex.exec(code)) !== null) pushDep(match[1]);
    while ((match = fromRegex.exec(code)) !== null) pushDep(match[1]);
  }

  if (language === "java") {
    const importRegex = /^\s*import\s+([\w.]+);/gm;
    let match: RegExpExecArray | null;
    while ((match = importRegex.exec(code)) !== null) pushDep(match[1]);
  }

  if (language === "go") {
    const blockMatch = code.match(/import\s*\(([\s\S]*?)\)/);
    if (blockMatch) {
      const inner = blockMatch[1];
      const depRegex = /"([^"]+)"/g;
      let m: RegExpExecArray | null;
      while ((m = depRegex.exec(inner)) !== null) pushDep(m[1]);
    }
    const singleRegex = /^\s*import\s+"([^"]+)"/gm;
    let m: RegExpExecArray | null;
    while ((m = singleRegex.exec(code)) !== null) pushDep(m[1]);
  }

  if (language === "rust") {
    const useRegex = /^\s*use\s+([\w:]+)/gm;
    let m: RegExpExecArray | null;
    while ((m = useRegex.exec(code)) !== null) pushDep(m[1]);
  }

  return deps;
}
