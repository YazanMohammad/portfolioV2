import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, MoreHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";

type Props = {
  id: number;
  title: string;
  subtitle: string | null;
  isVisible: boolean;
  toFillIn: boolean;
  isFirst: boolean;
  isLast: boolean;
  onOpen: () => void;
  onToggleVisible: (visible: boolean) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
};

export function SortableRow(p: Props) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: p.id,
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`group relative flex min-h-11 items-center gap-2 border-b border-border bg-background px-2 ${
        isDragging ? "z-10 bg-muted" : ""
      }`}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Reorder ${p.title}`}
        className="flex h-9 w-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm text-muted-foreground opacity-100 [@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <GripVertical className="h-4 w-4" aria-hidden />
      </button>

      <button
        type="button"
        onClick={p.onOpen}
        className="flex min-h-11 min-w-0 flex-1 flex-col justify-center rounded-sm py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="truncate text-sm font-medium text-foreground">{p.title}</span>
        {p.subtitle && <span className="truncate text-xs text-muted-foreground">{p.subtitle}</span>}
      </button>

      {p.toFillIn && <Badge variant="outline">To fill in</Badge>}

      <Switch
        checked={p.isVisible}
        onCheckedChange={p.onToggleVisible}
        aria-label={`Show ${p.title} on the site`}
      />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={`Actions for ${p.title}`}>
            <MoreHorizontal className="h-4 w-4" aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={p.onOpen}>Edit</DropdownMenuItem>
          <DropdownMenuItem disabled={p.isFirst} onSelect={p.onMoveUp}>
            Move up
          </DropdownMenuItem>
          <DropdownMenuItem disabled={p.isLast} onSelect={p.onMoveDown}>
            Move down
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={p.onDuplicate}>Duplicate</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={p.onDelete}>
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
}
