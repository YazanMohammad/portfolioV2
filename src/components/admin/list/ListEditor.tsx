import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useLocation, useSearch } from "wouter";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useAdminList, useAdminSummary, useDeleteItem, useReorder, useSaveItem } from "@/lib/admin/queries";
import { useGuardedAction } from "@/lib/admin/unsaved";
import { EditPanel } from "./EditPanel";
import { moveId, nextSortOrder } from "./reorder";
import { SortableRow } from "./SortableRow";
import type { CollectionConfig, Row } from "./types";

type Panel = { kind: "edit"; id: number } | { kind: "new" } | null;

export function ListEditor<T extends Row, I>({ config }: { config: CollectionConfig<T, I> }) {
  const { collection, title, singular } = config;
  const list = useAdminList<T>(collection);
  const summary = useAdminSummary();
  const save = useSaveItem<T, I>(collection);
  const remove = useDeleteItem(collection);
  const reorder = useReorder(collection);
  const guarded = useGuardedAction();
  const [location, navigate] = useLocation();
  const search = useSearch();

  const [panel, setPanel] = useState<Panel>(null);
  const [toDelete, setToDelete] = useState<T | null>(null);

  // `?edit=<id>` and `?new=1` open the panel, on load and on later navigation.
  useEffect(() => {
    const params = new URLSearchParams(search);
    const edit = Number(params.get("edit"));
    if (params.get("new") === "1") setPanel({ kind: "new" });
    else if (params.has("edit") && Number.isInteger(edit)) setPanel({ kind: "edit", id: edit });
  }, [search]);

  const rows = useMemo(() => [...(list.data ?? [])].sort((a, b) => a.sortOrder - b.sortOrder), [list.data]);
  const next = nextSortOrder(rows);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const fillIn = useMemo(() => {
    const ids = new Set<number>();
    for (const f of summary.data?.toFillIn ?? []) {
      if (f.section === collection && f.id !== null) ids.add(f.id);
    }
    return ids;
  }, [summary.data, collection]);

  const open = (next: Panel) => guarded(() => setPanel(next));
  const close = () => {
    setPanel(null);
    if (search) navigate(location, { replace: true });
  };

  const move = (from: number, to: number) => {
    if (from === to) return;
    const ids = moveId(
      rows.map((r) => r.id),
      from,
      to,
    );
    reorder.mutate({ ids }, { onError: () => toast.error("Could not save the new order.") });
  };

  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const from = rows.findIndex((r) => r.id === e.active.id);
    const to = rows.findIndex((r) => r.id === e.over!.id);
    if (from >= 0 && to >= 0) move(from, to);
  };

  const toggleVisible = (item: T, visible: boolean) => {
    save.mutate(
      { id: item.id, input: { ...config.toInput(item), isVisible: visible } },
      { onError: () => toast.error("Could not change visibility.") },
    );
  };

  const duplicate = (item: T) => {
    save.mutate(
      { input: config.duplicateInput(item, rows, next) },
      {
        onSuccess: () => toast.success("Copy added (hidden)"),
        onError: () => toast.error("Could not duplicate."),
      },
    );
  };

  const confirmDelete = () => {
    const item = toDelete;
    if (!item) return;
    setToDelete(null);
    remove.mutate(
      { id: item.id },
      {
        onSuccess: () => {
          toast.success("Deleted");
          if (panel?.kind === "edit" && panel.id === item.id) close();
        },
        onError: () => toast.error("Could not delete."),
      },
    );
  };

  const editing = panel?.kind === "edit" ? (rows.find((r) => r.id === panel.id) ?? null) : null;
  const sheetOpen = panel?.kind === "new" || (panel?.kind === "edit" && editing !== null);

  const addButton = (
    <Button type="button" onClick={() => open({ kind: "new" })}>
      <Plus className="mr-1 h-4 w-4" aria-hidden />
      Add {singular}
    </Button>
  );

  return (
    <section aria-labelledby="list-title" className="space-y-4">
      <header className="flex items-center justify-between gap-3">
        <h1 id="list-title" className="text-lg font-semibold text-foreground">
          {title}
          {list.data && <span className="ml-2 text-sm font-normal text-muted-foreground">{rows.length}</span>}
        </h1>
        {rows.length > 0 && addButton}
      </header>

      {list.isPending && <p className="text-sm text-muted-foreground">Loading…</p>}
      {list.isError && (
        <p role="alert" className="text-sm text-destructive">
          Could not load {title}.{" "}
          <button type="button" className="underline" onClick={() => void list.refetch()}>
            Try again
          </button>
        </p>
      )}

      {list.data && rows.length === 0 && (
        <div className="flex flex-col items-start gap-3 border-y border-border py-6">
          <p className="text-sm text-muted-foreground">No {title} yet.</p>
          {addButton}
        </div>
      )}

      {rows.length > 0 && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={rows.map((r) => r.id)} strategy={verticalListSortingStrategy}>
            <ul className="border-t border-border">
              {rows.map((item, i) => (
                <SortableRow
                  key={item.id}
                  id={item.id}
                  title={config.rowTitle(item)}
                  subtitle={config.rowSubtitle(item)}
                  isVisible={item.isVisible}
                  toFillIn={fillIn.has(item.id)}
                  isFirst={i === 0}
                  isLast={i === rows.length - 1}
                  onOpen={() => open({ kind: "edit", id: item.id })}
                  onToggleVisible={(v) => toggleVisible(item, v)}
                  onMoveUp={() => move(i, i - 1)}
                  onMoveDown={() => move(i, i + 1)}
                  onDuplicate={() => duplicate(item)}
                  onDelete={() => setToDelete(item)}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}

      <Sheet open={sheetOpen} onOpenChange={(o) => !o && guarded(close)}>
        <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-xl">
          <SheetHeader className="border-b border-border px-4 py-3">
            <SheetTitle>{editing ? `Edit ${singular}` : `Add ${singular}`}</SheetTitle>
            <SheetDescription className="sr-only">
              {editing ? `Change the details of this ${singular}.` : `Fill in the details of the new ${singular}.`}
            </SheetDescription>
          </SheetHeader>
          {sheetOpen && (
            <EditPanel
              key={editing?.id ?? "new"}
              config={config}
              item={editing}
              nextSortOrder={next}
              onSaved={close}
            />
          )}
        </SheetContent>
      </Sheet>

      <AlertDialog open={toDelete !== null} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {toDelete ? `Delete ${config.rowTitle(toDelete)}? This cannot be undone.` : ""}
            </AlertDialogTitle>
            <AlertDialogDescription className="sr-only">This removes the {singular} for good.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete {singular}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
