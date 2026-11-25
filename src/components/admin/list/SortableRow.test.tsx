import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { DndContext } from "@dnd-kit/core";
import { SortableContext } from "@dnd-kit/sortable";
import { SortableRow } from "./SortableRow";

describe("SortableRow drag handle", () => {
  it("hides only on hover-capable devices, never by breakpoint", () => {
    const noop = () => {};
    render(
      <DndContext>
        <SortableContext items={[1]}>
          <ul>
            <SortableRow id={1} title="A" subtitle={null} isVisible toFillIn={false} isFirst isLast onOpen={noop}
              onToggleVisible={noop} onMoveUp={noop} onMoveDown={noop} onDuplicate={noop} onDelete={noop} />
          </ul>
        </SortableContext>
      </DndContext>,
    );
    const cls = screen.getByRole("button", { name: "Reorder A" }).className.split(/\s+/);
    expect(cls).toContain("[@media(hover:hover)]:opacity-0");
    expect(cls).toContain("group-hover:opacity-100");
    expect(cls).toContain("group-focus-within:opacity-100");
    expect(cls).toContain("focus-visible:opacity-100");
    expect(cls).not.toContain("md:opacity-0");
  });
});
