import * as React from "react";
import { cn } from "../lib/utils";

interface SplitPaneProps {
  left: React.ReactNode;
  right: React.ReactNode;
  className?: string;
}

export function SplitPane({ left, right, className }: SplitPaneProps) {
  const [leftWidth, setLeftWidth] = React.useState(65);

  const onMouseDown = (event: React.MouseEvent) => {
    const startX = event.clientX;
    const startLeft = leftWidth;

    const onMove = (moveEvent: MouseEvent) => {
      const delta = moveEvent.clientX - startX;
      const percentDelta = (delta / window.innerWidth) * 100;
      const next = Math.min(80, Math.max(20, startLeft + percentDelta));
      setLeftWidth(next);
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  return (
    <div className={cn("flex h-full w-full", className)}>
      <div className="h-full overflow-hidden" style={{ width: `${leftWidth}%` }}>
        {left}
      </div>
      <div
        className="w-[1px] cursor-col-resize bg-border hover:w-1 hover:bg-primary transition-all duration-150 z-10"
        onMouseDown={onMouseDown}
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize panel"
      />
      <div className="h-full overflow-hidden" style={{ width: `${100 - leftWidth}%` }}>
        {right}
      </div>
    </div>
  );
}
