import { create } from 'zustand'
import type { CaseItem, Patient } from '@/types'
import { mockCases } from '@/mock/mockCases'

interface CaseState {
  cases: CaseItem[]
  currentCaseId: string | null
}

interface CaseActions {
  createCase: (patient: Patient, missingTeeth: number[]) => CaseItem
  setCurrentCase: (id: string | null) => void
  updateCase: (id: string, patch: Partial<CaseItem>) => void
  deleteCase: (id: string) => void
  getCase: (id: string) => CaseItem | undefined
}

export type CaseStore = CaseState & CaseActions

const generateId = () => `case-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

export const useCaseStore = create<CaseStore>((set, get) => ({
  cases: mockCases,
  currentCaseId: mockCases.length > 0 ? mockCases[0].id : null,

  createCase: (patient, missingTeeth) => {
    const now = new Date().toISOString()
    const newCase: CaseItem = {
      id: generateId(),
      patient,
      missingTeeth,
      createdAt: now,
      updatedAt: now,
      status: 'draft'
    }
    set(state => ({
      cases: [newCase, ...state.cases],
      currentCaseId: newCase.id
    }))
    return newCase
  },

  setCurrentCase: (id) => {
    set({ currentCaseId: id })
  },

  updateCase: (id, patch) => {
    set(state => ({
      cases: state.cases.map(c =>
        c.id === id
          ? { ...c, ...patch, updatedAt: new Date().toISOString() }
          : c
      )
    }))
  },

  deleteCase: (id) => {
    set(state => ({
      cases: state.cases.filter(c => c.id !== id),
      currentCaseId: state.currentCaseId === id ? null : state.currentCaseId
    }))
  },

  getCase: (id) => {
    return get().cases.find(c => c.id === id)
  }
}))
