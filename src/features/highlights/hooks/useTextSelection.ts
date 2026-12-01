import { useState, useEffect, useCallback } from "react";
import {
  getSelectedText,
  isValidSelection,
  getSelectionRect,
  clearSelection,
} from "../utils/selectionUtils";
import type { HighlightRange } from "../types";

interface UseTextSelectionReturn {
  selectedRange: HighlightRange | null;
  toolbarPosition: { top: number; left: number } | null;
  isToolbarVisible: boolean;
  clearCurrentSelection: () => void;
}


export function useTextSelection(): UseTextSelectionReturn {
  const [selectedRange, setSelectedRange] = useState<HighlightRange | null>(null);
  const [toolbarPosition, setToolbarPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const [isToolbarVisible, setIsToolbarVisible] = useState(false);

  const handleSelectionChange = useCallback(() => {
    const selection = window.getSelection();

    if (!isValidSelection(selection)) {
      setSelectedRange(null);
      setIsToolbarVisible(false);
      setToolbarPosition(null);
      return;
    }

    const range = getSelectedText();
    if (!range) {
      setSelectedRange(null);
      setIsToolbarVisible(false);
      return;
    }

    const rect = getSelectionRect();
    if (!rect) {
      return;
    }

    setSelectedRange(range);
    setToolbarPosition({
      top: rect.top + window.scrollY,
      left: rect.left + rect.width / 2 + window.scrollX,
    });
    setIsToolbarVisible(true);
  }, []);

  const clearCurrentSelection = useCallback(() => {
    clearSelection();
    setSelectedRange(null);
    setIsToolbarVisible(false);
    setToolbarPosition(null);
  }, []);

  useEffect(() => {
    const handleMouseUp = () => {
      setTimeout(handleSelectionChange, 10);
    };

    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("touchend", handleMouseUp);

    return () => {
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("touchend", handleMouseUp);
    };
  }, [handleSelectionChange]);

  return {
    selectedRange,
    toolbarPosition,
    isToolbarVisible,
    clearCurrentSelection,
  };
}
