import { CBCTScan } from '../types';
import { genId } from '../utils/id';

export const mockCaseIds = ['case-001', 'case-002', 'case-003', 'case-004'];

export function createMockCBCTScans(caseId: string, caseIndex: number): CBCTScan[] {
  const scans: CBCTScan[] = [];
  const baseTime = Date.now() - (4 - caseIndex) * 86400000;
  const deviceModels = ['KaVo 3D eXam', 'Planmeca ProMax', 'Sirona Galileos', 'Carestream CS8100'];
  const scanCount = caseIndex % 2 === 0 ? 2 : 1;

  for (let i = 0; i < scanCount; i++) {
    const scanDate = new Date(baseTime - i * 30 * 86400000);
    const dateStr = scanDate.toISOString().slice(0, 10);
    scans.push({
      id: genId(),
      caseId: caseId,
      name: `CBCT-${dateStr}`,
      uploadDate: scanDate.toISOString(),
      device: deviceModels[caseIndex % deviceModels.length],
      sliceCount: 300 + caseIndex * 50 + i * 20,
      note: i === 0 ? '初诊检查' : '复诊复查',
    });
  }
  return scans;
}

const mockCBCTByCaseMap: { [caseId: string]: CBCTScan[] } = {};
const allMockCBCTScans: CBCTScan[] = [];

mockCaseIds.forEach((caseId, index) => {
  const scans = createMockCBCTScans(caseId, index);
  mockCBCTByCaseMap[caseId] = scans;
  allMockCBCTScans.push(...scans);
});

export function getMockCBCTScans(): CBCTScan[] {
  return allMockCBCTScans;
}

export function getMockCBCTById(id: string): CBCTScan | undefined {
  return allMockCBCTScans.find((scan) => scan.id === id);
}

export function getMockCBCTByCaseId(caseId: string): CBCTScan[] {
  return mockCBCTByCaseMap[caseId] || [];
}

export { mockCBCTByCaseMap as mockCBCTMap };
