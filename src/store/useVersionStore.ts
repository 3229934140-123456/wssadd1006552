import { create } from 'zustand'
import type { PlanVersion, PlanSnapshot } from '@/types'
import { getStorage, setStorage } from '@/utils/storage'
import { genId } from '@/utils/id'
import { mockVersionsMap } from '@/mock/mockCases'
import { useMarkStore } from './useMarkStore'
import { useRiskStore } from './useRiskStore'

const STORAGE_KEY = 'implant-report:versions'

const getInitialVersions = (): PlanVersion[] => {
  const stored = getStorage<PlanVersion[] | null>(STORAGE_KEY, null)
  if (stored) return stored
  return Object.values(mockVersionsMap).flat()
}

interface VersionState {
  versions: PlanVersion[]
}

interface VersionActions {
  createVersion: (
    caseId: string,
    tag: string,
    tagLabel: string,
    name: string,
    changeReason: string,
    snapshot: PlanSnapshot
  ) => PlanVersion
  getVersionsByCase: (caseId: string) => PlanVersion[]
  getVersion: (id: string) => PlanVersion | undefined
  loadVersionSnapshot: (caseId: string, versionId: string) => void
}

export type VersionStore = VersionState & VersionActions

export const useVersionStore = create<VersionStore>((set, get) => {
  const initialVersions = getInitialVersions()

  const saveVersions = (versions: PlanVersion[]) => {
    setStorage(STORAGE_KEY, versions)
  }

  return {
    versions: initialVersions,

    createVersion: (caseId, tag, tagLabel, name, changeReason, snapshot) => {
      const newVersion: PlanVersion = {
        id: genId(),
        caseId,
        tag,
        tagLabel,
        name,
        changeReason,
        snapshot,
        createdAt: new Date().toISOString(),
        createdBy: 'current-user'
      }
      set(state => {
        const versions = [newVersion, ...state.versions]
        saveVersions(versions)
        return { versions }
      })
      return newVersion
    },

    getVersionsByCase: (caseId) => {
      return get()
        .versions
        .filter(v => v.caseId === caseId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    },

    getVersion: (id) => {
      return get().versions.find(v => v.id === id)
    },

    loadVersionSnapshot: (caseId, versionId) => {
      const version = get().versions.find(v => v.id === versionId && v.caseId === caseId)
      if (!version) return
      const { marks, riskItems } = version.snapshot
      useMarkStore.getState().loadMarks(caseId, marks)
      useRiskStore.getState().loadRisks(caseId, riskItems)
    }
  }
})
