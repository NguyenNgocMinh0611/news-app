export * from "./types";
export {
  addHighlight,
  updateHighlight,
  removeHighlight,
  updateNote,
  deleteNote,
  setActiveHighlight,
  clearArticleHighlights,
  clearAllHighlights,
} from "@/store/slice/HighlightSlice";
export { useHighlight } from "./hooks/useHighlight";
export { useTextSelection } from "./hooks/useTextSelection";
