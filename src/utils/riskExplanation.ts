import { RiskLevel } from '../types';

interface RiskExplanationMap {
  [type: string]: {
    [level in RiskLevel]: string;
  };
}

const riskExplanationMap: RiskExplanationMap = {
  'bone-deficiency': {
    low: '您的骨头条件基本够用，种植手术可以正常进行，就像在一块足够厚的土地上打桩一样稳固。',
    medium: '您的骨头高度或宽度稍微不够，就像地基稍浅一样，我们可能需要在种植时顺便补一点骨头材料，这样种植体会更稳固耐用。',
    high: '您的骨头量明显不足，就像要在太薄的地面上盖房子一样。建议先进行专门的植骨手术，等骨头长好后再进行种植，这样才能保证种植体的长期稳定。',
  },
  'sinus-floor': {
    low: '您的上颌窦位置较高，离种植区域还有一段安全距离，手术不会影响到这个空腔。',
    medium: '您的上颌窦底部稍微有点低，就像房间天花板比较矮一样。手术时需要轻轻把底部垫高一点，不会有太大影响。',
    high: '您的上颌窦底位置过低，就像天花板压得很低一样。需要先做一个上颌窦提升手术，把底部垫高，留出足够空间放种植体，这样才能保证安全和效果。',
  },
  'adjacent-inflammation': {
    low: '您旁边的牙齿都很健康，没有炎症问题，种植环境很理想。',
    medium: '您旁边的牙齿有轻微的牙周问题，就像邻居家有点小漏水一样。我们会先帮您做个清洁处理，避免影响到新种植的牙齿。',
    high: '您旁边的牙齿有明显的炎症或蛀牙，就像隔壁房子着火一样。必须先把邻牙的问题彻底治疗好，不然炎症会影响种植体的成活和长期使用。',
  },
  'nerve-exposure': {
    low: '您的下牙槽神经位置很深，离种植区域很远，手术时完全不会碰到，非常安全。',
    medium: '您的下牙槽神经离种植区域比较近，就像地下电缆离施工地点不远一样。我们会通过CT精确定位，选择合适的种植体长度，确保不会碰到神经。',
    high: '您的下牙槽神经位置非常浅，种植区域就在神经旁边。这就需要非常小心地操作，可能需要选择短一些的种植体，或者改变种植角度，确保万无一失。手术中您可能会有轻微感觉，但我们会尽量避免不适。',
  },
  'systemic-contraindication': {
    low: '您的全身健康状况良好，没有影响种植手术的慢性病，可以安心接受治疗。',
    medium: '您有一些基础疾病（如高血压、糖尿病等），目前控制得还不错。就像天气有点阴但不会下雨一样，手术当天我们会监测您的身体指标，确保在安全范围内进行。',
    high: '您的全身情况暂时不太适合手术，比如血糖控制不好、心脏问题不稳定等。就像暴风雨天不宜外出一样，建议您先到内科把基础疾病调整好，等身体条件稳定了我们再安排种植手术，这样对您更安全。',
  },
  'implant-space': {
    low: '您缺牙的间隙大小合适，前后牙齿的距离足够，放一颗标准尺寸的种植体完全没问题。',
    medium: '您缺牙的间隙稍微有点窄，就像停车位有点小一样。我们可以选择直径稍小的种植体，或者稍微调整一下位置，还是可以顺利种植的。',
    high: '您缺牙的间隙太窄了，就像停车位根本停不进车一样。可能需要先做正畸治疗把间隙开大一点，或者考虑其他修复方式，不然勉强种进去会挤到旁边的好牙。',
  },
  'smoking-risk': {
    low: '您不吸烟或吸烟量很少，这对种植体的愈合非常有利，成功率会很高。',
    medium: '您有吸烟习惯，烟量中等。吸烟会影响伤口愈合，就像在种子发芽时浇水不够一样。建议手术前后尽量少抽烟，最好能暂时戒烟一段时间，这样种植体更容易长好。',
    high: '您吸烟量较大，这会严重影响种植体的成活率。就像在干旱的土地上种庄稼很难成活一样。强烈建议您至少在手术前2周和手术后3个月内完全戒烟，否则种植失败的风险会显著增加。',
  },
  'periodontal-status': {
    low: '您的牙周健康状况良好，牙龈没有炎症，这是种植成功的最佳土壤。',
    medium: '您有轻度的牙周炎，就像土地上有些杂草一样。我们会先帮您做牙周基础治疗，清理干净后再种植，这样能大大提高成功率。',
    high: '您的牙周炎比较严重，口腔内细菌很多。就像在有虫害的土地上种庄稼很难长好一样。必须先进行系统的牙周治疗，等炎症完全控制住以后，再考虑种植，否则种植体很容易发炎脱落。',
  },
};

const genericExplanations: { [level in RiskLevel]: string } = {
  low: '该项风险较低，您无需过度担心，常规治疗即可。',
  medium: '该项存在一定风险，医生会采取相应措施来降低风险，请配合医嘱。',
  high: '该项风险较高，需要充分的术前准备和评估，建议您与医生详细沟通治疗方案。',
};

export function getPatientExplanation(riskType: string, level: RiskLevel): string {
  const typeMap = riskExplanationMap[riskType];
  if (typeMap && typeMap[level]) {
    return typeMap[level];
  }
  return genericExplanations[level];
}

export function getRiskTypeLabel(riskType: string): string {
  const labelMap: { [type: string]: string } = {
    'bone-deficiency': '骨量不足',
    'sinus-floor': '窦底过低',
    'adjacent-inflammation': '邻牙炎症',
    'nerve-exposure': '神经暴露风险',
    'systemic-contraindication': '全身禁忌症',
    'implant-space': '种植体空间不足',
    'smoking-risk': '吸烟风险',
    'periodontal-status': '牙周状况',
  };
  return labelMap[riskType] || riskType;
}

export function getRiskLevelLabel(level: RiskLevel): string {
  const labelMap: { [level in RiskLevel]: string } = {
    low: '低风险',
    medium: '中风险',
    high: '高风险',
  };
  return labelMap[level];
}
