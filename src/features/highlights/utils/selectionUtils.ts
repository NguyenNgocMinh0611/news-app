import type { HighlightRange } from "../types";
export function getSelectedText(): HighlightRange | null {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) {
    return null;
  }

  const range = selection.getRangeAt(0);
  const text = selection.toString().trim();

  if (!text) {
    return null;
  }

  const container = range.commonAncestorContainer;
  const parentElement =
    container.nodeType === Node.TEXT_NODE
      ? container.parentElement
      : (container as Element);

  if (!parentElement) {
    return null;
  }

  const contentContainer = parentElement.closest("p, .article-content__text");
  if (!contentContainer) {
    return null;
  }

  let containerId = contentContainer.getAttribute("data-highlight-container");
  if (!containerId) {
    containerId = `highlight-container-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)}`;
    contentContainer.setAttribute("data-highlight-container", containerId);
  }

  const selectedText = text;

  const beforeRange = document.createRange();
  beforeRange.selectNodeContents(contentContainer);
  beforeRange.setEnd(range.startContainer, range.startOffset);
  const startOffset = beforeRange.toString().length;

  const endOffset = startOffset + selectedText.length;

  return {
    startOffset,
    endOffset,
    containerId,
    text: selectedText,
  };
}


export function isValidSelection(selection: Selection | null): boolean {
  if (!selection || selection.isCollapsed) {
    return false;
  }

  const text = selection.toString().trim();
  if (!text || text.length < 2) {
    return false;
  }

  const range = selection.getRangeAt(0);
  const container = range.commonAncestorContainer;
  const element =
    container.nodeType === Node.TEXT_NODE
      ? container.parentElement
      : (container as Element);

  if (!element) {
    return false;
  }

  const isInArticle = element.closest(".article-content");
  return !!isInArticle;
}

export function clearSelection(): void {
  const selection = window.getSelection();
  if (selection) {
    selection.removeAllRanges();
  }
}


export function getSelectionRect(): DOMRect | null {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) {
    return null;
  }

  const range = selection.getRangeAt(0);
  return range.getBoundingClientRect();
}
