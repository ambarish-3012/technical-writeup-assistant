/**
 * Zustand store for managing application state
 */

import { create } from 'zustand'

interface Article {
  id: string
  title: string
  topic: string
  audience: string
  style: string
  depth: string
  user_notes?: string
  outline?: any
  sections?: any[]
}

interface AppState {
  currentArticle: Article | null
  setCurrentArticle: (article: Article | null) => void
  updateArticle: (updates: Partial<Article>) => void
}

export const useAppStore = create<AppState>((set) => ({
  currentArticle: null,
  setCurrentArticle: (article) => set({ currentArticle: article }),
  updateArticle: (updates) =>
    set((state) => ({
      currentArticle: state.currentArticle
        ? { ...state.currentArticle, ...updates }
        : null,
    })),
}))
