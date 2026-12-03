import type { Highlight } from "../types";
import { HIGHLIGHT_COLORS } from "../types";
import { scrollToHighlight } from "../utils/highlightUtils";
import "@/styles/HighlightsSidebar.scss";

interface HighlightsSidebarProps {
  highlights: Highlight[];
  onSelect: (highlight: Highlight) => void;
  onDelete: (highlightId: string) => void;
}
export function HighlightsSidebar({
  highlights,onSelect, onDelete}: HighlightsSidebarProps) {
  return (
    <section className="highlights-sidebar" aria-labelledby="highlights-sidebar-title">
      <header className="highlights-sidebar__header">
        <h2 className="highlights-sidebar__title" id="highlights-sidebar-title">
          Highlights
        </h2>
        <span className="highlights-sidebar__count" aria-label={`${highlights.length} highlights`}>
          {highlights.length}
        </span>
      </header>
      {highlights.length === 0 ? (
        <p className="highlights-sidebar__empty">
          Bài viết chưa có highlight nào.
        </p>
      ) : (
        <ul className="highlights-sidebar__list">
          {highlights.map((highlight) => {
            const color = HIGHLIGHT_COLORS.find(
              (item) => item.color === highlight.color,
            );
            return (
              <li className="highlights-sidebar__item" key={highlight.id}>
                <button
                  className="highlights-sidebar__select"
                  type="button"
                  onClick={() => {
                    scrollToHighlight(highlight.id);
                    onSelect(highlight);
                  }}
                  aria-label={`Đi tới highlight: ${highlight.text}`}>
                  <span
                    className="highlights-sidebar__color"
                    style={{ backgroundColor: color?.hex ?? "#9ca3af" }}
                    aria-hidden="true"
                  />
                  <span className="highlights-sidebar__content">
                    <span className="highlights-sidebar__snippet">
                      {highlight.text}
                    </span>
                    {highlight.note?.trim() && (
                      <span className="highlights-sidebar__note">
                        {highlight.note}
                      </span>
                    )}
                  </span>
                </button>
                <button
                  className="highlights-sidebar__delete"
                  type="button"
                  onClick={() => onDelete(highlight.id)}
                  aria-label={`Xóa highlight: ${highlight.text}`}
                  title="Xóa highlight"
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
