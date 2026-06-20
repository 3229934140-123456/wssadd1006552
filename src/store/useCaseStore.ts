import { create } from 'zustand'
import type { CaseItem, Patient } from '@/types'
import { mockCases } from '@/mock/mockCases'
import { getStorage, setStorage } from '@/utils/storage'
import { genId } from '@/utils/id'

const STORAGE_KEY = 'implant-report:cases'

const getInitialCases = (): CaseItem[] => {
  const stored = getStorage<CaseItem[] | null>(STORAGE_KEY, null)
  return stored ?? mockCases
}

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
  setCurrentCBCT: (caseId: string, cbctId: string) => void
}

export type CaseStore = CaseState & CaseActions

export const useCaseStore = create<CaseStore>((set, get) => {
  const initialCases = getInitialCases()

  const saveCases = (cases: CaseItem[]) => {
    setStorage(STORAGE_KEY, cases)
  }

  return {
    cases: initialCases,
    currentCaseId: initialCases.length > 0 ? initialCases[0].id : null,

    createCase: (patient, missingTeeth) => {
      const now = new Date().toISOString()
      const newCase: CaseItem = {
        id: genId(),
        patient,
        missingTeeth,
        createdAt: now,
        updatedAt: now,
        status: 'draft'
      }
      set(state => {
        const cases = [newCase, ...state.cases]
        saveCases(cases)
        return { cases, currentCaseId: newCase.id }
      })
      return newCase
    },

    setCurrentCase: (id) => {
      set({ currentCaseId: id })
    },

    updateCase: (id, patch) => {
      set(state => {
        const cases = state.cases.map(c =>
          c.id === id
            ? { ...c, ...patch, updatedAt: new Date().toISOString() }
            : c
        )
        saveCases(cases)
        return { cases }
      })
    },

    deleteCase: (id) => {
      set(state => {
        const cases = state.cases.filter(c => c.id !== id)
        saveCases(cases)
        return {
          cases,
          currentCaseId: state.currentCaseId === id ? null : state.currentCaseId
        }
      })
    },

    getCase: (id) => {
      return get().cases.find(c => c.id === id)
    },

    setCurrentCBCT: (caseId, cbctId) => {
      set(state => {
        const cases = state.cases.map(c =>
          c.id === caseId
            ? { ...c, cbctScanId: cbctId, updatedAt: new Date().toISOString() }
            : c
        )
        saveCases(cases)
        return { cases }
      })
    }
  }
})
