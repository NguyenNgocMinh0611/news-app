import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { RootState } from "@/store/Store";
import { addHighlight, removeHighlight as removeHighlightAction } from "@/store/slice/HighlightSlice";
import { applyHighlight, restoreHighlights, removeHighlightFromDOM } from "../utils/highlightUtils";
import type { HighlightColor, HighlightRange } from "../types";

export function useHighlight(articleId: string) {
  const dispatch = useAppDispatch();
  const highlights = useAppSelector((state: RootState) => 
    state.highlight.highlights.filter(h => h.articleId === articleId)
  );


  const applyHighlightToSelection = useCallback(
    (color: HighlightColor, range: HighlightRange | null) => {
      if (!range) {
        console.warn("No range provided");
        return;
      }

      try {
        const highlightId = `highlight-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        const success = applyHighlight(
          range.containerId,
          range.startOffset,
          range.endOffset,
          color,
          highlightId
        );

        if (!success) {
          console.error("Failed to apply highlight");
          return;
        }

        dispatch(
          addHighlight({
            id: highlightId,
            articleId,
            color,
            text: range.text,
            startOffset: range.startOffset,
            endOffset: range.endOffset,
            containerId: range.containerId,
          })
        );

        console.log(`Highlight applied: ${highlightId}`, { color, text: range.text });
      } catch (error) {
        console.error("Error applying highlight:", error);
      }
    },
    [articleId, dispatch]
  );


  const removeHighlight = useCallback(
    (highlightId: string) => {
      try {
        removeHighlightFromDOM(highlightId);

        dispatch(removeHighlightAction(highlightId));

        console.log(`Highlight removed: ${highlightId}`);
      } catch (error) {
        console.error("Error removing highlight:", error);
      }
    },
    [articleId, dispatch]
  );

  useEffect(() => {
    if (highlights.length === 0) return;

    const timeoutId = setTimeout(() => {
      console.log(`Restoring ${highlights.length} highlights for article ${articleId}`);
      restoreHighlights(highlights);
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [articleId, highlights]);

  return {
    highlights,
    applyHighlightToSelection,
    removeHighlight,
  };
}
