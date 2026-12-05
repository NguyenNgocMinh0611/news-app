import { useEffect, useRef, useState } from "react";
import type { Highlight } from "../types";
import "@/styles/NoteModal.scss";

interface NoteModalProps {
  highlight: Highlight;
  onSave: (note: string) => void;
  onDelete: () => void;
  onClose: () => void;
}

export function NoteModal({
  highlight,
  onSave,
  onDelete,
  onClose,
}: NoteModalProps) {
  const [note, setNote] = useState(highlight.note ?? "");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);
  const hasNote = Boolean(highlight.note?.trim());
  return (
    <div className="note-modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}>
      <section className="note-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="note-modal-title"
      >
        <header className="note-modal__header">
          <h2 className="note-modal__title" id="note-modal-title">
            {hasNote ? "Ghi chú highlight" : "Thêm ghi chú"}
          </h2>
          <button className="note-modal__close"
            type="button"
            onClick={onClose}
            aria-label="Đóng"
          >×
          </button>
        </header>
        <p className="note-modal__highlight-label">Đoạn được highlight</p>
        <blockquote className="note-modal__highlight">
          {highlight.text}
        </blockquote>
        <label className="note-modal__label" htmlFor="note-modal-text">
          Ghi chú của bạn
        </label>
        <textarea
          ref={textareaRef}
          id="note-modal-text" className="note-modal__textarea"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Viết ghi chú cho đoạn highlight..."
          rows={5}
        />
        <footer className="note-modal__actions">
          {hasNote && (
            <button className="note-modal__delete" type="button"
              onClick={onDelete}
            > Xóa ghi chú
            </button>
          )}
          <div className="note-modal__actions-end">
            <button
              className="note-modal__cancel"
              type="button"
              onClick={onClose}
            > Hủy
            </button>
            <button
              className="note-modal__save"
              type="button"
              onClick={() => onSave(note)}
              disabled={!note.trim()}
            >Lưu
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}
