export function estimateBranchCoverage(code: string, testCode: string): number {
  if (!code.trim() || !testCode.trim()) return 0;

  const branchPattern = /\b(if|else if|switch|case|for|while|catch|try)\b|\b(case \w+)\b|&&|\|\|/g;
  const complexityMatches = code.match(branchPattern);
  const complexity = complexityMatches ? complexityMatches.length : 1;

  const assertionPattern = /expect\(|assert\s*\(|assert\.|assertEqual|assertThat|should\.|\.toHave|\.toBe|\.toEqual|\.toMatch|\.toContain|\.toBeTruthy|\.toBeFalsy|\.toBeNull|\.toBeDefined|\.toBeUndefined|\.toThrow|assert_\w+\s*\(|self\.assert|assertTrue|assertFalse|assertThrows/g;
  const assertionMatches = testCode.match(assertionPattern);
  const assertions = assertionMatches ? assertionMatches.length : 0;

  const describePattern = /describe\(|context\(/g;
  const describeMatches = testCode.match(describePattern);
  const describeCount = describeMatches ? describeMatches.length : 0;

  const testPattern = /it\(|test\(/g;
  const testMatches = testCode.match(testPattern);
  const testCount = testMatches ? testMatches.length : 0;

  const hasEdgeCases = /null|undefined|empty|invalid|error|throws|edge|boundary|exception|max|min|overflow/i.test(testCode);
  const edgeCaseBonus = hasEdgeCases && testCount >= 2 ? 10 : 0;

  const hasDescribes = describeCount > 0;

  const structureScore = hasDescribes ? 15 : 5;
  const assertionScore = Math.min(60, Math.round((assertions / Math.max(complexity, 1)) * 60));
  const testCountScore = Math.min(20, testCount * 4);
  const raw = assertionScore + structureScore + testCountScore + edgeCaseBonus;

  return Math.max(0, Math.min(100, raw));
}

export function calculateConfidence(sourceCode: string, testCode: string): number {
  if (!sourceCode.trim() || !testCode.trim()) return 0;

  const codeLength = sourceCode.trim().split("\n").length;
  const testLength = testCode.trim().split("\n").length;

  if (testLength < 3) return 0;

  const coverage = estimateBranchCoverage(sourceCode, testCode);

  const testToCodeRatio = Math.min(1, testLength / Math.max(codeLength, 1));
  const ratioScore = Math.round(testToCodeRatio * 30);

  const hasStructure = /describe\(|context\(/g.test(testCode) ? 15 : 0;
  const hasAssertions = /expect\(|assert|\.toHave|\.toBe|\.toEqual/.test(testCode) ? 25 : 0;
  const hasMocks = /mock|stub|spy|fake/i.test(testCode) ? 10 : 0;
  const hasEdgeCases = /edge|boundary|null|undefined|invalid|error|throws/i.test(testCode) ? 10 : 0;
  const hasAsyncTest = /async|await|done\s*\(/.test(testCode) ? 5 : 0;
  const hasSetup = /beforeEach|beforeAll|setup|setUp/i.test(testCode) ? 5 : 0;

  const raw = ratioScore + hasStructure + hasAssertions + hasMocks + hasEdgeCases + hasAsyncTest + hasSetup;
  return Math.max(0, Math.min(100, Math.round((raw + coverage) / 2)));
}
