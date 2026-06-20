import { create } from 'zustand'
import type { Mark, MarkType } from '@/types'

interface MarkState {
  marks: Mark[]
  currentSlice: number
  activeTool: MarkType | null
  currentVersionId: string | null
}

interface MarkActions {
  addMark: (mark: Omit<Mark, 'id' | 'createdAt'> & { id?: string; createdAt?: string }) => Mark
  removeMark: (id: string) => void
  updateMark: (id: string, patch: Partial<Mark>) => void
  clearMarks: () => void
  setSlice: (index: number) => void
  setActiveTool: (tool: MarkType | null) => void
  loadMarks: (marks: Mark[]) => void
}

export type MarkStore = MarkState & MarkActions

const generateId = () => `mark-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

export const useMarkStore = create<MarkStore>((set) => ({
  marks: [],
  currentSlice: 0,
  activeTool: null,
  currentVersionId: null,

  addMark: (mark) => {
    const newMark = {
      ...mark,
      id: mark.id ?? generateId(),
      createdAt: mark.createdAt ?? new Date().toISOString()
    } as Mark
    set(state => ({
      marks: [...state.marks, newMark]
    }))
    return newMark
  },

  removeMark: (id) => {
    set(state => ({
      marks: state.marks.filter(m => m.id !== id)
    }))
  },

  updateMark: (id, patch) => {
    set(state => ({
      marks: state.marks.map(m =>
        m.id === id ? ({ ...m, ...patch } as Mark) : m
      )
    }))
  },

  clearMarks: () => {
    set({ marks: [] })
  },

  setSlice: (index) => {
    set({ currentSlice: index })
  },

  setActiveTool: (tool) => {
    set({ activeTool: tool })
  },

  loadMarks: (marks) => {
    set({ marks })
  }
}))
