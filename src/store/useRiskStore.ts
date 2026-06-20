import { create } from 'zustand'
import type { RiskItem, RiskLevel, PerCaseData } from '@/types'
import { getStorage, setStorage } from '@/utils/storage'
import { useCaseStore } from './useCaseStore'
import { defaultRiskItems } from '@/mock/mockRisks'
import { genId } from '@/utils/id'

const STORAGE_KEY = 'implant-report:risks'

const getInitialRisksByCase = (): PerCaseData<RiskItem[]> => {
  const stored = getStorage<PerCaseData<RiskItem[]> | null>(STORAGE_KEY, null)
  return stored ?? {}
}

const cloneDefaultRisks = (): RiskItem[] => {
  return defaultRiskItems.map(r => ({ ...r, id: genId() }))
}

const getCurrentCaseId = (): string | null => {
  return useCaseStore.getState().currentCaseId
}

interface RiskState {
  risksByCase: PerCaseData<RiskItem[]>
  risks: RiskItem[]
}

interface RiskActions {
  getRisks(caseId?: string): RiskItem[]
  toggleRisk(id: string): void
  toggleRisk(caseId: string, id: string): void
  setRiskLevel(id: string, level: RiskLevel): void
  setRiskLevel(caseId: string, id: string, level: RiskLevel): void
  updateExplanation(id: string, text: string): void
  updateExplanation(caseId: string, id: string, text: string): void
  loadRisks(risks: RiskItem[]): void
  loadRisks(caseId: string, risks: RiskItem[]): void
  resetRisks(): void
  resetRisks(caseId: string): void
}

export type RiskStore = RiskState & RiskActions

export const useRiskStore = create<RiskStore>((set, get) => {
  const initialRisksByCase = getInitialRisksByCase()
  const initialCaseId = getCurrentCaseId()
  const initialRisks = initialCaseId ? (initialRisksByCase[initialCaseId] ?? []) : []

  const saveRisksByCase = (data: PerCaseData<RiskItem[]>) => {
    setStorage(STORAGE_KEY, data)
  }

  const resolveCaseId = (caseId?: string): string => {
    const id = caseId ?? getCurrentCaseId()
    if (!id) throw new Error('No current case selected')
    return id
  }

  const updateCaseRisks = (caseId: string, updater: (risks: RiskItem[]) => RiskItem[]) => {
    set(state => {
      const currentRisks = state.risksByCase[caseId] ?? cloneDefaultRisks()
      const nextRisks = updater(currentRisks)
      const risksByCase = { ...state.risksByCase, [caseId]: nextRisks }
      saveRisksByCase(risksByCase)
      const currentId = getCurrentCaseId()
      const risks = currentId === caseId ? nextRisks : state.risks
      return { risksByCase, risks }
    })
  }

  return {
    risksByCase: initialRisksByCase,
    risks: initialRisks,

    getRisks: (caseId?: string): RiskItem[] => {
      const id = resolveCaseId(caseId)
      const stored = get().risksByCase[id]
      if (stored) return stored
      const defaults = cloneDefaultRisks()
      updateCaseRisks(id, () => defaults)
      return defaults
    },

    toggleRisk: (...args: [string] | [string, string]): void => {
      const [caseId, id] = args.length === 2
        ? [args[0], args[1]]
        : [resolveCaseId(), args[0]]
      updateCaseRisks(caseId, (risks) =>
        risks.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r)
      )
    },

    setRiskLevel: (...args: [string, RiskLevel] | [string, string, RiskLevel]): void => {
      const [caseId, id, level] = args.length === 3
        ? [args[0], args[1], args[2]]
        : [resolveCaseId(), args[0], args[1]]
      updateCaseRisks(caseId, (risks) =>
        risks.map(r => r.id === id ? { ...r, level } : r)
      )
    },

    updateExplanation: (...args: [string, string] | [string, string, string]): void => {
      const [caseId, id, text] = args.length === 3
        ? [args[0], args[1], args[2]]
        : [resolveCaseId(), args[0], args[1]]
      updateCaseRisks(caseId, (risks) =>
        risks.map(r => r.id === id ? { ...r, explanation: text } : r)
      )
    },

    loadRisks: (...args: [RiskItem[]] | [string, RiskItem[]]): void => {
      const [caseId, risks] = args.length === 2
        ? [args[0], args[1]]
        : [resolveCaseId(), args[0]]
      updateCaseRisks(caseId, () => risks)
    },

    resetRisks: (caseId?: string): void => {
      const id = resolveCaseId(caseId)
      updateCaseRisks(id, () => cloneDefaultRisks())
    }
  }
})

useCaseStore.subscribe((state) => {
  const { currentCaseId } = state
  const store = useRiskStore.getState()
  let risks: RiskItem[] = []
  if (currentCaseId) {
    risks = store.risksByCase[currentCaseId] ?? []
  }
  if (store.risks !== risks) {
    useRiskStore.setState({ risks })
  }
})
