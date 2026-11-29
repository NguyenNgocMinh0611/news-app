

export type HighlightColor = 'blue' | 'pink' | 'yellow';

export interface Highlight {
  id: string;
  articleId: string;
  color: HighlightColor;
  text: string; 
  startOffset: number; 
  endOffset: number; 
  containerId: string; 
  note?: string; 
  createdAt: string; 
  updatedAt?: string; 
}

export interface HighlightRange {
  startOffset: number;
  endOffset: number;
  containerId: string;
  text: string;
}

export interface NoteData {
  highlightId: string;
  text: string;
}

export interface HighlightColorConfig {
  color: HighlightColor;
  label: string;
  hex: string;
  bgColor: string;
}

export const HIGHLIGHT_COLORS: HighlightColorConfig[] = [
  {
    color: 'blue',
    label: 'Xanh',
    hex: '#3b82f6',
    bgColor: 'rgba(59, 130, 246, 0.3)',
  },
  {
    color: 'pink',
    label: 'Hồng',
    hex: '#ec4899',
    bgColor: 'rgba(236, 72, 153, 0.3)',
  },
  {
    color: 'yellow',
    label: 'Vàng',
    hex: '#fbbf24',
    bgColor: 'rgba(251, 191, 36, 0.3)',
  },
];
