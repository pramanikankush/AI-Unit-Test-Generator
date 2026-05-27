import { FileMetadata, Framework, GeneratorOptions, Language, GenerationMode } from "../../types";
import { buildMockHints } from "./mockHints";

const frameworkToLabel: Record<Framework, string> = {
  jest: "Jest",
  vitest: "Vitest",
  pytest: "PyTest",
  junit5: "JUnit 5",
  "go-test": "Go testing",
  "cargo-test": "Cargo test",
};

const modeInstructions: Record<GenerationMode, string> = {
  minimal: `Generate ONLY the essential test functions. No describe blocks, no beforeEach. One assertion per test. Maximum 3 tests per function. No mocks. No edge cases beyond basic error handling. Keep output under 40 lines.`,
  standard: `Generate well-structured tests with describe blocks per function. Cover: happy path, typical edge cases, and basic error cases. Use beforeEach for shared setup. One to two assertions per test. 4-8 tests per function.`,
  comprehensive: `Generate thorough tests with describe/context blocks. Cover: happy path, edge cases, error cases, boundary values, null/undefined inputs, type errors, async handling. Use mocks for all external dependencies. Include beforeEach/afterEach. Multiple assertions per test. 8-15 tests per function. Add edge case comments.`,
};

export function buildPrompt(
  code: string,
  language: Language,
  framework: Framework,
  metadata: FileMetadata,
  options: GeneratorOptions,
  mode: GenerationMode = "standard"
): string {
  const label = frameworkToLabel[framework];
  const coverage = options.coverageTarget;

  return `You are a precise test generator. Generate tests for the provided code only. Do not fabricate imports or services not present.

Target language: ${language}
Test framework: ${label}
Coverage target: ${coverage}%
Include mocks: ${options.includeMocks}
Include integration tests: ${options.includeIntegration}

Mode: ${mode.toUpperCase()}
${modeInstructions[mode]}

Output rules:
- Return only the test file with imports
- No confidence comments
- No placeholder comments
- Only test what is in the provided code
- Use the framework's native assertion style

Detected exports:
${metadata.exports.length ? metadata.exports.join(", ") : "none"}

Detected dependencies:
${metadata.dependencies.length ? metadata.dependencies.join(", ") : "none"}

${buildMockHints(metadata.dependencies)}

Source code:
${code}`;
}
