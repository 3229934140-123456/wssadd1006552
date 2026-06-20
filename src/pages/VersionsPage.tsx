import {
  GitBranch, Plus, Eye, GitCompare, Clock, User, Tag,
  ChevronDown, ChevronRight, RotateCcw, FileText, AlertTriangle, CheckCircle2
} from 'lucide-react';
import { useParams } from 'react-router-dom';
import { useState, useMemo, useEffect } from 'react';
import { cn } from '@/lib/utils';
import Button from '@/components/common/Button';
import EmptyState from '@/components/common/EmptyState';
import Modal from '@/components/common/Modal';
import { useVersionStore } from '@/store/useVersionStore';
import { useMarkStore } from '@/store/useMarkStore';
import { useRiskStore } from '@/store/useRiskStore';
import { useCaseStore } from '@/store/useCaseStore';
import { generateReportSections } from '@/utils/reportGenerator';
import type { PlanVersion, VersionTag, Mark, RiskItem, RiskLevel } from '@/types';
import { VERSION_TAG_CONFIG } from '@/types';

const tagColorMap: Record<string, string> = {
  initial: VERSION_TAG_CONFIG.initial.chipClass,
  consultation: VERSION_TAG_CONFIG.consultation.chipClass,
  preoperative: VERSION_TAG_CONFIG.preoperative.chipClass,
  restored: VERSION_TAG_CONFIG.restored.chipClass,
};

const tagOptions: Array<{ key: VersionTag; label: string; sub: string }> = [
  { key: 'initial', label: '初诊版', sub: '首次诊断方案' },
  { key: 'consultation', label: '会诊版', sub: '多方讨论调整' },
  { key: 'preoperative', label: '术前确认版', sub: '手术前最终方案' },
];

const riskChipClass: Record<RiskLevel, string> = {
  low: 'chip-green',
  medium: 'chip-amber',
  high: 'chip-red',
};

export default function VersionsPage() {
  const { caseId } = useParams<{ caseId: string }>();
  const setCurrentCase = useCaseStore(s => s.setCurrentCase);
  const { getVersionsByCase, createVersion, loadVersionSnapshot, restoreVersion } = useVersionStore();
  const marks = useMarkStore(s => s.marks);
  const risks = useRiskStore(s => s.risks);

  const allVersions = useMemo(() => {
    return caseId ? getVersionsByCase(caseId) : [];
  }, [caseId, getVersionsByCase]);

  const [selectedId, setSelectedId] = useState<string | null>(
    allVersions[0]?.id ?? null
  );
  const [compareMode, setCompareMode] = useState(false);
  const [compareA, setCompareA] = useState<string | null>(null);
  const [compareB, setCompareB] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [restoreModalOpen, setRestoreModalOpen] = useState(false);
  const [restoringVersion, setRestoringVersion] = useState<PlanVersion | null>(null);
  const [restoreReason, setRestoreReason] = useState('');
  const [expandDetail, setExpandDetail] = useState(true);

  useEffect(() => {
    if (caseId) {
      setCurrentCase(caseId);
    }
  }, [caseId, setCurrentCase]);

  useEffect(() => {
    if (!selectedId && allVersions[0]) setSelectedId(allVersions[0].id);
  }, [allVersions, selectedId]);

  const selectedVersion = allVersions.find(v => v.id === selectedId) ?? null;
  const verA = allVersions.find(v => v.id === compareA) ?? null;
  const verB = allVersions.find(v => v.id === compareB) ?? null;

  const handleRestore = (version: PlanVersion) => {
    setRestoringVersion(version);
    setRestoreReason('');
    setRestoreModalOpen(true);
  };

  const confirmRestore = () => {
    if (!caseId || !restoringVersion) return;
    const newVersion = restoreVersion(caseId, restoringVersion.id, restoreReason.trim());
    if (newVersion) {
      setSelectedId(newVersion.id);
    }
    setRestoreModalOpen(false);
    setRestoringVersion(null);
    setRestoreReason('');
  };

  const openCompare = (id: string) => {
    if (!compareA) setCompareA(id);
    else if (!compareB && id !== compareA) setCompareB(id);
    else if (id === compareA) { setCompareA(compareB); setCompareB(null); }
    else if (id === compareB) { setCompareB(null); }
    else { setCompareA(compareB); setCompareB(id); }
  };

  return (
    <div className="h-full flex bg-medical-50 overflow-hidden">
      {/* 左栏 40% */}
      <div className="w-2/5 flex flex-col border-r border-medical-100 bg-white">
        <div className="px-5 py-4 border-b border-medical-100 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-medical-900 flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-surgical-600" />
              方案版本管理
            </h1>
            <p className="text-xs text-medical-500 mt-0.5 truncate">
              共 {allVersions.length} 个版本 · 所有修改可追溯
            </p>
          </div>
          <Button variant="primary" size="sm" icon={Plus} onClick={() => setModalOpen(true)}>
            保存新版本
          </Button>
        </div>

        {/* 对比模式开关 */}
        <div className="px-5 py-2.5 border-b border-medical-100 bg-medical-50/60 flex items-center justify-between shrink-0">
          <div className="text-xs text-medical-600">
            {compareMode ? (
              <span className="flex items-center gap-1.5">
                <GitCompare className="w-3.5 h-3.5 text-surgical-600" />
                对比选版：
                <span className={cn('font-semibold', compareA ? 'text-medical-800' : 'text-medical-400')}>
                  {compareA ? 'A' : '选A'}
                </span>
                {' / '}
                <span className={cn('font-semibold', compareB ? 'text-medical-800' : 'text-medical-400')}>
                  {compareB ? 'B' : '选B'}
                </span>
              </span>
            ) : (
              <span>查看单个版本详情</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setCompareMode(v => !v);
              if (compareMode) { setCompareA(null); setCompareB(null); }
            }}
            className={cn(
              'h-8 px-3 rounded-md text-xs font-medium flex items-center gap-1.5 border transition-all',
              compareMode
                ? 'bg-surgical-500 text-white border-surgical-500 shadow-sm'
                : 'bg-white text-medical-700 border-medical-200 hover:bg-medical-50'
            )}
          >
            <GitCompare className="w-3.5 h-3.5" />
            {compareMode ? '退出对比' : '对比模式'}
          </button>
        </div>

        {/* 时间轴滚动区 */}
        <div className="flex-1 overflow-y-auto p-5">
          {allVersions.length === 0 ? (
            <EmptyState
              icon={GitBranch}
              size="sm"
              title="暂无版本记录"
              description="点击「保存新版本」创建第一个方案版本"
            />
          ) : (
            <div className="relative pl-3">
              <div className="absolute left-[11px] top-2 bottom-2 w-px bg-medical-200" />
              <div className="space-y-4">
                {allVersions.map((v) => {
                  const active = !compareMode && selectedId === v.id;
                  const cmpA = compareMode && compareA === v.id;
                  const cmpB = compareMode && compareB === v.id;
                  const isCmp = cmpA || cmpB;
                  return (
                    <div key={v.id} className="relative pl-7">
                      <div
                        className={cn(
                          'absolute left-0 top-2 w-[22px] h-[22px] rounded-full flex items-center justify-center z-10 border-2 border-white',
                          active || isCmp
                            ? 'bg-medical-700'
                            : 'bg-white border-2 border-medical-300'
                        )}
                      >
                        {cmpA && <span className="text-[10px] font-bold text-white">A</span>}
                        {cmpB && <span className="text-[10px] font-bold text-white">B</span>}
                      </div>

                      <div
                        onClick={() => {
                          if (compareMode) openCompare(v.id);
                          else setSelectedId(v.id);
                        }}
                        className={cn(
                          'card p-3.5 cursor-pointer transition-all',
                          active && 'ring-2 ring-surgical-400 shadow-card border-surgical-300 bg-surgical-50/40',
                          cmpA && 'ring-2 ring-medical-500',
                          cmpB && 'ring-2 ring-warning-500',
                          !active && !isCmp && 'hover:shadow-soft hover:border-medical-200'
                        )}
                      >
                        <div className="flex items-center gap-2 flex-wrap mb-1.5">
                          <span className={cn('chip text-[10px]', tagColorMap[v.tag] || 'chip-gray')}>
                            <Tag className="w-3 h-3" />
                            {v.tagLabel}
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-medical-900 mb-1">
                          {v.name}
                        </div>
                        {v.sourceVersionId && v.sourceVersionName && (
                          <div className="text-[11px] text-purple-600 mb-1 flex items-center gap-1">
                            <RotateCcw className="w-3 h-3" />
                            恢复自：{v.sourceVersionName}
                          </div>
                        )}
                        <div className="text-xs text-medical-600 truncate mb-2 line-clamp-1">
                          {v.changeReason || '（未填写变更原因）'}
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-medical-400 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(v.createdAt).toLocaleString('zh-CN', {
                              month: '2-digit', day: '2-digit',
                              hour: '2-digit', minute: '2-digit'
                            })}
                          </span>
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {v.createdBy}
                          </span>
                        </div>
                        <div className="mt-2 pt-2 border-t border-dashed border-medical-100 flex items-center gap-1.5">
                          {!compareMode && (
                            <>
                              <Button size="sm" variant={active ? 'primary' : 'ghost'} icon={Eye}
                                onClick={(e) => { e.stopPropagation(); setSelectedId(v.id); }}
                                className="flex-1 !h-7 !text-[11px]">查看</Button>
                              <Button size="sm" variant="ghost" icon={RotateCcw}
                                onClick={(e) => { e.stopPropagation(); handleRestore(v); }}
                                className="flex-1 !h-7 !text-[11px]">恢复</Button>
                            </>
                          )}
                          <Button size="sm" variant={compareMode ? (isCmp ? 'primary' : 'secondary') : 'ghost'}
                            icon={GitCompare}
                            onClick={(e) => { e.stopPropagation(); if (!compareMode) setCompareMode(true); openCompare(v.id); }}
                            className="flex-1 !h-7 !text-[11px]">
                            {cmpA ? '版本A' : cmpB ? '版本B' : '对比'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 右栏 60% */}
      <div className="w-3/5 flex flex-col overflow-hidden">
        {compareMode ? (
          <ComparePanel
            verA={verA} verB={verB}
            setCompareA={setCompareA} setCompareB={setCompareB}
            allVersions={allVersions}
            onRestore={handleRestore}
          />
        ) : (
          <DetailPanel
            version={selectedVersion}
            expandDetail={expandDetail}
            toggleExpand={() => setExpandDetail(v => !v)}
            onRestore={handleRestore}
          />
        )}
      </div>

      <UpgradeModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        versionsCount={allVersions.length}
        caseId={caseId}
        marks={marks}
        risks={risks}
      />

      <Modal
        open={restoreModalOpen}
        onClose={() => setRestoreModalOpen(false)}
        title="恢复版本"
        width="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setRestoreModalOpen(false)}>取消</Button>
            <Button variant="primary" onClick={confirmRestore}>
              确认恢复
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="text-sm text-medical-600">
            将从「<span className="font-semibold text-medical-800">{restoringVersion?.name}</span>」创建一个恢复副本，不覆盖现有版本
          </div>
          <div>
            <div className="label">恢复原因（可选）</div>
            <textarea
              className="textarea min-h-[80px]"
              value={restoreReason}
              onChange={e => setRestoreReason(e.target.value)}
              placeholder="请记录恢复此版本的原因（选填）..."
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}

function DetailPanel({
  version, expandDetail, toggleExpand, onRestore
}: {
  version: PlanVersion | null;
  expandDetail: boolean;
  toggleExpand: () => void;
  onRestore: (v: PlanVersion) => void;
}) {
  const reportSections = useMemo(
    () => version ? generateReportSections(version.snapshot.marks) : [],
    [version]
  );

  if (!version) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <EmptyState
          icon={FileText}
          size="sm"
          title="请选择一个版本"
          description="点击左侧时间轴上的版本卡片查看详情"
        />
      </div>
    );
  }
  const { snapshot } = version;
  const markCount = snapshot.marks.length;
  const enabledRisks = snapshot.riskItems.filter(r => r.enabled);
  const riskCount = enabledRisks.length;
  const highRiskCount = enabledRisks.filter(r => r.level === 'high').length;

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-4">
      <div className="card p-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <h2 className="text-base font-bold text-medical-900">{version.name}</h2>
              <span className={cn('chip text-[10px]', tagColorMap[version.tag] || 'chip-gray')}>
                {version.tagLabel}
              </span>
            </div>
            {version.sourceVersionId && version.sourceVersionName && (
              <div className="text-xs text-purple-600 mb-1.5 flex items-center gap-1">
                <RotateCcw className="w-3 h-3" />
                恢复自：{version.sourceVersionName}
              </div>
            )}
            <div className="text-xs text-medical-500 flex items-center gap-3 flex-wrap">
              <span className="flex items-center gap-1">
                <User className="w-3 h-3" /> {version.createdBy}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {new Date(version.createdAt).toLocaleString('zh-CN')}
              </span>
            </div>
          </div>
          <Button size="sm" variant="primary" icon={RotateCcw} onClick={() => onRestore(version)}>恢复此版本</Button>
        </div>
        <div className="mt-3 pt-3 border-t border-dashed border-medical-100">
          <div className="text-[11px] text-medical-400 mb-1">修改原因</div>
          <div className="text-sm text-medical-700 leading-relaxed">
            {version.changeReason || '—'}
          </div>
        </div>
      </div>

      {/* 关键指标卡片 */}
      <div className="grid grid-cols-4 gap-3">
        <MetricCard label="标记数量" value={markCount} color="medical" icon={FileText} />
        <MetricCard label="报告段落" value={reportSections.length} color="surgical" icon={FileText} />
        <MetricCard label="风险项数" value={riskCount} color="warning" icon={AlertTriangle} />
        <MetricCard label="高风险数" value={highRiskCount} color="danger" icon={AlertTriangle} />
      </div>

      {/* 可展开的详情 */}
      <div className="card overflow-hidden">
        <button
          type="button"
          onClick={toggleExpand}
          className="w-full px-4 py-3 flex items-center justify-between gap-2 hover:bg-medical-50/60 transition-colors"
        >
          <span className="text-sm font-semibold text-medical-800 flex items-center gap-2">
            <FileText className="w-4 h-4 text-surgical-600" />
            快照完整内容
          </span>
          {expandDetail ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
        {expandDetail && (
          <div className="px-4 pb-4 space-y-3 border-t border-medical-100 pt-3">
            <div>
              <div className="text-xs font-semibold text-medical-500 mb-2">标记列表（{snapshot.marks.length}）</div>
              <div className="space-y-1.5 max-h-52 overflow-y-auto">
                {snapshot.marks.map(m => (
                  <div key={m.id} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-medical-50 text-xs border border-medical-100">
                    <span className="w-2.5 h-2.5 rounded shrink-0" style={{ backgroundColor: m.color }} />
                    <span className="font-medium text-medical-800">{'label' in m ? (m as any).label : m.type}</span>
                    {'value_mm' in m && <span className="chip-blue text-[10px]">{(m as any).value_mm}mm</span>}
                    <span className="text-medical-400 ml-auto">切片#{m.sliceIndex}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-medical-500 mb-2">报告段落（{reportSections.length}）</div>
              <div className="space-y-2 max-h-52 overflow-y-auto">
                {reportSections.map(sec => (
                  <div key={sec.id} className="p-2.5 rounded-lg bg-medical-50 border border-medical-100">
                    <div className="text-xs font-semibold text-surgical-700 mb-0.5">{sec.title}</div>
                    <div className="text-xs text-medical-700 leading-relaxed line-clamp-2">{sec.content}</div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-medical-500 mb-2">风险评估（{snapshot.riskItems.filter(r => r.enabled).length}）</div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {snapshot.riskItems.filter(r => r.enabled).map(r => (
                  <div key={r.id} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white text-xs border border-medical-100">
                    <span className={cn(riskChipClass[r.level], 'text-[10px]')}>{{ high: '高', medium: '中', low: '低' }[r.level]}</span>
                    <span className="font-medium text-medical-800">{r.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ComparePanel({
  verA, verB, setCompareA, setCompareB, allVersions, onRestore
}: {
  verA: PlanVersion | null;
  verB: PlanVersion | null;
  setCompareA: (id: string | null) => void;
  setCompareB: (id: string | null) => void;
  allVersions: PlanVersion[];
  onRestore: (v: PlanVersion) => void;
}) {
  const rows = useMemo(() => buildCompareRows(verA, verB), [verA, verB]);
  const canCompare = verA && verB;

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="p-5 border-b border-medical-100 bg-white shrink-0">
        <h2 className="text-base font-bold text-medical-900 mb-3 flex items-center gap-2">
          <GitCompare className="w-4 h-4 text-surgical-600" />
          版本对比
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <VersionSelect
            label="版本 A"
            value={verA?.id ?? ''}
            versions={allVersions.filter(v => v.id !== verB?.id)}
            onChange={setCompareA}
            badgeClass="bg-medical-500"
          />
          <VersionSelect
            label="版本 B"
            value={verB?.id ?? ''}
            versions={allVersions.filter(v => v.id !== verA?.id)}
            onChange={setCompareB}
            badgeClass="bg-warning-500"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {!canCompare ? (
          <EmptyState
            icon={GitCompare}
            size="sm"
            title="请选择两个版本"
            description="从左侧或上方选择器中选取两个版本进行对比"
          />
        ) : (
          <>
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-medical-50 border-b border-medical-100 text-[11px] uppercase tracking-wider">
                    <th className="text-left px-3 py-2.5 font-semibold text-medical-500 w-28">对比项</th>
                    <th className="text-left px-3 py-2.5 font-semibold text-medical-500">
                      <span className="chip-blue text-[10px] mr-1">A</span>
                      {verA!.name}
                    </th>
                    <th className="text-left px-3 py-2.5 font-semibold text-medical-500">
                      <span className="chip-amber text-[10px] mr-1">B</span>
                      {verB!.name}
                    </th>
                    <th className="text-left px-3 py-2.5 font-semibold text-medical-500 w-24">差异</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i} className="border-b border-medical-50 last:border-0">
                      <td className="px-3 py-2.5 text-xs font-medium text-medical-600">{r.item}</td>
                      <td className={cn('px-3 py-2.5 text-xs text-medical-800', r.diffClass && r.side === 'a' ? r.diffClass : '')}>
                        {r.a}
                      </td>
                      <td className={cn('px-3 py-2.5 text-xs text-medical-800', r.diffClass && r.side === 'b' ? r.diffClass : '')}>
                        {r.b}
                      </td>
                      <td className="px-3 py-2.5 text-xs">
                        {r.diff === 'same' ? <span className="text-medical-400">—</span> :
                         r.diff === 'add' ? <span className="chip-green text-[10px]">新增</span> :
                         r.diff === 'del' ? <span className="chip-red text-[10px]">删除</span> :
                         <span className="chip-amber text-[10px]">修改</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end gap-2">
              <Button variant="warning" icon={RotateCcw} size="sm" onClick={() => onRestore(verB!)}>
                恢复版本 B
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

type CompareRow = {
  item: string; a: string; b: string;
  diff: 'same' | 'add' | 'del' | 'mod';
  side?: 'a' | 'b'; diffClass?: string;
};

function buildCompareRows(a: PlanVersion | null, b: PlanVersion | null): CompareRow[] {
  if (!a || !b) return [];
  const rows: CompareRow[] = [];
  const add = (item: string, va: string, vb: string, side?: 'a' | 'b', dc?: string) => {
    let diff: CompareRow['diff'] = 'same';
    if (va !== vb) diff = 'mod';
    if (va === '—' && vb !== '—') diff = 'add';
    if (va !== '—' && vb === '—') diff = 'del';
    rows.push({ item, a: va, b: vb, diff, side, diffClass: dc });
  };
  add('版本类型', a.tagLabel, b.tagLabel);
  add('版本名称', a.name, b.name);
  add('创建人', a.createdBy, b.createdBy);
  add('修改原因', a.changeReason || '—', b.changeReason || '—');
  add('标记数量', String(a.snapshot.marks.length), String(b.snapshot.marks.length));
  const aR = a.snapshot.riskItems.filter(r => r.enabled);
  const bR = b.snapshot.riskItems.filter(r => r.enabled);
  add('启用风险项', String(aR.length), String(bR.length));
  add('高风险数', String(aR.filter(r => r.level === 'high').length), String(bR.filter(r => r.level === 'high').length));
  add('中风险数', String(aR.filter(r => r.level === 'medium').length), String(bR.filter(r => r.level === 'medium').length));
  const aNames = a.snapshot.marks.map(m => ('label' in m ? (m as any).label : m.type));
  const bNames = b.snapshot.marks.map(m => ('label' in m ? (m as any).label : m.type));
  const onlyA = aNames.filter(n => !bNames.includes(n));
  const onlyB = bNames.filter(n => !aNames.includes(n));
  if (onlyA.length || onlyB.length) {
    onlyA.slice(0, 2).forEach(n => add('独有标记', n, '—', 'a', 'bg-danger-50 text-danger-700'));
    onlyB.slice(0, 2).forEach(n => add('独有标记', '—', n, 'b', 'bg-surgical-50 text-surgical-700'));
  }
  return rows;
}

function VersionSelect({
  label, value, versions, onChange, badgeClass
}: {
  label: string;
  value: string;
  versions: PlanVersion[];
  onChange: (id: string | null) => void;
  badgeClass: string;
}) {
  return (
    <div>
      <div className="text-[11px] font-semibold text-medical-500 mb-1.5 flex items-center gap-1.5">
        <span className={cn('w-4 h-4 rounded text-white text-[9px] flex items-center justify-center font-bold', badgeClass)}>
          {label.slice(-1)}
        </span>
        {label}
      </div>
      <select
        value={value}
        onChange={e => onChange(e.target.value || null)}
        className="input h-9 text-xs"
      >
        <option value="">请选择版本…</option>
        {versions.map(v => (
          <option key={v.id} value={v.id}>
            {v.tagLabel} · {v.name} · {new Date(v.createdAt).toLocaleDateString('zh-CN')}
          </option>
        ))}
      </select>
    </div>
  );
}

const metricColorMap: Record<string, string> = {
  medical: 'bg-medical-50 text-medical-600 border-medical-100',
  surgical: 'bg-surgical-50 text-surgical-600 border-surgical-100',
  warning: 'bg-warning-50 text-warning-600 border-warning-100',
  danger: 'bg-danger-50 text-danger-600 border-danger-100',
};

function MetricCard({ label, value, color, icon: Icon }: {
  label: string; value: number;
  color: 'medical' | 'surgical' | 'warning' | 'danger';
  icon: any;
}) {
  return (
    <div className={cn('card p-3 border', metricColorMap[color])}>
      <div className="flex items-center justify-between mb-1.5">
        <Icon className="w-4 h-4 opacity-70" />
        <span className="text-[10px] font-medium opacity-70">{label}</span>
      </div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}

function UpgradeModal({
  open, onClose, versionsCount, caseId, marks, risks
}: {
  open: boolean;
  onClose: () => void;
  versionsCount: number;
  caseId?: string;
  marks: Mark[];
  risks: RiskItem[];
}) {
  const createVersion = useVersionStore(s => s.createVersion);
  const [tag, setTag] = useState<VersionTag>('initial');
  const [name, setName] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (open) {
      const n = versionsCount + 1;
      const opt = tagOptions.find(o => o.key === tag)!;
      setName(`${opt.label} v${Math.floor(n / 3) + 1}.${n % 3}`);
      setReason('');
    }
  }, [open, versionsCount, tag]);

  const handleSubmit = () => {
    if (!caseId || !reason.trim()) return;
    const opt = tagOptions.find(o => o.key === tag)!;
    createVersion(
      caseId,
      tag,
      opt.label,
      name || opt.label,
      reason.trim(),
      { marks: [...marks], riskItems: [...risks] }
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="创建新版本"
      width="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>取消</Button>
          <Button variant="primary" onClick={handleSubmit} disabled={!reason.trim()}>
            确认创建
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <div className="label">版本类型 <span className="text-danger-500">*</span></div>
          <div className="grid grid-cols-3 gap-2.5">
            {tagOptions.map(opt => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setTag(opt.key)}
                className={cn(
                  'p-3 rounded-xl border-2 text-left transition-all',
                  tag === opt.key
                    ? 'border-surgical-400 bg-surgical-50/60 shadow-soft'
                    : 'border-medical-100 bg-white hover:border-medical-200'
                )}
              >
                <div className={cn(
                  'chip text-[10px] w-fit mb-1.5',
                  tagColorMap[opt.key]
                )}>
                  {opt.label}
                </div>
                <div className="text-sm font-semibold text-medical-800">{opt.label}</div>
                <div className="text-[11px] text-medical-500 mt-0.5">{opt.sub}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="label">版本名称</div>
          <input
            className="input h-9"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="输入版本名称"
          />
        </div>

        <div>
          <div className="label">
            修改原因 <span className="text-danger-500">*</span>
            <span className="text-medical-400 font-normal ml-1">（必填，便于追溯）</span>
          </div>
          <textarea
            className="textarea min-h-[96px]"
            value={reason}
            onChange={e => setReason(e.target.value)}
            placeholder="请记录本次方案调整的原因，方便团队后续追溯..."
          />
        </div>

        <div className="p-2.5 rounded-lg bg-medical-50 border border-medical-100 flex items-center gap-2 text-[11px] text-medical-600">
          <CheckCircle2 className="w-3.5 h-3.5 text-surgical-500 shrink-0" />
          <span>将自动保存当前 {marks.length} 个标记与 {risks.filter(r => r.enabled).length} 项风险评估的快照</span>
        </div>
      </div>
    </Modal>
  );
}
