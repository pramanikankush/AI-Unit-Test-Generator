import { Beaker, BookOpen, Clock, LayoutGrid, Plus, Settings, User, History, FileCode } from "lucide-react";
import { Button } from "./ui/Button";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

interface TopNavProps {
  onNewGeneration: () => void;
  onShowHistory: () => void;
  onShowTemplates: () => void;
  onShowDocs: () => void;
  onShowSettings: () => void;
  hasHistory: boolean;
}

export function TopNav({ onNewGeneration, onShowHistory, onShowTemplates, onShowDocs, onShowSettings, hasHistory }: TopNavProps) {
  return (
    <header className="flex h-14 items-center justify-between border-b bg-background px-4 lg:px-6" role="banner">
      <div className="flex items-center gap-4 lg:gap-6">
        <div className="flex items-center gap-2 font-semibold shrink-0">
          <Beaker className="h-5 w-5 text-primary" />
          <span className="hidden sm:inline">TestGen AI</span>
        </div>
        <nav className="flex items-center gap-1" role="navigation" aria-label="Main navigation">
          <Button
            variant="ghost"
            size="sm"
            className="gap-2"
            onClick={onNewGeneration}
            aria-label="New generation"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden md:inline">New</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="gap-2 text-muted-foreground"
            onClick={onShowHistory}
            aria-label="View history"
          >
            <Clock className="h-4 w-4" />
            <span className="hidden md:inline">History</span>
            {hasHistory && <span className="h-2 w-2 rounded-full bg-primary" />}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="gap-2 text-muted-foreground"
            onClick={onShowTemplates}
            aria-label="View templates"
          >
            <LayoutGrid className="h-4 w-4" />
            <span className="hidden md:inline">Templates</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="gap-2 text-muted-foreground"
            onClick={onShowDocs}
            aria-label="Documentation"
          >
            <BookOpen className="h-4 w-4" />
            <span className="hidden md:inline">Docs</span>
          </Button>
        </nav>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground"
          onClick={onShowSettings}
          aria-label="Settings"
        >
          <Settings className="h-4 w-4" />
        </Button>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="ml-1 rounded-full bg-secondary text-secondary-foreground"
              aria-label="User menu"
            >
              <User className="h-4 w-4" />
            </Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className="z-50 min-w-[180px] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
              sideOffset={8}
              align="end"
            >
              <DropdownMenu.Item
                className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                onClick={onShowHistory}
              >
                <History className="mr-2 h-4 w-4" />
                History
              </DropdownMenu.Item>
              <DropdownMenu.Item
                className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                onClick={onShowTemplates}
              >
                <FileCode className="mr-2 h-4 w-4" />
                Templates
              </DropdownMenu.Item>
              <DropdownMenu.Separator className="-mx-1 my-1 h-px bg-muted" />
              <DropdownMenu.Item
                className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                onClick={onShowSettings}
              >
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenu.Item>
              <DropdownMenu.Item
                className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                onClick={onShowDocs}
              >
                <BookOpen className="mr-2 h-4 w-4" />
                Docs
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}
