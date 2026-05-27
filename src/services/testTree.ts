import { TestNode } from "../types";

export function parseTestTree(code: string): TestNode[] {
  const lines = code.split("\n");
  const nodes: TestNode[] = [];
  const stack: Array<{ node: TestNode; depth: number }> = [];
  let depth = 0;
  let index = 0;
  const isPython = !code.includes("{") && (code.includes("def ") || code.includes("import pytest"));

  const countBraces = (line: string) => {
    const open = (line.match(/\{/g) || []).length;
    const close = (line.match(/\}/g) || []).length;
    return { open, close };
  };

  const extractLabel = (line: string) => {
    const match = line.match(/\(\s*["'`](.*?)["'`]/);
    return match ? match[1] : "Unnamed";
  };

  const extractConfidence = (line: string, next?: string) => {
    const target = `${line}\n${next ?? ""}`;
    const match = target.match(/confidence\s*[:=]\s*(\d{1,3})/i);
    if (!match) return undefined;
    const val = Number(match[1]);
    if (Number.isNaN(val)) return undefined;
    return Math.max(0, Math.min(100, val));
  };

  const pushNode = (node: TestNode) => {
    if (stack.length) {
      stack[stack.length - 1].node.children?.push(node);
    } else {
      nodes.push(node);
    }
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    const indent = line.search(/\S/);

    if (isPython && indent !== -1) {
      depth = indent;
    }

    const isDescribe = /^describe\s*\(/.test(trimmed);
    const isTest = /^(it|test)\s*\(/.test(trimmed);

    if (isDescribe) {
      const node: TestNode = {
        id: `describe-${index++}`,
        type: "describe",
        label: extractLabel(trimmed),
        children: [],
      };
      pushNode(node);
      const { open, close } = countBraces(line);
      const nextDepth = depth + open - close;
      stack.push({ node, depth: nextDepth });
      depth = nextDepth;
    } else if (isTest) {
      const node: TestNode = {
        id: `test-${index++}`,
        type: "test",
        label: extractLabel(trimmed),
        confidence: extractConfidence(trimmed, lines[idx + 1]),
      };
      pushNode(node);
      const { open, close } = countBraces(line);
      depth += open - close;
    }

    // PyTest
    const pyClass = trimmed.match(/^class\s+(Test\w+).*:/);
    if (pyClass) {
      const classIndent = indent !== -1 ? indent : 0;
      while (stack.length && stack[stack.length - 1].depth >= classIndent) {
        stack.pop();
      }
      const node: TestNode = { id: `describe-${index++}`, type: "describe", label: pyClass[1], children: [] };
      pushNode(node);
      stack.push({ node, depth: classIndent });
    }
    const pyTest = trimmed.match(/^def\s+(test_\w+)\s*\(/);
    if (pyTest) {
      const node: TestNode = { id: `test-${index++}`, type: "test", label: pyTest[1] };
      pushNode(node);
    }

    // JUnit
    if (/^@Test|^@ParameterizedTest/.test(trimmed)) {
      const methodLine = lines[idx + 1] || "";
      const methodMatch = methodLine.match(/void\s+(\w+)\s*\(/);
      if (methodMatch) {
        const node: TestNode = { id: `test-${index++}`, type: "test", label: methodMatch[1] };
        pushNode(node);
      }
    }

    // Go testing
    const goTest = trimmed.match(/^func\s+(Test\w+)\s*\(/);
    if (goTest) {
      const node: TestNode = { id: `test-${index++}`, type: "test", label: goTest[1] };
      pushNode(node);
    }

    // Rust tests
    if (/^#\[test\]/.test(trimmed)) {
      const fnLine = lines[idx + 1] || "";
      const fnMatch = fnLine.match(/^fn\s+(test_\w+)\s*\(/);
      if (fnMatch) {
        const node: TestNode = { id: `test-${index++}`, type: "test", label: fnMatch[1] };
        pushNode(node);
      }
    }

    while (stack.length && depth < stack[stack.length - 1].depth) {
      stack.pop();
    }
  });

  return nodes;
}
