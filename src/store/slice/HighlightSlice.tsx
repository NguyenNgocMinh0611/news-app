import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Highlight } from "@/features/highlights/types";

interface HighlightState {
  highlights: Highlight[];
  activeHighlightId: string | null; 
}

const STORAGE_KEY = "news_app_highlights";

function loadHighlightsFromStorage(): Highlight[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error("Failed to load highlights from localStorage:", error);
  }
  return [];
}

function saveHighlightsToStorage(highlights: Highlight[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(highlights));
  } catch (error) {
    console.error("Failed to save highlights to localStorage:", error);
  }
}

const initialState: HighlightState = {
  highlights: loadHighlightsFromStorage(),
  activeHighlightId: null,
};

export const highlightSlice = createSlice({
  name: "highlight",
  initialState,
  reducers: {
    addHighlight: (
      state,
      action: PayloadAction<Omit<Highlight, "id" | "createdAt"> & { id?: string }>
    ) => {
      const newHighlight: Highlight = {
        ...action.payload,
        id: action.payload.id ?? crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      state.highlights.push(newHighlight);
      saveHighlightsToStorage(state.highlights);
    },

    updateHighlight: (
      state,
      action: PayloadAction<{ id: string; updates: Partial<Highlight> }>
    ) => {
      const index = state.highlights.findIndex(
        (h) => h.id === action.payload.id
      );
      if (index !== -1) {
        state.highlights[index] = {
          ...state.highlights[index],
          ...action.payload.updates,
          updatedAt: new Date().toISOString(),
        };
        saveHighlightsToStorage(state.highlights);
      }
    },

    removeHighlight: (state, action: PayloadAction<string>) => {
      state.highlights = state.highlights.filter(
        (h) => h.id !== action.payload
      );
      if (state.activeHighlightId === action.payload) {
        state.activeHighlightId = null;
      }
      saveHighlightsToStorage(state.highlights);
    },

    updateNote: (
      state,
      action: PayloadAction<{ highlightId: string; note: string }>
    ) => {
      const index = state.highlights.findIndex(
        (h) => h.id === action.payload.highlightId
      );
      if (index !== -1) {
        state.highlights[index].note = action.payload.note;
        state.highlights[index].updatedAt = new Date().toISOString();
        saveHighlightsToStorage(state.highlights);
      }
    },

    deleteNote: (state, action: PayloadAction<string>) => {
      const index = state.highlights.findIndex(
        (h) => h.id === action.payload
      );
      if (index !== -1) {
        delete state.highlights[index].note;
        delete state.highlights[index].updatedAt;
        saveHighlightsToStorage(state.highlights);
      }
    },

    setActiveHighlight: (state, action: PayloadAction<string | null>) => {
      state.activeHighlightId = action.payload;
    },

    clearArticleHighlights: (state, action: PayloadAction<string>) => {
      state.highlights = state.highlights.filter(
        (h) => h.articleId !== action.payload
      );
      saveHighlightsToStorage(state.highlights);
    },

    clearAllHighlights: (state) => {
      state.highlights = [];
      state.activeHighlightId = null;
      saveHighlightsToStorage([]);
    },
  },
});

export const {
  addHighlight,
  updateHighlight,
  removeHighlight,
  updateNote,
  deleteNote,
  setActiveHighlight,
  clearArticleHighlights,
  clearAllHighlights,
} = highlightSlice.actions;

export default highlightSlice.reducer;
