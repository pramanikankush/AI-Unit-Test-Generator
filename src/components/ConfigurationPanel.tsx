import { Framework, GeneratorOptions, GenerationMode } from "../types";
import { Button } from "./ui/Button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/Select";
import { Switch } from "./ui/Switch";
import { Slider } from "./ui/Slider";
import { Label } from "./ui/Label";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/Tooltip";
import { HelpCircle, Sparkles, Zap, Layers, Target } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../lib/utils";

interface ConfigurationPanelProps {
  framework: Framework;
  options: GeneratorOptions;
  mode: GenerationMode;
  isGenerating: boolean;
  onFrameworkChange: (fw: Framework) => void;
  onModeChange: (mode: GenerationMode) => void;
  onOptionsChange: (opts: GeneratorOptions) => void;
  onGenerate: () => void;
  hasSource: boolean;
}

const modeMeta: Record<GenerationMode, { icon: typeof Zap; label: string; desc: string }> = {
  minimal: { icon: Zap, label: "Minimal", desc: "Essential tests only" },
  standard: { icon: Layers, label: "Standard", desc: "Well-structured tests" },
  comprehensive: { icon: Target, label: "Comprehensive", desc: "Full edge case coverage" },
};

export function ConfigurationPanel({
  framework,
  options,
  mode,
  isGenerating,
  onFrameworkChange,
  onModeChange,
  onOptionsChange,
  onGenerate,
  hasSource,
}: ConfigurationPanelProps) {
  return (
    <div className="flex flex-col border-t bg-card p-4 lg:p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold">Configuration</h3>
        <div className="flex items-center gap-2">
          <Label className="text-xs text-muted-foreground hidden sm:inline">Framework</Label>
          <Select value={framework} onValueChange={(val) => onFrameworkChange(val as Framework)}>
            <SelectTrigger className="w-[130px] h-8 text-xs" aria-label="Test framework">
              <SelectValue placeholder="Framework" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="jest">Jest</SelectItem>
              <SelectItem value="vitest">Vitest</SelectItem>
              <SelectItem value="pytest">PyTest</SelectItem>
              <SelectItem value="junit5">JUnit 5</SelectItem>
              <SelectItem value="go-test">Go testing</SelectItem>
              <SelectItem value="cargo-test">Cargo test</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex gap-1.5 bg-muted rounded-lg p-1" role="radiogroup" aria-label="Generation mode">
          {(Object.entries(modeMeta) as [GenerationMode, typeof modeMeta['minimal']][]).map(([key, meta]) => {
            const Icon = meta.icon;
            const isActive = mode === key;
            return (
              <button
                key={key}
                onClick={() => onModeChange(key)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                  isActive ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
                role="radio"
                aria-checked={isActive}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{meta.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between">
          <Label className="flex items-center gap-1.5 text-xs">
            Coverage Target
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="h-3 w-3 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent side="top" className="text-xs">Target branch coverage percentage.</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </Label>
          <span className="text-xs font-medium tabular-nums">{options.coverageTarget}%</span>
        </div>
        <Slider
          min={60}
          max={100}
          step={10}
          value={[options.coverageTarget]}
          onValueChange={(val) => onOptionsChange({ ...options, coverageTarget: val[0] as 60 | 80 | 100 })}
          className="[&_[role=slider]]:h-3.5 [&_[role=slider]]:w-3.5"
        />
        <div className="flex items-center gap-3 pt-1">
          <div className="flex items-center gap-1.5">
            <Switch
              id="include-mocks"
              checked={options.includeMocks}
              onCheckedChange={(checked) => onOptionsChange({ ...options, includeMocks: checked })}
              className="h-5 w-9 [&>span]:h-4 [&>span]:w-4 [&>span[data-state=checked]]:translate-x-4"
            />
            <Label htmlFor="include-mocks" className="text-xs cursor-pointer">Mocks</Label>
          </div>
          <div className="flex items-center gap-1.5">
            <Switch
              id="include-integration"
              checked={options.includeIntegration}
              onCheckedChange={(checked) => onOptionsChange({ ...options, includeIntegration: checked })}
              className="h-5 w-9 [&>span]:h-4 [&>span]:w-4 [&>span[data-state=checked]]:translate-x-4"
            />
            <Label htmlFor="include-integration" className="text-xs cursor-pointer">Integration</Label>
          </div>
        </div>
      </div>

      <Button
        size="default"
        disabled={!hasSource || isGenerating}
        onClick={onGenerate}
        className="w-full gap-2 relative overflow-hidden h-11"
        aria-label="Generate tests"
      >
        {isGenerating ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2"
          >
            <div className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
            Generating...
          </motion.div>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Generate Tests
          </>
        )}
      </Button>
    </div>
  );
}
