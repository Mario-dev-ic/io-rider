import { useState, type DragEvent } from "react";

export function useRowDrag(
  rows: readonly { id: string; stageItemId?: string }[],
  move: (id: string, position: number) => void,
  moveGroup?: (id: string, position: number) => void,
) {
  const [drag, setDrag] = useState<{ id: string; group: boolean }>();
  const [targetId, setTargetId] = useState<string>();
  const draggedIndex = rows.findIndex(({ id }) => id === drag?.id);

  function clearDrag() {
    setDrag(undefined);
    setTargetId(undefined);
  }

  return {
    handleProps(id: string, group = false) {
      return {
        draggable: true,
        onDragStart(event: DragEvent<HTMLElement>) {
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", id);
          setDrag({ id, group });
        },
        onDragEnd: clearDrag,
      };
    },
    rowProps(id: string, index: number) {
      const groupId = drag?.group ? rows[draggedIndex]?.stageItemId : undefined;
      const inGroup = groupId !== undefined && rows[index]?.stageItemId === groupId;
      const canDrop = draggedIndex >= 0 && draggedIndex !== index && !inGroup;
      const isTarget = targetId === id && canDrop;
      return {
        "data-drag-group": inGroup || undefined,
        "data-drop-edge": isTarget ? (index < draggedIndex ? "top" : "bottom") : undefined,
        onDragOver(event: DragEvent<HTMLElement>) {
          if (!canDrop) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
          setTargetId(id);
        },
        onDragLeave(event: DragEvent<HTMLElement>) {
          if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
          setTargetId((current) => current === id ? undefined : current);
        },
        onDrop(event: DragEvent<HTMLElement>) {
          if (!drag || !canDrop) return;
          event.preventDefault();
          const reorder = drag.group ? moveGroup : move;
          reorder?.(drag.id, index);
          clearDrag();
        },
      };
    },
  };
}
