import { CaseItem, Patient, PlanVersion, Mark, RiskItem, CBCTScan } from '../types';
import { genId } from '../utils/id';
import { defaultRiskItems } from './mockRisks';

const patients: Patient[] = [
  {
    id: genId(),
    name: '张伟',
    gender: 'male',
    age: 45,
    phone: '138****1234',
    chiefComplaint: '右上后牙缺失3个月，要求修复',
    pastMedicalHistory: '高血压病史5年，口服降压药，血压控制良好',
    allergyHistory: '青霉素过敏',
  },
  {
    id: genId(),
    name: '李静',
    gender: 'female',
    age: 38,
    phone: '139****5678',
    chiefComplaint: '左下磨牙缺失半年，咀嚼不便',
    pastMedicalHistory: '体健，无慢性病',
    allergyHistory: '无',
  },
  {
    id: genId(),
    name: '王建国',
    gender: 'male',
    age: 62,
    phone: '137****9012',
    chiefComplaint: '多颗牙缺失，要求种植修复',
    pastMedicalHistory: '糖尿病史10年，胰岛素治疗，血糖控制可',
    allergyHistory: '磺胺类药物过敏',
  },
  {
    id: genId(),
    name: '刘芳',
    gender: 'female',
    age: 29,
    phone: '136****3456',
    chiefComplaint: '门牙外伤缺失，影响美观',
    pastMedicalHistory: '体健',
    allergyHistory: '无',
  },
];

function createMockMarks(caseIndex: number): Mark[] {
  const baseSliceIndex = 50 + caseIndex * 10;
  const marks: Mark[] = [];
  const now = new Date().toISOString();

  marks.push({
    id: genId(),
    type: 'missing-tooth',
    sliceIndex: baseSliceIndex,
    color: '#FF6B6B',
    points: [
      { x: 200, y: 150 },
      { x: 280, y: 150 },
      { x: 280, y: 220 },
      { x: 200, y: 220 },
    ],
    label: caseIndex === 0 ? '右上第一磨牙' : caseIndex === 1 ? '左下第一磨牙' : caseIndex === 2 ? '左上后牙区' : '右上中切牙',
    createdAt: now,
  } as Mark);

  if (caseIndex % 2 === 0) {
    marks.push({
      id: genId(),
      type: 'maxillary-sinus',
      sliceIndex: baseSliceIndex + 5,
      color: '#4ECDC4',
      points: [
        { x: 100, y: 50 },
        { x: 350, y: 50 },
        { x: 350, y: 130 },
        { x: 280, y: 140 },
        { x: 100, y: 120 },
      ],
      label: caseIndex === 0 ? '右侧上颌窦' : '左侧上颌窦',
      createdAt: now,
    } as Mark);
  }

  if (caseIndex % 2 === 1) {
    marks.push({
      id: genId(),
      type: 'nerve-canal',
      sliceIndex: baseSliceIndex + 3,
      color: '#FFE66D',
      points: [
        { x: 50, y: 300 },
        { x: 400, y: 280 },
        { x: 400, y: 320 },
        { x: 50, y: 340 },
      ],
      label: '左侧下牙槽神经管',
      createdAt: now,
    } as Mark);
  }

  const boneHeightValues = [8.0, 10.0, 12.5, 9.5];
  marks.push({
    id: genId(),
    type: 'bone-height',
    sliceIndex: baseSliceIndex,
    color: '#A8E6CF',
    startPoint: { x: 240, y: 220 },
    endPoint: { x: 240, y: 220 + boneHeightValues[caseIndex] * 10 },
    value_mm: boneHeightValues[caseIndex],
    createdAt: now,
  } as Mark);

  const boneWidthValues = [5.2, 7.5, 9.0, 6.8];
  marks.push({
    id: genId(),
    type: 'bone-width',
    sliceIndex: baseSliceIndex,
    color: '#DDA0DD',
    startPoint: { x: 200, y: 280 },
    endPoint: { x: 200 + boneWidthValues[caseIndex] * 10, y: 280 },
    value_mm: boneWidthValues[caseIndex],
    createdAt: now,
  } as Mark);

  const adjacentToothNumbers = [
    [15, 17],
    [35, 37],
    [24, 26],
    [11, 13],
  ];
  const apexRelations: Array<'normal' | 'close' | 'overlap'> = ['normal', 'close', 'normal', 'overlap'];
  adjacentToothNumbers[caseIndex].forEach((toothNum, idx) => {
    marks.push({
      id: genId(),
      type: 'adjacent-tooth',
      sliceIndex: baseSliceIndex,
      color: '#87CEEB',
      position: { x: idx === 0 ? 180 : 300, y: 200 },
      apexRelation: apexRelations[(caseIndex + idx) % 3],
      toothNumber: toothNum,
      createdAt: now,
    } as Mark);
  });

  return marks;
}

function createMockVersion(
  caseId: string,
  tagIndex: number,
  marks: Mark[],
  riskItems: RiskItem[]
): PlanVersion {
  const tags: Array<'initial' | 'consultation' | 'preoperative'> = ['initial', 'consultation', 'preoperative'];
  const tagLabels = ['初诊方案', '会诊方案', '术前方案'];
  const tag = tags[tagIndex];
  const baseTime = Date.now() - (2 - tagIndex) * 86400000;

  return {
    id: genId(),
    caseId: caseId,
    tag: tag,
    tagLabel: tagLabels[tagIndex],
    name: `${tagLabels[tagIndex]}v1.${tagIndex}`,
    createdAt: new Date(baseTime).toISOString(),
    createdBy: '张医生',
    changeReason: tagIndex === 0 ? '初始方案' : tagIndex === 1 ? '根据患者反馈调整种植体型号' : '完善术前准备细节',
    snapshot: {
      marks: JSON.parse(JSON.stringify(marks)),
      riskItems: JSON.parse(JSON.stringify(riskItems)),
    },
  };
}

function createMockCBCTScans(caseId: string, caseIndex: number): CBCTScan[] {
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

const mockCaseMissingTeeth: number[][] = [
  [16],
  [36],
  [24, 25, 26],
  [12],
];

const mockCaseStatuses: Array<'draft' | 'planning' | 'completed'> = ['draft', 'planning', 'completed', 'planning'];

function createCaseRisks(caseIndex: number): RiskItem[] {
  const riskLevelMatrix: Array<Array<'low' | 'medium' | 'high'>> = [
    ['high', 'medium', 'medium', 'low', 'medium', 'low', 'medium', 'high'],
    ['medium', 'low', 'low', 'high', 'low', 'medium', 'low', 'medium'],
    ['high', 'high', 'medium', 'medium', 'high', 'medium', 'high', 'high'],
    ['low', 'low', 'medium', 'low', 'low', 'low', 'low', 'medium'],
  ];
  return defaultRiskItems.map((r, idx) => ({
    ...r,
    id: genId(),
    level: riskLevelMatrix[caseIndex][idx],
    enabled: idx !== 3,
  }));
}

export const mockCases: CaseItem[] = patients.map((patient, idx) => {
  const caseId = genId();
  const cbctScans = createMockCBCTScans(caseId, idx);
  const marks = createMockMarks(idx);
  const riskItems = createCaseRisks(idx);

  const versions: PlanVersion[] = [];
  for (let i = 0; i <= (idx % 3); i++) {
    versions.push(createMockVersion(caseId, i, marks, riskItems));
  }

  const baseCreatedAt = Date.now() - (4 - idx) * 86400000;
  const baseUpdatedAt = Date.now() - idx * 86400000;

  const caseItem: CaseItem = {
    id: caseId,
    patientId: patient.id,
    patient: patient,
    missingTeeth: mockCaseMissingTeeth[idx],
    status: mockCaseStatuses[idx],
    createdAt: new Date(baseCreatedAt).toISOString(),
    updatedAt: new Date(baseUpdatedAt).toISOString(),
    currentVersionId: versions.length > 0 ? versions[versions.length - 1].id : undefined,
    cbctScanId: cbctScans.length > 0 ? cbctScans[0].id : undefined,
  };

  return caseItem;
});

export const mockCBCTMap: { [caseId: string]: CBCTScan[] } = {};
export const mockMarksMap: { [caseId: string]: Mark[] } = {};
export const mockRisksMap: { [caseId: string]: RiskItem[] } = {};
export const mockVersionsMap: { [caseId: string]: PlanVersion[] } = {};

mockCases.forEach((caseItem, idx) => {
  const cbctScans = createMockCBCTScans(caseItem.id, idx);
  const marks = createMockMarks(idx);
  const riskItems = createCaseRisks(idx);

  const versions: PlanVersion[] = [];
  for (let i = 0; i <= (idx % 3); i++) {
    versions.push(createMockVersion(caseItem.id, i, marks, riskItems));
  }

  mockCBCTMap[caseItem.id] = cbctScans;
  mockMarksMap[caseItem.id] = marks;
  mockRisksMap[caseItem.id] = riskItems;
  mockVersionsMap[caseItem.id] = versions;
});

export function getMockCaseById(caseId: string): CaseItem | undefined {
  return mockCases.find((c) => c.id === caseId);
}

export function getMockCBCTByCaseId(caseId: string): CBCTScan[] {
  return mockCBCTMap[caseId] || [];
}

export function getMockMarksByCaseId(caseId: string): Mark[] {
  return mockMarksMap[caseId] || [];
}

export function getMockRisksByCaseId(caseId: string): RiskItem[] {
  return mockRisksMap[caseId] || [];
}

export function getMockVersionsByCaseId(caseId: string): PlanVersion[] {
  return mockVersionsMap[caseId] || [];
}
