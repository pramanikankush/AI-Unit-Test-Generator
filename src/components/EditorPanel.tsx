import Editor from "@monaco-editor/react";
import { Upload, FileCode, Terminal } from "lucide-react";
import { Button } from "./ui/Button";

interface EditorPanelProps {
  title: string;
  value: string;
  language: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  onFileUpload?: () => void;
  onPasteExample?: () => void;
}

export function EditorPanel({ title, value, language, onChange, readOnly, onFileUpload, onPasteExample }: EditorPanelProps) {
  const isEmpty = !readOnly && value.trim() === "";
  const langLabel = language.charAt(0).toUpperCase() + language.slice(1);

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="flex items-center justify-between border-b px-3 py-1.5 bg-card">
        <div className="flex items-center gap-2 min-w-0">
          <FileCode className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
          <span className="text-xs font-medium truncate">{title}</span>
          {!readOnly && value && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground shrink-0">{langLabel}</span>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {readOnly && (
            <span className="text-[10px] text-muted-foreground border px-1.5 py-0.5 rounded bg-muted/50">Read only</span>
          )}
        </div>
      </div>
      <div className="flex-1 relative bg-[#1e1e1e]">
        {isEmpty ? (
          <div className="absolute inset-0 flex items-center justify-center bg-background p-4">
            <div className="flex flex-col items-center text-center max-w-sm">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                <Terminal className="h-5 w-5 text-primary" />
              </div>
              <h3 className="text-sm font-semibold mb-1">No source code</h3>
              <p className="text-xs text-muted-foreground mb-4 max-w-[240px]">
                Paste code, upload a file, or choose a template to get started.
              </p>
              <div className="flex items-center gap-2 w-full">
                <Button size="sm" className="flex-1 gap-1.5 text-xs h-8" onClick={onPasteExample}>
                  <FileCode className="h-3.5 w-3.5" />
                  Paste
                </Button>
                <Button variant="outline" size="sm" className="flex-1 gap-1.5 text-xs h-8" onClick={onFileUpload}>
                  <Upload className="h-3.5 w-3.5" />
                  Upload
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <Editor
            height="100%"
            theme="vs-dark"
            language={language === "go" ? "go" : language === "rust" ? "rust" : language === "python" ? "python" : language === "java" ? "java" : "typescript"}
            value={value}
            onChange={(v) => onChange?.(v ?? "")}
            options={{
              readOnly: readOnly ?? false,
              fontFamily: "'JetBrains Mono', 'Cascadia Code', monospace",
              fontSize: 13,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              wordWrap: "on",
              lineNumbers: "on",
              padding: { top: 12, bottom: 12 },
              renderLineHighlight: "line",
              cursorBlinking: "smooth",
              smoothScrolling: true,
            }}
          />
        )}
      </div>
    </div>
  );
}
