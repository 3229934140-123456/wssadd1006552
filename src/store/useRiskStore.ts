import { create } from 'zustand'
import type { RiskItem, RiskLevel } from '@/types'

interface RiskState {
  risks: RiskItem[]
}

interface RiskActions {
  toggleRisk: (id: string) => void
  setRiskLevel: (id: string, level: RiskLevel) => void
  updateExplanation: (id: string, text: string) => void
  resetRisks: () => void
  loadRisks: (risks: RiskItem[]) => void
}

export type RiskStore = RiskState & RiskActions

export const useRiskStore = create<RiskStore>((set) => ({
  risks: [],

  toggleRisk: (id) => {
    set(state => ({
      risks: state.risks.map(r =>
        r.id === id ? { ...r, enabled: !r.enabled } : r
      )
    }))
  },

  setRiskLevel: (id, level) => {
    set(state => ({
      risks: state.risks.map(r =>
        r.id === id ? { ...r, level } : r
      )
    }))
  },

  updateExplanation: (id, text) => {
    set(state => ({
      risks: state.risks.map(r =>
        r.id === id ? { ...r, explanation: text } : r
      )
    }))
  },

  resetRisks: () => {
    set({ risks: [] })
  },

  loadRisks: (risks) => {
    set({ risks })
  }
}))
