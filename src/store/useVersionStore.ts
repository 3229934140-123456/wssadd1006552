import { create } from 'zustand'
import type { PlanVersion, PlanSnapshot } from '@/types'

interface VersionState {
  versions: PlanVersion[]
  currentVersionId: string | null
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
  loadVersion: (id: string) => PlanVersion | undefined
  compareVersions: (id1: string, id2: string) => { v1: PlanVersion | undefined; v2: PlanVersion | undefined }
  getVersionsByCase: (caseId: string) => PlanVersion[]
}

export type VersionStore = VersionState & VersionActions

const generateId = () => `version-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

export const useVersionStore = create<VersionStore>((set, get) => ({
  versions: [],
  currentVersionId: null,

  createVersion: (caseId, tag, tagLabel, name, changeReason, snapshot) => {
    const newVersion: PlanVersion = {
      id: generateId(),
      caseId,
      tag,
      tagLabel,
      name,
      changeReason,
      snapshot,
      createdAt: new Date().toISOString(),
      createdBy: 'current-user'
    }
    set(state => ({
      versions: [newVersion, ...state.versions],
      currentVersionId: newVersion.id
    }))
    return newVersion
  },

  loadVersion: (id) => {
    const version = get().versions.find(v => v.id === id)
    if (version) {
      set({ currentVersionId: id })
    }
    return version
  },

  compareVersions: (id1, id2) => {
    const { versions } = get()
    return {
      v1: versions.find(v => v.id === id1),
      v2: versions.find(v => v.id === id2)
    }
  },

  getVersionsByCase: (caseId) => {
    return get()
      .versions
      .filter(v => v.caseId === caseId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }
}))
