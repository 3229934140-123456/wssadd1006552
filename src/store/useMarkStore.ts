import { create } from 'zustand'
import type { Mark, MarkType, PerCaseData } from '@/types'
import { getStorage, setStorage } from '@/utils/storage'
import { genId } from '@/utils/id'
import { useCaseStore } from './useCaseStore'

const STORAGE_KEY = 'implant-report:marks'

type MarkInput = Omit<Mark, 'id' | 'createdAt'> & { id?: string; createdAt?: string }

const getInitialMarksByCase = (): PerCaseData<Mark[]> => {
  const stored = getStorage<PerCaseData<Mark[]> | null>(STORAGE_KEY, null)
  return stored ?? {}
}

const getCurrentCaseId = (): string | null => {
  return useCaseStore.getState().currentCaseId
}

interface MarkState {
  marksByCase: PerCaseData<Mark[]>
  marks: Mark[]
  currentSlice: number
  activeTool: MarkType | null
  currentVersionId: string | null
}

interface MarkActions {
  addMark(mark: MarkInput): Mark
  addMark(caseId: string, mark: MarkInput): Mark
  removeMark(markId: string): void
  removeMark(caseId: string, markId: string): void
  updateMark(markId: string, patch: Partial<Mark>): void
  updateMark(caseId: string, markId: string, patch: Partial<Mark>): void
  clearMarks(): void
  clearMarks(caseId: string): void
  loadMarks(marks: Mark[]): void
  loadMarks(caseId: string, marks: Mark[]): void
  getMarks(caseId?: string): Mark[]
  setSlice: (index: number) => void
  setActiveTool: (tool: MarkType | null) => void
  setCurrentVersionId: (id: string | null) => void
}

export type MarkStore = MarkState & MarkActions

export const useMarkStore = create<MarkStore>((set, get) => {
  const initialMarksByCase = getInitialMarksByCase()
  const initialCaseId = getCurrentCaseId()
  const initialMarks = initialCaseId ? (initialMarksByCase[initialCaseId] ?? []) : []

  const saveMarksByCase = (data: PerCaseData<Mark[]>) => {
    setStorage(STORAGE_KEY, data)
  }

  const updateCaseMarks = (caseId: string, updater: (marks: Mark[]) => Mark[]) => {
    set(state => {
      const nextMarks = updater(state.marksByCase[caseId] ?? [])
      const marksByCase = { ...state.marksByCase, [caseId]: nextMarks }
      saveMarksByCase(marksByCase)
      const currentId = getCurrentCaseId()
      const marks = currentId === caseId ? nextMarks : state.marks
      return { marksByCase, marks }
    })
  }

  const resolveCaseId = (caseId?: string): string => {
    const id = caseId ?? getCurrentCaseId()
    if (!id) throw new Error('No current case selected')
    return id
  }

  return {
    marksByCase: initialMarksByCase,
    marks: initialMarks,
    currentSlice: 0,
    activeTool: null,
    currentVersionId: null,

    addMark: (...args: [MarkInput] | [string, MarkInput]): Mark => {
      const [caseId, mark] = args.length === 2
        ? [args[0], args[1]]
        : [resolveCaseId(), args[0]]
      const newMark = {
        ...mark,
        id: mark.id ?? genId(),
        createdAt: mark.createdAt ?? new Date().toISOString()
      } as Mark
      updateCaseMarks(caseId, (marks) => [...marks, newMark])
      return newMark
    },

    removeMark: (...args: [string] | [string, string]): void => {
      const [caseId, markId] = args.length === 2
        ? [args[0], args[1]]
        : [resolveCaseId(), args[0]]
      updateCaseMarks(caseId, (marks) => marks.filter(m => m.id !== markId))
    },

    updateMark: (...args: [string, Partial<Mark>] | [string, string, Partial<Mark>]): void => {
      const [caseId, markId, patch] = args.length === 3
        ? [args[0], args[1], args[2]]
        : [resolveCaseId(), args[0], args[1]]
      updateCaseMarks(caseId, (marks) =>
        marks.map(m => m.id === markId ? ({ ...m, ...patch } as Mark) : m)
      )
    },

    clearMarks: (caseId?: string): void => {
      const id = resolveCaseId(caseId)
      updateCaseMarks(id, () => [])
    },

    loadMarks: (...args: [Mark[]] | [string, Mark[]]): void => {
      const [caseId, marks] = args.length === 2
        ? [args[0], args[1]]
        : [resolveCaseId(), args[0]]
      updateCaseMarks(caseId, () => marks)
    },

    getMarks: (caseId?: string): Mark[] => {
      const id = caseId ?? getCurrentCaseId()
      if (!id) return []
      return get().marksByCase[id] ?? []
    },

    setSlice: (index) => {
      set({ currentSlice: index })
    },

    setActiveTool: (tool) => {
      set({ activeTool: tool })
    },

    setCurrentVersionId: (id) => {
      set({ currentVersionId: id })
    }
  }
})

useCaseStore.subscribe((state) => {
  const { currentCaseId } = state
  const store = useMarkStore.getState()
  const marks = currentCaseId ? (store.marksByCase[currentCaseId] ?? []) : []
  if (store.marks !== marks) {
    useMarkStore.setState({ marks })
  }
})
