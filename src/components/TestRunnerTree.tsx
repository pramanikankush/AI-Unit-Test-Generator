import { TestNode } from "../types";
import { ShikiPreview } from "./ShikiPreview";

interface TestRunnerTreeProps {
  nodes: TestNode[];
  code?: string;
  language?: string;
}

export function TestRunnerTree({ nodes, code = "", language = "typescript" }: TestRunnerTreeProps) {
  return (
    <div className="grid h-full w-full grid-cols-1 gap-6 overflow-auto bg-card px-6 py-4 md:grid-cols-[1.2fr_1fr]">
      <div>
        <div className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Test Runner</div>
        <div className="mt-4 space-y-3 text-sm">
          {nodes.length === 0 ? (
            <div className="text-muted-foreground">No tests generated yet.</div>
          ) : (
            nodes.map((node) => <TreeNode key={node.id} node={node} level={0} />)
          )}
        </div>
      </div>
      <div>
        <div className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Preview</div>
        <div className="mt-4">
          <ShikiPreview code={code} language={language} />
        </div>
      </div>
    </div>
  );
}

function TreeNode({ node, level }: { node: TestNode; level: number }) {
  return (
    <div style={{ marginLeft: level * 12 }} className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/50" />
        <span className="font-mono text-xs uppercase text-muted-foreground">{node.type}</span>
        <span>{node.label}</span>
        {node.confidence !== undefined ? (
          <span className="ml-auto text-xs text-muted-foreground">{node.confidence}%</span>
        ) : null}
      </div>
      {node.children?.map((child) => (
        <TreeNode key={child.id} node={child} level={level + 1} />
      ))}
    </div>
  );
}
