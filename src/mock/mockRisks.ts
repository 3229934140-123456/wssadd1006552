import { RiskItem, RiskLevel } from '../types';
import { genId } from '../utils/id';
import { getPatientExplanation } from '../utils/riskExplanation';

interface RiskTemplate {
  category: string;
  name: string;
  description: string;
  defaultLevel: RiskLevel;
  enabled: boolean;
}

const riskTemplates: RiskTemplate[] = [
  {
    category: 'bone-deficiency',
    name: '骨量不足',
    description: '评估种植区域可用骨高度和骨宽度是否满足种植体植入要求，骨量不足可能需要植骨手术',
    defaultLevel: 'medium',
    enabled: true,
  },
  {
    category: 'sinus-floor',
    name: '窦底过低',
    description: '上颌窦底位置与种植区域的距离关系，过低可能需要行上颌窦底提升术',
    defaultLevel: 'low',
    enabled: true,
  },
  {
    category: 'adjacent-inflammation',
    name: '邻牙炎症',
    description: '缺牙区邻牙是否存在牙周炎、根尖周炎等炎症，可能影响种植体愈合',
    defaultLevel: 'medium',
    enabled: true,
  },
  {
    category: 'nerve-exposure',
    name: '神经暴露风险',
    description: '下牙槽神经管与种植区域的位置关系，避免手术中损伤神经导致麻木',
    defaultLevel: 'low',
    enabled: true,
  },
  {
    category: 'systemic-contraindication',
    name: '全身禁忌症',
    description: '患者全身健康状况是否存在手术禁忌，如未控制的高血压、糖尿病、心脏病等',
    defaultLevel: 'low',
    enabled: true,
  },
  {
    category: 'implant-space',
    name: '种植体空间不足',
    description: '缺牙间隙近远中距离是否足够容纳标准直径种植体，空间不足可能影响修复效果',
    defaultLevel: 'low',
    enabled: true,
  },
  {
    category: 'smoking-risk',
    name: '吸烟风险',
    description: '吸烟会影响口腔微循环和伤口愈合，显著增加种植失败风险',
    defaultLevel: 'medium',
    enabled: true,
  },
  {
    category: 'periodontal-status',
    name: '牙周状况',
    description: '全口牙周健康状况，活动性牙周炎患者需先行牙周治疗再行种植',
    defaultLevel: 'medium',
    enabled: true,
  },
];

export const defaultRiskItems: RiskItem[] = riskTemplates.map((template) => ({
  id: genId(),
  category: template.category,
  name: template.name,
  description: template.description,
  level: template.defaultLevel,
  explanation: getPatientExplanation(template.category, template.defaultLevel),
  enabled: template.enabled,
  createdAt: new Date().toISOString(),
}));

export function createRiskItem(
  category: string,
  name: string,
  description: string,
  level: RiskLevel,
  enabled: boolean = true
): RiskItem {
  return {
    id: genId(),
    category,
    name,
    description,
    level,
    explanation: getPatientExplanation(category, level),
    enabled,
    createdAt: new Date().toISOString(),
  };
}

export function cloneRiskItems(items: RiskItem[]): RiskItem[] {
  return items.map((item) => ({
    ...item,
    id: genId(),
  }));
}

export function updateRiskLevel(
  risks: RiskItem[],
  riskId: string,
  newLevel: RiskLevel
): RiskItem[] {
  return risks.map((risk) =>
    risk.id === riskId
      ? {
          ...risk,
          level: newLevel,
          explanation: getPatientExplanation(risk.category, newLevel),
        }
      : risk
  );
}
