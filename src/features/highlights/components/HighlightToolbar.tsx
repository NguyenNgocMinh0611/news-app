import { useEffect, useState, useRef } from "react";
import { HIGHLIGHT_COLORS, type HighlightColor } from "../types";
import "@/styles/HighlightToolbar.scss";

interface HighlightToolbarProps {
  isVisible: boolean;
  position: { top: number; left: number } | null;
  onColorSelect: (color: HighlightColor) => void;
  onClose: () => void;
}

export function HighlightToolbar({
  isVisible,
  position,
  onColorSelect,
  onClose,
}: HighlightToolbarProps) {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [adjustedPosition, setAdjustedPosition] = useState<{
    basedOn: { top: number; left: number };
    top: number;
    left: number;
  } | null>(null);

  useEffect(() => {
    if (!position) return;
    if (!toolbarRef.current) return;

    const toolbar = toolbarRef.current;
    const toolbarRect = toolbar.getBoundingClientRect();
    const viewportWidth = window.innerWidth;

    let { top } = position;
    let left = position.left - toolbarRect.width / 2;

    if (left + toolbarRect.width > viewportWidth - 20) {
      left = viewportWidth - toolbarRect.width - 20;
    }
    if (left < 20) {
      left = 20;
    }

    const toolbarHeight = toolbarRect.height + 10;
    if (top - toolbarHeight < 20) {
      top = top + 30;
    } else {
      top = top - toolbarHeight;
    }

    setAdjustedPosition({ basedOn: position, top, left });
  }, [position]);

  useEffect(() => {
    if (!isVisible) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    setTimeout(() => {
      document.addEventListener("mousedown", handleClickOutside);
    }, 100);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isVisible, onClose]);

  useEffect(() => {
    if (!isVisible) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isVisible, onClose]);

  if (!isVisible || !position) {
    return null;
  }

  const displayPosition = adjustedPosition?.basedOn === position
    ? adjustedPosition
    : position;

  return (
    <div
      ref={toolbarRef}
      className="highlight-toolbar"
      style={{
        top: `${displayPosition.top}px`,
        left: `${displayPosition.left}px`,
      }}
      role="toolbar"
      aria-label="Chọn màu highlight"
    >
      <div className="highlight-toolbar__colors">
        {HIGHLIGHT_COLORS.map((colorConfig) => (
          <button
            key={colorConfig.color}
            type="button"
            className="highlight-toolbar__color-btn"
            style={{
              backgroundColor: colorConfig.bgColor,
              borderColor: colorConfig.hex,
            }}
            onClick={() => onColorSelect(colorConfig.color)}
            title={colorConfig.label}
            aria-label={`Highlight màu ${colorConfig.label}`}
          >
            <span
              className="highlight-toolbar__color-indicator"
              style={{ backgroundColor: colorConfig.hex }}
            />
          </button>
        ))}
      </div>
      <div className="highlight-toolbar__arrow" />
    </div>
  );
}
