import { useEffect, useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Flame,
  HeartPulse,
  Ruler,
  Cigarette,
  Gauge,
  ChevronDown,
  ChevronRight,
  Check,
  Bone,
  BrainCircuit,
  User,
  FileText,
  Copy,
  CheckCheck,
  Sparkles,
  Activity,
} from 'lucide-react';
import { useRiskStore } from '@/store/useRiskStore';
import { useCaseStore } from '@/store/useCaseStore';
import { useCBCTStore } from '@/store/useCBCTStore';
import { getPatientExplanation } from '@/utils/riskExplanation';
import type { RiskItem, RiskLevel } from '@/types';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  'bone-deficiency': Bone,
  'sinus-floor': AlertTriangle,
  'adjacent-inflammation': Flame,
  'nerve-exposure': BrainCircuit,
  'systemic-contraindication': HeartPulse,
  'implant-space': Ruler,
  'smoking-risk': Cigarette,
  'periodontal-status': Gauge,
};

const levelColors: Record<RiskLevel, { bg: string; text: string; ring: string; solid: string; hex: string }> = {
  low: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    ring: 'ring-emerald-200',
    solid: 'bg-emerald-500',
    hex: '#10b981',
  },
  medium: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    ring: 'ring-amber-200',
    solid: 'bg-amber-500',
    hex: '#f59e0b',
  },
  high: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    ring: 'ring-rose-200',
    solid: 'bg-rose-500',
    hex: '#f43f5e',
  },
};

const levelLabels: Record<RiskLevel, string> = {
  low: '低',
  medium: '中',
  high: '高',
};

const levels: RiskLevel[] = ['low', 'medium', 'high'];

function LevelBar({
  level,
  onChange,
  disabled,
}: {
  level: RiskLevel;
  onChange: (lv: RiskLevel) => void;
  disabled?: boolean;
}) {
  const activeIndex = levels.indexOf(level);

  return (
    <div className="relative flex items-center h-9 w-64 rounded-full bg-slate-100 p-1 ring-1 ring-slate-200">
      <motion.div
        layoutId="level-slider"
        className={`absolute top-1 bottom-1 rounded-full shadow-sm ${levelColors[level].solid}`}
        style={{
          width: `calc((100% - 0.5rem) / 3)`,
          left: `calc(0.25rem + (100% - 0.5rem) / 3 * ${activeIndex})`,
        }}
        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
      />
      {levels.map((lv, idx) => {
        const isActive = level === lv;
        return (
          <button
            key={lv}
            type="button"
            disabled={disabled}
            onClick={() => onChange(lv)}
            className={`relative z-10 flex-1 flex items-center justify-center gap-1.5 h-full rounded-full text-sm font-semibold transition-colors select-none ${
              isActive ? 'text-white' : `text-slate-500 hover:text-slate-700`
            } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
          >
            <span
              className={`w-4 h-4 rounded-full flex items-center justify-center transition-colors ${
                isActive ? 'bg-white/25' : 'bg-transparent'
              }`}
            >
              {isActive ? <Check className="w-2.5 h-2.5 text-white" /> : <span className="text-xs">{idx + 1}</span>}
            </span>
            {levelLabels[lv]}
          </button>
        );
      })}
    </div>
  );
}

function ChipToggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ring-1 ${
        checked ? 'bg-teal-600 ring-teal-700' : 'bg-slate-200 ring-slate-300'
      }`}
    >
      <motion.span
        layout
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ${
          checked ? 'translate-x-5' : 'translate-x-0.5'
        } mt-0.5`}
        transition={{ type: 'spring', stiffness: 500, damping: 40 }}
      />
    </button>
  );
}

function RiskItemRow({
  item,
  expanded,
  onToggleExpand,
}: {
  item: RiskItem;
  expanded: boolean;
  onToggleExpand: () => void;
}) {
  const { toggleRisk, setRiskLevel, updateExplanation } = useRiskStore();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(item.explanation);
  const Icon = iconMap[item.category] || AlertTriangle;
  const color = levelColors[item.level];

  const handleLevelChange = (lv: RiskLevel) => {
    setRiskLevel(item.id, lv);
    const autoText = getPatientExplanation(item.category, lv);
    updateExplanation(item.id, autoText);
    setDraft(autoText);
  };

  const saveEdit = () => {
    updateExplanation(item.id, draft);
    setEditing(false);
  };

  return (
    <div
      className={`rounded-2xl border bg-white overflow-hidden transition-all ${
        item.enabled ? 'border-slate-200 shadow-sm' : 'border-slate-100 opacity-60'
      }`}
    >
      <div className="p-4 flex items-start gap-3">
        <div
          className={`mt-0.5 w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ring-1 ${color.bg} ${color.ring}`}
        >
          <Icon className={`w-5 h-5 ${color.text}`} />
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center gap-3 flex-wrap">
            <h3 className="font-semibold text-slate-800 text-[15px]">{item.name}</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">启用</span>
              <ChipToggle checked={item.enabled} onChange={() => toggleRisk(item.id)} />
            </div>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">{item.description}</p>
          <div className="pt-0.5">
            <LevelBar
              level={item.level}
              onChange={handleLevelChange}
              disabled={!item.enabled}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleExpand}
          className="ml-1 mt-1 w-8 h-8 shrink-0 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors"
        >
          {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="border-t border-slate-100"
          >
            <div className="p-4 bg-slate-50/60 space-y-3">
              <div className="grid md:grid-cols-2 gap-3">
                <div className="rounded-xl bg-white border border-slate-200 p-3">
                  <div className="flex items-center gap-1.5 mb-2 text-xs font-semibold text-slate-600">
                    <FileText className="w-3.5 h-3.5" />
                    专业说明
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{item.description}</p>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                      <User className="w-3.5 h-3.5" />
                      患者易懂说明
                    </div>
                    {!editing ? (
                      <button
                        type="button"
                        onClick={() => {
                          setDraft(item.explanation);
                          setEditing(true);
                        }}
                        className="text-xs text-teal-600 hover:text-teal-700 font-medium"
                      >
                        编辑
                      </button>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEditing(false)}
                          className="text-xs text-slate-500 hover:text-slate-700 font-medium"
                        >
                          取消
                        </button>
                        <button
                          type="button"
                          onClick={saveEdit}
                          className="text-xs text-teal-600 hover:text-teal-700 font-semibold"
                        >
                          保存
                        </button>
                      </div>
                    )}
                  </div>
                  {editing ? (
                    <textarea
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      className="w-full h-24 resize-none rounded-lg border border-slate-200 p-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-400"
                    />
                  ) : (
                    <p className="text-sm text-slate-700 leading-relaxed">{item.explanation}</p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function GaugeChart({ score }: { score: number }) {
  const pct = Math.max(0, Math.min(100, score));
  const color = pct < 33 ? levelColors.low.hex : pct < 66 ? levelColors.medium.hex : levelColors.high.hex;
  const level = pct < 33 ? '低' : pct < 66 ? '中' : '高';

  const segments = useMemo(() => {
    const stops: string[] = [];
    const lowPct = (33 / 100) * 180;
    const medPct = (33 / 100) * 180;
    stops.push(`${levelColors.low.hex} 0deg ${lowPct}deg`);
    stops.push(`${levelColors.medium.hex} ${lowPct}deg ${lowPct + medPct}deg`);
    stops.push(`${levelColors.high.hex} ${lowPct + medPct}deg 180deg`);
    return stops.join(', ');
  }, []);

  const needleDeg = (pct / 100) * 180 - 90;

  return (
    <div className="relative w-full aspect-[2/1.15] flex items-end justify-center">
      <div className="absolute inset-0 flex items-end justify-center">
        <div
          className="relative w-full max-w-[280px] aspect-[2/1] rounded-t-full overflow-hidden"
          style={{
            background: `conic-gradient(from 270deg, ${segments})`,
          }}
        >
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[72%] h-[72%] rounded-t-full bg-white" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[70%] h-[70%] rounded-t-full bg-gradient-to-t from-slate-50 to-white" />
          <motion.div
            className="absolute bottom-0 left-1/2 origin-bottom"
            style={{ transform: `translateX(-50%) rotate(${needleDeg}deg)` }}
            animate={{ transform: `translateX(-50%) rotate(${needleDeg}deg)` }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
          >
            <div
              className="w-[2px] h-[108px] rounded-full shadow-sm origin-bottom"
              style={{ background: `linear-gradient(to top, ${color}, ${color}cc)` }}
            />
          </motion.div>
          <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-4 h-4 rounded-full ring-4 ring-white shadow" style={{ background: color }} />
        </div>
      </div>

      <div className="relative pb-4 flex flex-col items-center">
        <motion.div
          key={Math.round(pct)}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="text-center"
        >
          <div className="text-5xl font-bold tracking-tight" style={{ color }}>
            {pct.toFixed(0)}
          </div>
          <div className="mt-0.5 text-xs text-slate-400">综合风险指数</div>
          <div className={`mt-2 inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${levelColors[pct < 33 ? 'low' : pct < 66 ? 'medium' : 'high'].bg} ${levelColors[pct < 33 ? 'low' : pct < 66 ? 'medium' : 'high'].text}`}>
            {level}风险
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function RiskPage() {
  const { caseId } = useParams<{ caseId: string }>();
  const { getCase, currentCaseId, setCurrentCase } = useCaseStore();
  const { getScan } = useCBCTStore();
  const { risks, getRisks } = useRiskStore();
  
  const effectiveCaseId = caseId || currentCaseId || undefined;
  const caseItem = effectiveCaseId ? getCase(effectiveCaseId) : undefined;
  const currentScan = caseItem?.cbctScanId ? getScan(caseItem.cbctScanId) : undefined;
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [patientPreview, setPatientPreview] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (caseId) {
      setCurrentCase(caseId);
      getRisks(caseId);
    }
  }, [caseId, setCurrentCase, getRisks]);

  const { score, counts } = useMemo(() => {
    const enabled = risks.filter((r) => r.enabled);
    const high = enabled.filter((r) => r.level === 'high').length;
    const medium = enabled.filter((r) => r.level === 'medium').length;
    const low = enabled.filter((r) => r.level === 'low').length;
    const maxScore = 8 * 3;
    const raw = high * 3 + medium * 1 + low * 0.3;
    const normalized = Math.min(100, maxScore > 0 ? (raw / maxScore) * 100 : 0);
    return { score: normalized, counts: { high, medium, low, total: enabled.length } };
  }, [risks]);

  const sortedRisks = useMemo(() => {
    const order: Record<RiskLevel, number> = { high: 0, medium: 1, low: 2 };
    return [...risks].filter((r) => r.enabled).sort((a, b) => order[a.level] - order[b.level]);
  }, [risks]);

  const generatePatientReport = () => {
    if (sortedRisks.length === 0) {
      setPatientPreview('暂无启用的风险项。');
      return;
    }
    const lines: string[] = [];
    lines.push('【种植风险评估告知书】');
    lines.push('');
    lines.push('尊敬的患者，您好！根据您的口腔检查结果，以下是需要您了解的情况：');
    lines.push('');
    sortedRisks.forEach((r, i) => {
      const label = r.level === 'high' ? '⚠️ 较高风险' : r.level === 'medium' ? '⚡ 中等风险' : '✅ 低风险';
      lines.push(`${i + 1}. ${r.name}（${label}）`);
      lines.push(`   ${r.explanation}`);
      lines.push('');
    });
    lines.push('请您充分了解以上情况，如有任何疑问请随时与医生沟通。');
    lines.push('');
    setPatientPreview(lines.join('\n'));
  };

  const copyToClipboard = async () => {
    if (!patientPreview) return;
    try {
      await navigator.clipboard.writeText(patientPreview);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = patientPreview;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="h-screen w-full flex bg-slate-100/60 text-slate-800">
      <div className="flex-[0.65] h-full overflow-y-auto border-r border-slate-200 bg-white">
        <div className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-slate-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                风险分级评估
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">逐项评估种植手术风险，生成患者易懂说明</p>
            </div>
            <div className="hidden md:flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-slate-600">低风险 {counts.low}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="text-slate-600">中风险 {counts.medium}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="text-slate-600">高风险 {counts.high}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-3">
          {risks.map((item) => (
            <RiskItemRow
              key={item.id}
              item={item}
              expanded={expandedId === item.id}
              onToggleExpand={() => setExpandedId((v) => (v === item.id ? null : item.id))}
            />
          ))}
        </div>
      </div>

      <div className="flex-[0.35] h-full overflow-y-auto bg-slate-50">
        <div className="p-6 space-y-5">
          {currentScan && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-surgical-100 flex items-center justify-center">
                  <Activity className="w-4 h-4 text-surgical-600" />
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                    当前检查
                  </div>
                  <div className="text-sm font-semibold text-slate-800">
                    {currentScan.name}
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold text-slate-800 mb-2 flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-slate-600" />
              总体风险仪表盘
            </h2>
            <GaugeChart score={score} />
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-lg bg-emerald-50 py-2">
                <div className="text-emerald-700 font-bold text-sm">{counts.low}</div>
                <div className="text-emerald-600/80">低风险</div>
              </div>
              <div className="rounded-lg bg-amber-50 py-2">
                <div className="text-amber-700 font-bold text-sm">{counts.medium}</div>
                <div className="text-amber-600/80">中风险</div>
              </div>
              <div className="rounded-lg bg-rose-50 py-2">
                <div className="text-rose-700 font-bold text-sm">{counts.high}</div>
                <div className="text-rose-600/80">高风险</div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800">风险汇总表</h2>
              <span className="text-xs text-slate-400">共 {counts.total} 项</span>
            </div>
            <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
              {sortedRisks.length === 0 ? (
                <div className="px-5 py-6 text-center text-sm text-slate-400">暂无启用的风险项</div>
              ) : (
                sortedRisks.map((r) => {
                  const c = levelColors[r.level];
                  const Icon = iconMap[r.category] || AlertTriangle;
                  return (
                    <div key={r.id} className="px-5 py-2.5 flex items-center gap-3 hover:bg-slate-50/70 transition-colors">
                      <div className={`w-7 h-7 shrink-0 rounded-lg flex items-center justify-center ${c.bg}`}>
                        <Icon className={`w-3.5 h-3.5 ${c.text}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-700 truncate">{r.name}</div>
                      </div>
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${c.bg} ${c.text} shrink-0`}>
                        {r.level === 'high' ? '高' : r.level === 'medium' ? '中' : '低'}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <User className="w-4 h-4 text-teal-600" />
                患者说明预览
              </h2>
              <button
                type="button"
                onClick={generatePatientReport}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 px-3 py-1.5 rounded-lg shadow-sm transition-colors"
              >
                <Sparkles className="w-3 h-3" />
                生成说明
              </button>
            </div>
            <div className="p-5">
              <div className="relative">
                <textarea
                  value={patientPreview}
                  onChange={(e) => setPatientPreview(e.target.value)}
                  placeholder="点击上方「生成说明」，将自动汇总所有风险的患者说明，可一键复制给患者阅读。"
                  className="w-full h-56 resize-none rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700 leading-relaxed focus:outline-none focus:ring-2 focus:ring-teal-400 focus:bg-white"
                />
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={copyToClipboard}
                  disabled={!patientPreview}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg transition-all ${
                    copied
                      ? 'bg-emerald-500 text-white'
                      : patientPreview
                      ? 'bg-slate-900 text-white hover:bg-slate-800'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {copied ? <CheckCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? '已复制' : '一键复制'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
