import { useEffect, useId, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";

const models = [
  "Shure Beta 91A", "Shure Beta 52A", "Shure SM57", "Shure SM58", "Shure Beta 58A",
  "Sennheiser e604", "Sennheiser e906", "Sennheiser MD 421",
  "AKG C414", "AKG C451 B", "sE V7",
  "Radial J48", "Radial ProDI", "BSS AR-133",
];

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

interface Props {
  value: string;
  label: string;
  onCommit: (value: string) => void;
}

export default function MicDiField({ value, label, onCommit }: Props) {
  const listId = useId();
  const [draft, setDraft] = useState(value);
  const [position, setPosition] = useState<CSSProperties>();
  const [active, setActive] = useState(-1);
  const query = normalize(draft);
  const suggestions = query ? models.filter((model) => normalize(model).includes(query)).slice(0, 6) : [];
  const open = Boolean(position && suggestions.length);

  useEffect(() => {
    if (!open) return;
    function dismiss() {
      setPosition(undefined);
      setActive(-1);
    }
    window.addEventListener("scroll", dismiss, true);
    window.addEventListener("resize", dismiss);
    return () => {
      window.removeEventListener("scroll", dismiss, true);
      window.removeEventListener("resize", dismiss);
    };
  }, [open]);

  function anchor(input: HTMLInputElement) {
    const rect = input.getBoundingClientRect();
    const width = Math.min(Math.max(rect.width, 180), window.innerWidth - 16);
    const below = window.innerHeight - rect.bottom;
    setPosition({
      left: Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)),
      width,
      ...(below >= 184 ? { top: rect.bottom + 4 } : { bottom: window.innerHeight - rect.top + 4 }),
    });
  }

  function choose(model: string) {
    setDraft(model);
    setPosition(undefined);
    setActive(-1);
    onCommit(model);
  }

  return <>
    <input role="combobox" aria-label={label} aria-autocomplete="list" aria-expanded={open}
      aria-controls={open ? listId : undefined}
      aria-activedescendant={open && suggestions[active] ? `${listId}-${active}` : undefined}
      autoComplete="off" value={draft}
      onFocus={(event) => anchor(event.currentTarget)}
      onChange={(event) => {
        setDraft(event.currentTarget.value);
        setActive(-1);
        anchor(event.currentTarget);
      }}
      onBlur={() => {
        setPosition(undefined);
        setActive(-1);
        onCommit(draft);
      }}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Escape") {
          setPosition(undefined);
          setActive(-1);
        }
        if (event.key === "Enter") {
          if (open && suggestions[active]) choose(suggestions[active]);
          else event.currentTarget.blur();
        }
        if (suggestions.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
          event.preventDefault();
          anchor(event.currentTarget);
          setActive((current) => event.key === "ArrowDown"
            ? (current + 1) % suggestions.length
            : current <= 0 ? suggestions.length - 1 : current - 1);
        }
      }} />
    {open && createPortal(
      <ul className="mic-di-suggestions" id={listId} role="listbox" aria-label="Mic / DI suggestions" style={position}>
        {suggestions.map((model, index) => <li key={model} id={`${listId}-${index}`} role="option"
          aria-selected={index === active} onPointerDown={(event) => event.preventDefault()}
          onMouseEnter={() => setActive(index)} onClick={() => choose(model)}>{model}</li>)}
      </ul>, document.body,
    )}
  </>;
}
