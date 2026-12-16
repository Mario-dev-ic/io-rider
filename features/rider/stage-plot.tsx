"use client";

import { useEffect, useRef, useState } from "react";
import { Group, Layer, Line, Path, Rect, Stage, Text } from "react-konva";
import { useDarkTheme } from "@/app/theme-toggle";
import { library } from "./library";
import { useEditor } from "./store";

const stageColors = {
  light: {
    label: "#625348", background: "#fffaf1", border: "#b47761", grid: "#e9dbcc",
    ink: "#271f1a", selectedInk: "#952f20", tile: "#f8f2e7", tileBorder: "#cdbba9",
    selectedTile: "#f6e5d7", selectedBorder: "#b47761",
  },
  dark: {
    label: "#f1e7de", background: "#352a24", border: "#a18a7d", grid: "#5b4a40",
    ink: "#fffdf9", selectedInk: "#ffc6ae", tile: "#43332b", tileBorder: "#9c897e",
    selectedTile: "#573d33", selectedBorder: "#d19782",
  },
};

export default function StagePlot({ onEditItem }: { onEditItem: () => void }) {
  const colors = stageColors[useDarkTheme() ? "dark" : "light"];
  const host = useRef<HTMLDivElement>(null);
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [menu, setMenu] = useState<{ id: string; x: number; y: number }>();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { rider, selected, grid, select, updateItem, remove } = useEditor();
  const menuItem = menu && selected.length === 1 && selected[0] === menu.id
    ? rider.items.find(({ id }) => id === menu.id) : undefined;
  const menuWidth = Math.min(224, size.width - 16);

  function cancelPress() {
    if (pressTimer.current !== null) clearTimeout(pressTimer.current);
    pressTimer.current = null;
  }

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelPress();
    };
  }, []);

  const { width, depth } = rider.stage;
  const narrow = size.width < 600;
  const unit = Math.min((size.width - (narrow ? 36 : 80)) / width, (size.height - (narrow ? 66 : 92)) / depth);
  const stageWidth = width * unit;
  const stageHeight = depth * unit;
  const symbolSize = Math.min(66, unit * 0.94);
  const x = (size.width - stageWidth) / 2;
  const y = (size.height - stageHeight) / 2;
  function constrain(value: number, limit: number) {
    const metres = value / unit;
    return Math.max(0, Math.min(limit, metres));
  }

  return (
    <div className="plot" ref={host} aria-label="Interactive stage plot"
      onPointerUpCapture={cancelPress} onPointerCancelCapture={cancelPress} onPointerLeave={cancelPress}
      onContextMenu={(event) => {
        if (menuItem || pressTimer.current !== null ||
          ("pointerType" in event.nativeEvent && event.nativeEvent.pointerType === "touch")) event.preventDefault();
      }}>
      {unit > 0 && (
        <Stage width={size.width} height={size.height} onPointerDown={(event) => {
          setMenu(undefined);
          if (event.target === event.target.getStage()) select();
        }}>
          <Layer>
            <Text x={x} y={y - 26} width={stageWidth} align="center" text="UPSTAGE" fontSize={10} letterSpacing={2} fill={colors.label} listening={false} />
            <Text x={x} y={y + stageHeight + 16} width={stageWidth} align="center" text="DOWNSTAGE  /  AUDIENCE" fontSize={10} letterSpacing={2} fill={colors.label} listening={false} />
            <Group x={x} y={y}>
              <Rect width={stageWidth} height={stageHeight} fill={colors.background} stroke={colors.border} strokeWidth={1} listening={false} />
              {grid && Array.from({ length: Math.ceil(width * 2) - 1 }, (_, index) => {
                const px = (index + 1) * unit / 2;
                return <Line key={index} points={[px, 0, px, stageHeight]} stroke={colors.grid} strokeWidth={1} listening={false} />;
              })}
              {grid && Array.from({ length: Math.ceil(depth * 2) - 1 }, (_, index) => {
                const py = (index + 1) * unit / 2;
                return <Line key={index} points={[0, py, stageWidth, py]} stroke={colors.grid} strokeWidth={1} listening={false} />;
              })}
              {rider.items.map((item) => {
                const active = selected.includes(item.id);
                const radius = symbolSize * item.scale / 2;
                const ink = active ? colors.selectedInk : colors.ink;
                return (
                  <Group key={item.id} x={item.x * unit} y={item.y * unit} draggable
                    onPointerDown={(event) => {
                      event.cancelBubble = true;
                      cancelPress();
                      setMenu(undefined);
                      select(item.id, event.evt.shiftKey);
                      if (event.evt.pointerType === "touch" && event.evt.isPrimary) {
                        const node = event.currentTarget;
                        const bounds = host.current?.getBoundingClientRect();
                        if (!bounds) return;
                        const point = { x: event.evt.clientX - bounds.left, y: event.evt.clientY - bounds.top };
                        pressTimer.current = setTimeout(() => {
                          pressTimer.current = null;
                          node.stopDrag();
                          setMenu({ id: item.id, ...point });
                        }, 500);
                      }
                    }}
                    onDragStart={cancelPress}
                    onDragEnd={(event) => {
                      const node = event.currentTarget;
                      const next = { x: constrain(node.x(), width), y: constrain(node.y(), depth) };
                      node.position({ x: next.x * unit, y: next.y * unit });
                      if (next.x !== item.x || next.y !== item.y) updateItem(item.id, next);
                    }}>
                    <Rect x={-radius} y={-radius} width={radius * 2} height={radius * 2} cornerRadius={6}
                      hitStrokeWidth={narrow ? Math.max(1, 44 - radius * 2) : "auto"}
                      fill={active ? colors.selectedTile : colors.tile} stroke={active ? colors.selectedBorder : colors.tileBorder} strokeWidth={1} />
                    <Group rotation={item.rotation} scaleX={radius / 35} scaleY={radius / 35} listening={false}>
                      {library[item.instrument].paths.map((path) => (
                        <Path key={path} data={path} x={-32} y={-32} stroke={ink} strokeWidth={1.6} lineJoin="round" />
                      ))}
                    </Group>
                    <Text x={-60} y={radius + 5} width={120} align="center" text={item.label} fill={ink}
                      fontSize={11} wrap="none" ellipsis listening={false} />
                  </Group>
                );
              })}
            </Group>
          </Layer>
        </Stage>
      )}
      {menu && menuItem && <section className="stage-item-menu actions" aria-label="Stage element actions"
        style={{
          width: menuWidth,
          left: Math.max(8, Math.min(menu.x - menuWidth / 2, size.width - menuWidth - 8)),
          ...(menu.y + 104 <= size.height ? { top: menu.y + 12 } : { bottom: size.height - menu.y + 12 }),
        }}>
        <strong>{menuItem.label || library[menuItem.instrument].name}</strong>
        <button type="button" onClick={() => { setMenu(undefined); onEditItem(); }}>Edit</button>
        <button type="button" className="stage-menu-delete" onClick={() => { setMenu(undefined); remove(); }}>Delete</button>
        <button type="button" onClick={() => setMenu(undefined)}>Cancel</button>
      </section>}
    </div>
  );
}
