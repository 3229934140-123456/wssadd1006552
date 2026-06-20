import { create } from 'zustand';
import type { CBCTScan } from '@/types';
import { getMockCBCTScans } from '@/mock/mockCBCT';
import { getStorage, setStorage } from '@/utils/storage';
import { genId } from '@/utils/id';

const STORAGE_KEY = 'implant-report:cbct-scans';

const getInitialScans = (): CBCTScan[] => {
  const stored = getStorage<CBCTScan[] | null>(STORAGE_KEY, null);
  if (Array.isArray(stored)) {
    return stored;
  }
  return getMockCBCTScans();
};

interface CBCTState {
  scans: CBCTScan[];
}

interface CBCTActions {
  addScan: (caseId: string, data: Omit<CBCTScan, 'id' | 'caseId' | 'uploadDate'>) => CBCTScan;
  getScansByCase: (caseId: string) => CBCTScan[];
  getScan: (id: string) => CBCTScan | undefined;
  updateScan: (id: string, patch: Partial<CBCTScan>) => void;
  deleteScan: (id: string) => void;
  getDefaultScanForCase: (caseId: string, cbctScanId?: string) => CBCTScan | undefined;
}

export type CBCTStore = CBCTState & CBCTActions;

export const useCBCTStore = create<CBCTStore>((set, get) => {
  const initialScans = getInitialScans();

  const saveScans = (scans: CBCTScan[]) => {
    setStorage(STORAGE_KEY, scans);
  };

  return {
    scans: initialScans,

    addScan: (caseId, data) => {
      const newScan: CBCTScan = {
        id: genId(),
        caseId,
        uploadDate: new Date().toISOString(),
        ...data,
      };
      set(state => {
        const scans = [...state.scans, newScan];
        saveScans(scans);
        return { scans };
      });
      return newScan;
    },

    getScansByCase: (caseId) => {
      return get().scans.filter(s => s.caseId === caseId);
    },

    getScan: (id) => {
      return get().scans.find(s => s.id === id);
    },

    updateScan: (id, patch) => {
      set(state => {
        const scans = state.scans.map(s =>
          s.id === id ? { ...s, ...patch } : s
        );
        saveScans(scans);
        return { scans };
      });
    },

    deleteScan: (id) => {
      set(state => {
        const scans = state.scans.filter(s => s.id !== id);
        saveScans(scans);
        return { scans };
      });
    },

    getDefaultScanForCase: (caseId, cbctScanId) => {
      const caseScans = get().scans.filter(s => s.caseId === caseId);
      if (caseScans.length === 0) return undefined;
      if (cbctScanId) {
        const specified = caseScans.find(s => s.id === cbctScanId);
        if (specified) return specified;
      }
      return caseScans[0];
    },
  };
});
