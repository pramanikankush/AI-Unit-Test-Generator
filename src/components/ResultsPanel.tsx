import { Copy, Download, GitPullRequest, Code2, ShieldCheck, GitBranch, AlertTriangle } from "lucide-react";
import { Button } from "./ui/Button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/Tooltip";
import { EditorPanel } from "./EditorPanel";

interface ResultsPanelProps {
  output: string;
  language: string;
  isGenerating: boolean;
  confidence: number;
  coverageEstimate: number;
  onCopy: () => void;
  onDownload: () => void;
  onCreateGist: () => void;
}

function MetricBar({ value, label, icon: Icon, tooltip }: { value: number; label: string; icon: typeof ShieldCheck; tooltip: string }) {
  const color = value >= 80 ? "bg-green-500" : value >= 50 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="space-y-1 p-3 rounded-lg border bg-muted/20">
      <div className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 font-medium text-muted-foreground">
          <Icon className="h-3.5 w-3.5" />
          {label}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <AlertTriangle className="h-3 w-3 text-muted-foreground/50 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-[200px] text-xs">{tooltip}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </span>
        <span className="font-bold tabular-nums text-sm">{value}%</span>
      </div>
      <div className="relative h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className={`absolute inset-y-0 left-0 rounded-full transition-all duration-700 ease-out ${color}`}
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
    </div>
  );
}

export function ResultsPanel({
  output,
  language,
  isGenerating,
  confidence,
  coverageEstimate,
  onCopy,
  onDownload,
  onCreateGist,
}: ResultsPanelProps) {
  const hasOutput = output.length > 0;

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="flex flex-col border-b bg-card p-3 lg:p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Code2 className="h-4 w-4 text-primary" />
            Generated Tests
            {hasOutput && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-green-500/10 text-green-600 dark:text-green-400 font-normal">
                ready
              </span>
            )}
          </h3>
          <div className="flex items-center gap-1.5">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="icon" className="h-8 w-8" onClick={onCopy} disabled={!hasOutput || isGenerating} aria-label="Copy to clipboard">
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="text-xs">Copy to clipboard</TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="icon" className="h-8 w-8" onClick={onDownload} disabled={!hasOutput || isGenerating} aria-label="Download file">
                    <Download className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="text-xs">Download file</TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="icon" className="h-8 w-8" onClick={onCreateGist} disabled={!hasOutput || isGenerating} aria-label="Create Gist">
                    <GitPullRequest className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="text-xs">Create GitHub Gist</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <MetricBar
            value={confidence}
            label="Confidence"
            icon={ShieldCheck}
            tooltip="Evaluates test structure quality: assertion count, edge cases, mocks, async handling, and setup code."
          />
          <MetricBar
            value={coverageEstimate}
            label="Coverage"
            icon={GitBranch}
            tooltip="Estimated branch coverage based on assertion density relative to source code complexity."
          />
        </div>
      </div>

      <div className="flex-1 relative">
        <EditorPanel
          title="Generated Output"
          value={output}
          language={language}
          readOnly
        />
        {isGenerating && (
          <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex items-center justify-center z-10">
            <div className="flex flex-col items-center gap-3 bg-card p-5 rounded-lg shadow-lg border">
              <div className="h-7 w-7 rounded-full border-3 border-primary border-t-transparent animate-spin" />
              <p className="text-sm font-medium animate-pulse text-muted-foreground">Generating tests...</p>
            </div>
          </div>
        )}
        {!hasOutput && !isGenerating && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center max-w-xs">
              <Code2 className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground/60">Configure and generate tests to see results here.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
