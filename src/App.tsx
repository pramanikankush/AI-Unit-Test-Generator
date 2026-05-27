import * as React from "react";
import { TopNav } from "./components/TopNav";
import { SplitPane } from "./components/SplitPane";
import { EditorPanel } from "./components/EditorPanel";
import { ConfigurationPanel } from "./components/ConfigurationPanel";
import { ResultsPanel } from "./components/ResultsPanel";
import { TestRunnerTree } from "./components/TestRunnerTree";
import { ToastContainer } from "./components/ui/Toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./components/ui/Dialog";
import { Button } from "./components/ui/Button";
import { detectLanguage } from "./services/parser/detect";
import { analyzeFile } from "./services/parser";
import { buildPrompt } from "./services/ai/prompts";
import { streamGemini } from "./services/ai/gemini";
import { parseTestTree } from "./services/testTree";
import { downloadFile } from "./services/export/file";
import { createGist } from "./services/export/gist";
import { estimateBranchCoverage, calculateConfidence } from "./services/analysis/branchCoverage";
import { Framework, GeneratorOptions, TestNode, HistoryItem, Template, GenerationMode, Language } from "./types";
import { showToast } from "./lib/toast";

const HISTORY_KEY = "testgen_history";

function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(items: HistoryItem[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
  } catch {
    // localStorage unavailable
  }
}

const TEMPLATES: Template[] = [
  {
    id: "calc",
    name: "Calculator",
    description: "Basic arithmetic with edge cases",
    code: `export function add(a: number, b: number): number {
  return a + b;
}

export function divide(a: number, b: number): number {
  if (b === 0) throw new Error("Division by zero");
  return a / b;
}`,
    fileName: "calc.ts",
    language: "typescript",
  },
  {
    id: "user-validation",
    name: "User Validation",
    description: "User input validation logic",
    code: `export interface User {
  name: string;
  email: string;
  age: number;
}

export function validateUser(user: User): string[] {
  const errors: string[] = [];
  if (!user.name || user.name.trim().length === 0) {
    errors.push("Name is required");
  }
  if (!user.email || !user.email.includes("@")) {
    errors.push("Valid email is required");
  }
  if (user.age < 0 || user.age > 150) {
    errors.push("Age must be between 0 and 150");
  }
  return errors;
}`,
    fileName: "validation.ts",
    language: "typescript",
  },
  {
    id: "fetch-data",
    name: "Data Fetcher",
    description: "Async data fetching with error handling",
    code: `export async function fetchData(url: string): Promise<unknown> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(\`HTTP \${response.status}\`);
  }
  return response.json();
}

export function processItems<T>(items: T[]): T[] {
  return items.filter(Boolean);
}`,
    fileName: "api.ts",
    language: "typescript",
  },
  {
    id: "python-math",
    name: "Python Utils",
    description: "Python math utilities",
    code: `def factorial(n: int) -> int:
    if n < 0:
        raise ValueError("Negative input")
    if n == 0:
        return 1
    return n * factorial(n - 1)

def is_prime(n: int) -> bool:
    if n < 2:
        return False
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return False
    return True`,
    fileName: "math_utils.py",
    language: "python",
  },
];

export default function App() {
  const [language, setLanguage] = React.useState<Language>("typescript");
  const [framework, setFramework] = React.useState<Framework>("jest");
  const [mode, setMode] = React.useState<GenerationMode>("standard");
  const [source, setSource] = React.useState("");
  const [output, setOutput] = React.useState("");
  const [testNodes, setTestNodes] = React.useState<TestNode[]>([]);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [confidence, setConfidence] = React.useState(0);
  const [coverageEstimate, setCoverageEstimate] = React.useState(0);
  const [fileName, setFileName] = React.useState<string | null>(null);
  const [history, setHistory] = React.useState<HistoryItem[]>(loadHistory);
  const [showHistory, setShowHistory] = React.useState(false);
  const [showDocs, setShowDocs] = React.useState(false);
  const [showSettings, setShowSettings] = React.useState(false);
  const [showTemplates, setShowTemplates] = React.useState(false);
  const [showPaste, setShowPaste] = React.useState(false);
  const [pasteContent, setPasteContent] = React.useState("");
  const [gistToken, setGistToken] = React.useState("");
  const [showGistDialog, setShowGistDialog] = React.useState(false);
  const [apiKey, setApiKey] = React.useState(() => import.meta.env.VITE_GEMINI_API_KEY || "");

  const [options, setOptions] = React.useState<GeneratorOptions>({
    coverageTarget: 80,
    includeMocks: true,
    includeIntegration: false,
    includePerformance: false,
    customSeeds: "",
    importPathResolver: "",
  });

  const onNewGeneration = () => {
    setSource("");
    setOutput("");
    setTestNodes([]);
    setConfidence(0);
    setCoverageEstimate(0);
    setFileName(null);
    setLanguage("typescript");
    setFramework("jest");
    setMode("standard");
    setOptions({
      coverageTarget: 80,
      includeMocks: true,
      includeIntegration: false,
      includePerformance: false,
      customSeeds: "",
      importPathResolver: "",
    });
    showToast("Editor cleared", "info");
  };

  const onGenerate = () => {
    if (!source.trim()) {
      showToast("No source code to generate tests from", "error");
      return;
    }

    if (!apiKey) {
      showToast("Missing Gemini API key. Add it in Settings or .env", "error");
      return;
    }

    const lang = detectLanguage(source, fileName ?? undefined);
    setLanguage(lang);
    const metadata = analyzeFile(source, lang);
    const prompt = buildPrompt(source, lang, framework, metadata, options, mode);

    setIsGenerating(true);
    setOutput("");
    setConfidence(0);
    setCoverageEstimate(0);
    setTestNodes([]);

    let streamed = "";
    streamGemini(prompt, apiKey, {
      onToken: (token: string) => {
        streamed += token;
        setOutput(streamed);
      },
      onComplete: () => {
        setIsGenerating(false);
        setTestNodes(parseTestTree(streamed));
        setCoverageEstimate(estimateBranchCoverage(source, streamed));
        setConfidence(calculateConfidence(source, streamed));
        const entry: HistoryItem = {
          id: `gen-${Date.now()}`,
          source,
          output: streamed,
          language: lang,
          framework,
          mode,
          timestamp: Date.now(),
          fileName,
        };
        const updated = [entry, ...history].slice(0, 50);
        setHistory(updated);
        saveHistory(updated);
        showToast("Tests generated successfully", "success");
      },
      onError: (err: string) => {
        setIsGenerating(false);
        const msg = `// Error: ${err}`;
        setOutput(msg);
        showToast(`Generation failed: ${err}`, "error");
      },
    });
  };

  const onFileUpload = async () => {
    try {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".js,.ts,.tsx,.py,.java,.go,.rs";
      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) return;
        const text = await file.text();
        setSource(text);
        setFileName(file.name);
        setLanguage(detectLanguage(text, file.name));
        showToast(`Loaded ${file.name}`, "success");
      };
      input.click();
    } catch {
      showToast("File upload cancelled", "info");
    }
  };

  const onPasteSubmit = () => {
    if (!pasteContent.trim()) return;
    setSource(pasteContent);
    setFileName("pasted.ts");
    setLanguage(detectLanguage(pasteContent, "pasted.ts"));
    setShowPaste(false);
    setPasteContent("");
    showToast("Code pasted", "success");
  };

  const onCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    showToast("Copied to clipboard", "success");
  };

  const onDownload = async () => {
    if (!output) return;
    let extension = ".test.ts";
    if (language === "javascript") extension = ".test.js";
    if (language === "python") extension = "_test.py";
    if (language === "java") extension = "Test.java";
    if (language === "go") extension = "_test.go";
    if (language === "rust") extension = "_test.rs";
    const base = fileName ? fileName.replace(/\.[^.]+$/, "") : "generated";
    const resolvedName = language === "java" ? "Test.java" : `${base}${extension}`;
    await downloadFile(output, resolvedName);
    showToast(`Downloaded as ${resolvedName}`, "success");
  };

  const onCreateGist = () => {
    if (!output) return;
    setShowGistDialog(true);
    setGistToken(apiKey || "");
  };

  const onSubmitGist = async () => {
    if (!gistToken.trim()) {
      showToast("GitHub token is required", "error");
      return;
    }
    try {
      const fName = fileName ? fileName.replace(/\.[^.]+$/, "") + ".test" + "." + (language === "python" ? "py" : "ts") : "generated.test.ts";
      const link = await createGist(fName, output, gistToken.trim());
      setShowGistDialog(false);
      showToast("Gist created", "success");
      window.open(link, "_blank");
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      showToast(`Gist error: ${msg}`, "error");
    }
  };

  const onLoadHistory = (item: HistoryItem) => {
    setSource(item.source);
    setOutput(item.output);
    setLanguage(item.language);
    setFramework(item.framework);
    setMode(item.mode);
    setFileName(item.fileName);
    setCoverageEstimate(estimateBranchCoverage(item.source, item.output));
    setConfidence(calculateConfidence(item.source, item.output));
    setTestNodes(parseTestTree(item.output));
    setShowHistory(false);
    showToast("Loaded from history", "info");
  };

  const onLoadTemplate = (template: Template) => {
    setSource(template.code);
    setFileName(template.fileName);
    setLanguage(template.language);
    setShowTemplates(false);
    if (template.language === "python") setFramework("pytest");
    else setFramework("jest");
    showToast(`Loaded template: ${template.name}`, "info");
  };

  const onClearHistory = () => {
    setHistory([]);
    saveHistory([]);
    showToast("History cleared", "info");
  };

  const onSaveApiKey = (key: string) => {
    setApiKey(key);
    showToast("API key saved for this session", "success");
  };

  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !isGenerating) {
        e.preventDefault();
        onGenerate();
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === "n" || e.key === "N")) {
        e.preventDefault();
        onNewGeneration();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  return (
    <div className="flex h-screen w-full flex-col bg-background text-foreground overflow-hidden">
      <TopNav
        onNewGeneration={onNewGeneration}
        onShowHistory={() => setShowHistory(true)}
        onShowTemplates={() => setShowTemplates(true)}
        onShowDocs={() => setShowDocs(true)}
        onShowSettings={() => setShowSettings(true)}
        hasHistory={history.length > 0}
      />

      <main className="flex-1 overflow-hidden">
        <SplitPane
          left={
            <div className="flex h-full flex-col border-r border-border">
              <div className="flex-1 overflow-hidden">
                <EditorPanel
                  title={fileName || "Source Code"}
                  value={source}
                  language={language}
                  onChange={setSource}
                  onFileUpload={onFileUpload}
                  onPasteExample={() => setShowPaste(true)}
                />
              </div>
              <ConfigurationPanel
                framework={framework}
                options={options}
                mode={mode}
                isGenerating={isGenerating}
                onFrameworkChange={setFramework}
                onModeChange={setMode}
                onOptionsChange={setOptions}
                onGenerate={onGenerate}
                hasSource={source.trim().length > 0}
              />
            </div>
          }
          right={
            <div className="flex h-full flex-col">
              <div className="flex-1 overflow-hidden">
                <ResultsPanel
                  output={output}
                  language={language}
                  isGenerating={isGenerating}
                  confidence={confidence}
                  coverageEstimate={coverageEstimate}
                  onCopy={onCopy}
                  onDownload={onDownload}
                  onCreateGist={onCreateGist}
                />
              </div>
              {testNodes.length > 0 && (
                <div className="h-48 lg:h-64 border-t border-border overflow-auto bg-card">
                  <div className="px-4 py-2 text-sm font-semibold border-b bg-muted/30 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    Test Structure
                  </div>
                  <TestRunnerTree nodes={testNodes} code={output} language={language} />
                </div>
              )}
            </div>
          }
        />
      </main>

      <ToastContainer />

      {/* History Dialog */}
      <Dialog open={showHistory} onOpenChange={setShowHistory}>
        <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Generation History</DialogTitle>
            <DialogDescription>Previously generated tests from this session.</DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-auto space-y-2 -mx-6 px-6">
            {history.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No generations yet. Create your first test!</p>
            ) : (
              history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onLoadHistory(item)}
                  className="w-full text-left p-3 rounded-lg border bg-card hover:bg-accent transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{item.fileName || "Untitled"}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(item.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="px-1.5 py-0.5 rounded bg-muted">{item.language}</span>
                    <span className="px-1.5 py-0.5 rounded bg-muted">{item.framework}</span>
                    <span className="px-1.5 py-0.5 rounded bg-muted capitalize">{item.mode}</span>
                    <span className="ml-auto">{item.source.length} chars</span>
                  </div>
                </button>
              ))
            )}
          </div>
          {history.length > 0 && (
            <div className="pt-2 border-t -mx-6 px-6 flex justify-end">
              <Button variant="outline" size="sm" onClick={onClearHistory}>Clear History</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Templates Dialog */}
      <Dialog open={showTemplates} onOpenChange={setShowTemplates}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Templates</DialogTitle>
            <DialogDescription>Start with a pre-written code example.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                onClick={() => onLoadTemplate(t)}
                className="w-full text-left p-3 rounded-lg border bg-card hover:bg-accent transition-colors"
              >
                <div className="font-medium text-sm">{t.name}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{t.description}</div>
                <div className="flex gap-2 mt-1.5">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted">{t.language}</span>
                </div>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Docs Dialog */}
      <Dialog open={showDocs} onOpenChange={setShowDocs}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Documentation</DialogTitle>
            <DialogDescription>How to use TestGen AI.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 text-sm">
            <div>
              <h4 className="font-semibold mb-1">Workflow</h4>
              <ol className="list-decimal list-inside text-muted-foreground space-y-1">
                <li>Paste or upload source code in the left panel</li>
                <li>Select test framework and generation mode</li>
                <li>Configure coverage target and options</li>
                <li>Click Generate Tests</li>
                <li>Copy, download, or create a Gist from the result</li>
              </ol>
            </div>
            <div>
              <h4 className="font-semibold mb-1">Generation Modes</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li><strong className="text-foreground">Minimal:</strong> Essential tests only, no describe blocks</li>
                <li><strong className="text-foreground">Standard:</strong> Well-structured tests with describe blocks</li>
                <li><strong className="text-foreground">Comprehensive:</strong> Full coverage with edge cases and mocks</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-1">Keyboard Shortcuts</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li><kbd className="px-1.5 py-0.5 rounded border text-xs">Ctrl+Enter</kbd> Generate tests</li>
                <li><kbd className="px-1.5 py-0.5 rounded border text-xs">Ctrl+Shift+N</kbd> New generation</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-1">Metrics</h4>
              <p className="text-muted-foreground">
                <strong>Confidence</strong> evaluates test structure, assertions, edge cases, and setup code.
                <strong> Coverage</strong> estimates branch coverage based on assertion density relative to source complexity.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Settings Dialog */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
            <DialogDescription>Configure API keys and preferences.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Gemini API Key</label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => onSaveApiKey(e.target.value)}
                placeholder="Enter your Gemini API key"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <p className="text-xs text-muted-foreground">
                {apiKey ? "Key is set for this session" : "Set VITE_GEMINI_API_KEY in .env or enter here"}
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Paste Dialog */}
      <Dialog open={showPaste} onOpenChange={setShowPaste}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Paste Source Code</DialogTitle>
            <DialogDescription>Paste your code below to generate tests.</DialogDescription>
          </DialogHeader>
          <textarea
            value={pasteContent}
            onChange={(e) => setPasteContent(e.target.value)}
            placeholder="Paste your source code here..."
            className="w-full h-64 rounded-md border border-input bg-background px-3 py-2 text-sm font-mono ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            spellCheck={false}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowPaste(false)}>Cancel</Button>
            <Button onClick={onPasteSubmit} disabled={!pasteContent.trim()}>Use Code</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Gist Dialog */}
      <Dialog open={showGistDialog} onOpenChange={setShowGistDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create Gist</DialogTitle>
            <DialogDescription>Enter your GitHub token to create a private Gist.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">GitHub Token</label>
              <input
                type="password"
                value={gistToken}
                onChange={(e) => setGistToken(e.target.value)}
                placeholder="ghp_..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <p className="text-xs text-muted-foreground">Requires gist scope. <a href="https://github.com/settings/tokens" target="_blank" className="underline" rel="noreferrer">Create token</a></p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowGistDialog(false)}>Cancel</Button>
              <Button onClick={onSubmitGist} disabled={!gistToken.trim()}>Create Gist</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
