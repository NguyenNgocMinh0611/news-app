import type { Highlight, HighlightColor } from "../types";

export function applyHighlight(
  containerId: string,
  startOffset: number,
  endOffset: number,
  color: HighlightColor,
  highlightId: string
): boolean {
  try {
    const container = document.querySelector(
      `[data-highlight-container="${containerId}"]`
    );

    if (!container) {
      console.error("Container not found:", containerId);
      return false;
    }
    if (container.querySelector(`mark[data-highlight-id="${highlightId}"]`)) {
      return true;
    }
    const textContent = container.textContent || "";
    const textToHighlight = textContent.substring(startOffset, endOffset);

    if (!textToHighlight) {
      console.error("No text found at specified offsets");
      return false;
    }

    const mark = document.createElement("mark");
    mark.className = `highlight highlight--${color}`;
    mark.setAttribute("data-highlight-id", highlightId);
    mark.textContent = textToHighlight;

    const walker = document.createTreeWalker(
      container,
      NodeFilter.SHOW_TEXT,
      null
    );

    let currentOffset = 0;
    let targetNode: Text | null = null;
    let nodeStartOffset = 0;

    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      const nodeLength = node.textContent?.length || 0;

      if (
        currentOffset <= startOffset &&
        startOffset < currentOffset + nodeLength
      ) {
        targetNode = node;
        nodeStartOffset = currentOffset;
        break;
      }

      currentOffset += nodeLength;
    }

    if (!targetNode) {
      console.error("Target text node not found");
      return false;
    }

    const localStart = startOffset - nodeStartOffset;
    const localEnd = Math.min(
      endOffset - nodeStartOffset,
      targetNode.textContent?.length || 0
    );

    const range = document.createRange();
    range.setStart(targetNode, localStart);
    range.setEnd(targetNode, localEnd);

    range.deleteContents();
    range.insertNode(mark);

    return true;
  } catch (error) {
    console.error("Failed to apply highlight:", error);
    return false;
  }
}


export function restoreHighlights(highlights: Highlight[]): void {
  highlights.forEach((highlight) => {
    applyHighlight(
      highlight.containerId,
      highlight.startOffset,
      highlight.endOffset,
      highlight.color,
      highlight.id
    );
  });
}

export function removeHighlightFromDOM(highlightId: string): boolean {
  try {
    const mark = document.querySelector(
      `mark[data-highlight-id="${highlightId}"]`
    );

    if (!mark) {
      return false;
    }

    const textNode = document.createTextNode(mark.textContent || "");
    mark.parentNode?.replaceChild(textNode, mark);

    textNode.parentNode?.normalize();

    return true;
  } catch (error) {
    console.error("Failed to remove highlight from DOM:", error);
    return false;
  }
}


export function removeAllHighlightsFromDOM(): void {
  const marks = document.querySelectorAll("mark.highlight");
  marks.forEach((mark) => {
    const textNode = document.createTextNode(mark.textContent || "");
    mark.parentNode?.replaceChild(textNode, mark);
  });
}

export function getHighlightElement(highlightId: string): HTMLElement | null {
  return document.querySelector(`mark[data-highlight-id="${highlightId}"]`);
}


export function scrollToHighlight(highlightId: string): void {
  const element = getHighlightElement(highlightId);
  if (element) {
    element.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    element.classList.add("highlight--flash");
    setTimeout(() => {
      element.classList.remove("highlight--flash");
    }, 1000);
  }
}

export function checkOverlap(
  highlight1: Highlight,
  highlight2: Highlight
): boolean {
  if (highlight1.containerId !== highlight2.containerId) {
    return false;
  }

  return (
    (highlight1.startOffset >= highlight2.startOffset &&
      highlight1.startOffset < highlight2.endOffset) ||
    (highlight1.endOffset > highlight2.startOffset &&
      highlight1.endOffset <= highlight2.endOffset) ||
    (highlight2.startOffset >= highlight1.startOffset &&
      highlight2.startOffset < highlight1.endOffset)
  );
}
