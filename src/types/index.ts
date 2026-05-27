export type Language = "javascript" | "typescript" | "python" | "java" | "go" | "rust";

export type Framework = "jest" | "vitest" | "pytest" | "junit5" | "go-test" | "cargo-test";

export type GenerationMode = "minimal" | "standard" | "comprehensive";

export interface FunctionParam {
  name: string;
  type?: string;
}

export interface FunctionMetadata {
  name: string;
  params: FunctionParam[];
  returnType?: string;
  isAsync: boolean;
  isExported: boolean;
  className?: string;
  kind?: "function" | "method" | "constructor";
  throws?: boolean;
}

export interface FileMetadata {
  language: Language;
  functions: FunctionMetadata[];
  interfaces: string[];
  classes: string[];
  exports: string[];
  dependencies: string[];
}

export interface GeneratorOptions {
  coverageTarget: 60 | 80 | 100;
  includeMocks: boolean;
  includeIntegration: boolean;
  includePerformance: boolean;
  customSeeds: string;
  importPathResolver: string;
}

export interface TestNode {
  id: string;
  type: "describe" | "test";
  label: string;
  children?: TestNode[];
  confidence?: number;
  status?: "pending" | "pass" | "fail";
}

export interface HistoryItem {
  id: string;
  source: string;
  output: string;
  language: Language;
  framework: Framework;
  mode: GenerationMode;
  timestamp: number;
  fileName: string | null;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  code: string;
  fileName: string;
  language: Language;
}
