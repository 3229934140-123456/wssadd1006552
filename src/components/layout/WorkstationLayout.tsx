import { useState, useEffect } from 'react';
import {
  ChevronRight,
  Save,
  User,
  FilePenLine,
  AlertTriangle,
  GitBranch,
  FileText,
  ClipboardList,
  History,
  Pill,
  Stethoscope,
} from 'lucide-react';
import {
  Outlet,
  NavLink,
  useParams,
  Link,
  useLocation,
} from 'react-router-dom';
import { cn } from '@/lib/utils';
import Button from '@/components/common/Button';
import ToothDiagram from '@/components/case/ToothDiagram';
import EmptyState from '@/components/common/EmptyState';
import { useCaseStore } from '@/store/useCaseStore';
import { useMarkStore } from '@/store/useMarkStore';
import { useRiskStore } from '@/store/useRiskStore';
import { useCBCTStore } from '@/store/useCBCTStore';
import CBCTSelectModal from '@/components/imaging/CBCTSelectModal';
import CBCTBadge from '@/components/imaging/CBCTBadge';
import { type LucideIcon } from 'lucide-react';
import type { CaseItem } from '@/types';

interface SubTab {
  key: string;
  label: string;
  icon: LucideIcon;
  path: string;
}

const SUB_TABS: SubTab[] = [
  { key: 'marking', label: '影像标记', icon: FilePenLine, path: 'marking' },
  { key: 'risk', label: '风险评估', icon: AlertTriangle, path: 'risk' },
  { key: 'versions', label: '版本管理', icon: GitBranch, path: 'versions' },
  { key: 'report', label: '报告预览', icon: FileText, path: 'report' },
];

export default function WorkstationLayout() {
  const { caseId } = useParams<{ caseId: string }>();
  const location = useLocation();
  const { getCase, currentCaseId, setCurrentCase, setCurrentCBCT } = useCaseStore();
  const { getMarks } = useMarkStore();
  const { getRisks } = useRiskStore();
  const { getScansByCase, getScan, getDefaultScanForCase } = useCBCTStore();
  const [selectModalOpen, setSelectModalOpen] = useState(false);

  const effectiveCaseId = caseId || currentCaseId || undefined;
  const caseItem = effectiveCaseId ? getCase(effectiveCaseId) : undefined;
  const patient = caseItem?.patient;

  const cbctScans = effectiveCaseId ? getScansByCase(effectiveCaseId) : [];
  
  let currentScan: ReturnType<typeof getScan>;
  if (caseItem?.cbctScanId) {
    currentScan = getScan(caseItem.cbctScanId);
    if (!currentScan && effectiveCaseId) {
      currentScan = getDefaultScanForCase(effectiveCaseId);
    }
  } else if (cbctScans.length > 0 && effectiveCaseId) {
    currentScan = getDefaultScanForCase(effectiveCaseId);
  } else {
    currentScan = undefined;
  }

  const currentTab = SUB_TABS.find((t) => location.pathname.includes(t.key));

  useEffect(() => {
    if (caseId && caseId !== currentCaseId) {
      setCurrentCase(caseId);
      getMarks(caseId);
      getRisks(caseId);
    }
  }, [caseId, currentCaseId, setCurrentCase, getMarks, getRisks]);

  useEffect(() => {
    if (effectiveCaseId && cbctScans.length > 0 && !caseItem?.cbctScanId) {
      const defaultScan = getDefaultScanForCase(effectiveCaseId);
      if (defaultScan) {
        setCurrentCBCT(effectiveCaseId, defaultScan.id);
      }
    }
  }, [effectiveCaseId, cbctScans.length, caseItem?.cbctScanId, getDefaultScanForCase, setCurrentCBCT]);

  const handleSelectCBCT = (scanId: string) => {
    if (effectiveCaseId) {
      setCurrentCBCT(effectiveCaseId, scanId);
    }
  };

  if (!caseItem || !patient) {
    return (
      <div className="flex-1 overflow-hidden flex items-center justify-center p-10">
        <EmptyState
          icon={ClipboardList}
          title="未找到该病例"
          description="未找到该病例记录，请检查链接是否正确或返回病例列表。"
          action={
            <Link to="/cases">
              <Button variant="secondary">返回病例列表</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const hasCBCT = !!currentScan;

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-medical-50">
      <div className="h-14 shrink-0 bg-white border-b border-medical-100 px-6 flex items-center justify-between">
        <nav className="flex items-center gap-2 text-sm">
          <Link
            to="/cases"
            className="text-medical-500 hover:text-medical-800 transition-colors flex items-center gap-1"
          >
            病例列表
          </Link>
          <ChevronRight className="w-4 h-4 text-medical-300" />
          <span className="font-semibold text-medical-900 flex items-center gap-1.5">
            <span className="w-6 h-6 rounded-full bg-medical-100 text-medical-700 text-xs font-semibold flex items-center justify-center">
              {patient.name.charAt(0)}
            </span>
            {patient.name}
          </span>
          <ChevronRight className="w-4 h-4 text-medical-300" />
          <CBCTBadge
            scanName={currentScan?.name}
            onClick={() => setSelectModalOpen(true)}
          />
        </nav>

        <div className="flex items-center gap-3">
          <span className="text-xs text-medical-400 hidden sm:inline">
            自动保存于 {new Date(caseItem.updatedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
          </span>
          <Button variant="secondary" size="sm" icon={History}>
            操作历史
          </Button>
          <Button variant="primary" size="sm" icon={Save}>
            保存方案
          </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <aside
          className="w-[220px] shrink-0 bg-white border-r border-medical-100 flex flex-col overflow-hidden"
        >
          <div className="flex-1 overflow-y-auto px-4 py-5">
            <div className="flex flex-col items-center text-center mb-5">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-surgical-400 to-medical-700 flex items-center justify-center text-white text-xl font-semibold shadow-soft ring-4 ring-surgical-100 mb-3">
                {patient.name.charAt(0)}
              </div>
              <div className="font-bold text-medical-900 text-base">{patient.name}</div>
              <div className="text-xs text-medical-500 mt-0.5 flex items-center gap-1">
                <User className="w-3 h-3" />
                {patient.gender === 'male' ? '男' : '女'} · {patient.age}岁
              </div>
            </div>

            <div className="mb-5">
              <div className="text-[10px] uppercase tracking-wider text-medical-400 font-semibold mb-1.5 px-1">
                病历号
              </div>
              <div className="text-sm font-mono text-medical-800 font-medium px-1 break-all">
                {patient.medicalRecordNo}
              </div>
            </div>

            <div className="mb-5">
              <div className="text-[10px] uppercase tracking-wider text-medical-400 font-semibold mb-1.5 px-1">
                缺失牙位
              </div>
              <div className="flex justify-center py-2 bg-medical-50/50 rounded-lg border border-medical-100">
                <ToothDiagram missingTeeth={caseItem.missingTeeth} size={170} showLabels />
              </div>
            </div>

            <div className="space-y-4">
              <InfoBlock icon={ClipboardList} label="主诉" content={patient.chiefComplaint} />
              <InfoBlock icon={History} label="既往史" content={patient.pastMedicalHistory} />
              <InfoBlock icon={Pill} label="过敏史" content={patient.allergyHistory} warn={patient.allergyHistory && patient.allergyHistory !== '无'} />
            </div>
          </div>

          <div className="shrink-0 border-t border-medical-100 py-2 px-2 bg-medical-50/40">
            {SUB_TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <NavLink
                  key={tab.key}
                  to={`/cases/${effectiveCaseId}/${tab.path}`}
                  end={false}
                  className={({ isActive }) => {
                    const active = currentTab?.key === tab.key || isActive;
                    return cn(
                      'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all mb-1',
                      active
                        ? 'bg-medical-800 text-white shadow-sm'
                        : 'text-medical-600 hover:bg-white hover:shadow-soft hover:text-medical-800'
                    );
                  }}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </NavLink>
              );
            })}
          </div>
        </aside>

        <main className="flex-1 min-w-0 overflow-hidden relative">
          {hasCBCT ? (
            <Outlet />
          ) : (
            <div className="h-full flex items-center justify-center p-10">
              <EmptyState
                icon={Stethoscope}
                title="请先选择CBCT检查"
                description="选择一项检查后才能进行影像标记与评估"
                action={
                  <Button variant="primary" onClick={() => setSelectModalOpen(true)}>
                    选择检查
                  </Button>
                }
                size="lg"
              />
            </div>
          )}
        </main>

        <aside
          className="w-[360px] shrink-0 bg-white border-l border-medical-100 overflow-hidden flex flex-col"
        >
          <div className="h-12 shrink-0 border-b border-medical-100 px-5 flex items-center justify-between bg-medical-50/60">
            <div className="flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-medical-700" />
              <span className="font-semibold text-sm text-medical-900">
                {currentTab ? `${currentTab.label}辅助面板` : '辅助信息面板'}
              </span>
            </div>
          </div>
          {currentScan && (
            <div className="px-5 py-3 border-b border-medical-100 bg-surgical-50/50">
              <div className="text-[10px] uppercase tracking-wider text-surgical-500 font-semibold mb-1">
                当前检查
              </div>
              <div className="text-sm font-medium text-surgical-800 truncate">
                {currentScan.name}
              </div>
            </div>
          )}
          <div className="flex-1 overflow-y-auto p-5">
            {renderRightPanel(currentTab?.key, caseItem)}
          </div>
        </aside>
      </div>

      <CBCTSelectModal
        open={selectModalOpen}
        onClose={() => setSelectModalOpen(false)}
        caseId={caseItem.id}
        currentScanId={caseItem.cbctScanId}
        onSelect={handleSelectCBCT}
      />
    </div>
  );
}

function InfoBlock({
  icon: Icon,
  label,
  content,
  warn,
}: {
  icon: LucideIcon;
  label: string;
  content: string;
  warn?: boolean;
}) {
  return (
    <div
      className={cn(
        'p-3 rounded-lg border',
        warn
          ? 'bg-danger-50/60 border-danger-200'
          : 'bg-medical-50/60 border-medical-100'
      )}
    >
      <div className="flex items-center gap-1.5 mb-1">
        <Icon
          className={cn(
            'w-3.5 h-3.5 shrink-0',
            warn ? 'text-danger-500' : 'text-medical-500'
          )}
        />
        <span
          className={cn(
            'text-[11px] font-semibold uppercase tracking-wider',
            warn ? 'text-danger-600' : 'text-medical-400'
          )}
        >
          {label}
        </span>
      </div>
      <div
        className={cn(
          'text-xs leading-relaxed',
          warn ? 'text-danger-700' : 'text-medical-700'
        )}
      >
        {content || '—'}
      </div>
    </div>
  );
}

function renderRightPanel(tabKey?: string, caseItem?: CaseItem) {
  switch (tabKey) {
    case 'marking':
      return (
        <div className="space-y-4">
          <PanelSection title="标记图例">
            <LegendRow color="#FF6B6B" label="缺失牙位" />
            <LegendRow color="#4ECDC4" label="上颌窦" />
            <LegendRow color="#FFE66D" label="神经管" />
            <LegendRow color="#A8E6CF" label="骨高度测量" />
            <LegendRow color="#DDA0DD" label="骨宽度测量" />
            <LegendRow color="#87CEEB" label="邻牙牙根" />
          </PanelSection>

          <PanelSection title="操作提示">
            <ul className="text-xs text-medical-600 space-y-1.5 list-disc pl-4 leading-relaxed">
              <li>使用左侧工具栏选择标记类型</li>
              <li>在影像上拖动鼠标绘制多边形区域</li>
              <li>双击结束绘制，按 ESC 取消当前操作</li>
              <li>点击已绘制标记可进行调整或删除</li>
            </ul>
          </PanelSection>

          <PanelSection title="当前病例">
            <InfoRow label="CBCT扫描" value={caseItem?.cbctScanId ? '已选择' : '未选择'} />
            <InfoRow label="缺失牙数" value={`${caseItem?.missingTeeth?.length || 0} 颗`} />
            <InfoRow label="状态" value={caseItem?.status === 'completed' ? '已完成' : caseItem?.status === 'planning' ? '规划中' : '草稿'} />
          </PanelSection>
        </div>
      );

    case 'risk':
      return (
        <div className="space-y-4">
          <PanelSection title="风险分级说明">
            <RiskRow level="low" label="低风险" desc="无需特殊处理，常规种植即可" />
            <RiskRow level="medium" label="中风险" desc="需术中谨慎操作，注意规避" />
            <RiskRow level="high" label="高风险" desc="建议术前会诊，制定备选方案" />
          </PanelSection>

          <PanelSection title="评估建议">
            <div className="p-3 rounded-lg bg-warning-50/50 border border-warning-200">
              <div className="text-xs font-semibold text-warning-700 mb-1 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                注意事项
              </div>
              <div className="text-xs text-warning-800 leading-relaxed">
                风险评估结果仅供参考，最终诊疗方案请结合临床检查与患者实际情况综合判断。
              </div>
            </div>
          </PanelSection>
        </div>
      );

    case 'versions':
      return (
        <div className="space-y-4">
          <PanelSection title="版本标签说明">
            <TagRow tag="initial" label="初诊方案" desc="首次就诊时制定" />
            <TagRow tag="consultation" label="会诊方案" desc="经会诊讨论后调整" />
            <TagRow tag="preoperative" label="术前方案" desc="最终确认方案" />
          </PanelSection>

          <PanelSection title="操作说明">
            <ul className="text-xs text-medical-600 space-y-1.5 list-disc pl-4 leading-relaxed">
              <li>点击任意版本可查看当时的方案快照</li>
              <li>对比模式可选择两个版本进行差异比对</li>
              <li>恢复版本将创建新副本，不会覆盖历史</li>
            </ul>
          </PanelSection>
        </div>
      );

    case 'report':
      return (
        <div className="space-y-4">
          <PanelSection title="报告结构">
            <ReportItem label="1. 患者基本信息" />
            <ReportItem label="2. 口腔检查与牙位图" />
            <ReportItem label="3. CBCT影像分析与标记" />
            <ReportItem label="4. 风险评估与建议" />
            <ReportItem label="5. 治疗方案摘要" />
            <ReportItem label="6. 医生签名与日期" />
          </PanelSection>

          <PanelSection title="导出格式">
            <div className="grid grid-cols-2 gap-2">
              <button className="py-2.5 px-3 rounded-lg border border-medical-200 bg-white hover:bg-medical-50 hover:border-medical-300 transition-all text-xs font-medium text-medical-800 text-left">
                <div className="font-semibold">PDF</div>
                <div className="text-medical-400 text-[10px] mt-0.5">适合打印存档</div>
              </button>
              <button className="py-2.5 px-3 rounded-lg border border-medical-200 bg-white hover:bg-medical-50 hover:border-medical-300 transition-all text-xs font-medium text-medical-800 text-left">
                <div className="font-semibold">Word</div>
                <div className="text-medical-400 text-[10px] mt-0.5">可再次编辑</div>
              </button>
            </div>
          </PanelSection>
        </div>
      );

    default:
      return (
        <EmptyState
          icon={FileText}
          size="sm"
          title="选择子菜单"
          description="选择左侧子导航查看对应的辅助信息"
        />
      );
  }
}

function PanelSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider text-medical-400 font-bold mb-2 px-1">
        {title}
      </div>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function LegendRow({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2.5 py-1.5 px-2 rounded hover:bg-medical-50 transition-colors">
      <span
        className="w-4 h-4 rounded shrink-0 shadow-inner"
        style={{ backgroundColor: color }}
      />
      <span className="text-xs text-medical-700">{label}</span>
    </div>
  );
}

function RiskRow({ level, label, desc }: { level: string; label: string; desc: string }) {
  const colors: Record<string, string> = {
    low: 'bg-surgical-500',
    medium: 'bg-warning-500',
    high: 'bg-danger-500',
  };
  return (
    <div className="flex items-start gap-2.5 py-2 px-2.5 rounded-lg border border-medical-100 bg-white/70">
      <span className={cn('w-2.5 h-2.5 rounded-full mt-1 shrink-0', colors[level])} />
      <div className="flex-1">
        <div className="text-xs font-semibold text-medical-800">{label}</div>
        <div className="text-[11px] text-medical-500 mt-0.5 leading-relaxed">{desc}</div>
      </div>
    </div>
  );
}

function TagRow({ tag, label, desc }: { tag: string; label: string; desc: string }) {
  const clsMap: Record<string, string> = {
    initial: 'chip-blue',
    consultation: 'chip-amber',
    preoperative: 'chip-green',
  };
  return (
    <div className="flex items-start gap-2.5 py-2 px-2.5 rounded-lg border border-medical-100 bg-white/70">
      <span className={cn(clsMap[tag] || 'chip-gray', 'shrink-0')}>{label}</span>
      <div className="flex-1 text-[11px] text-medical-500 leading-relaxed pt-0.5">{desc}</div>
    </div>
  );
}

function ReportItem({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 py-1.5 px-2.5 rounded hover:bg-medical-50 transition-colors">
      <span className="w-1 h-1 rounded-full bg-medical-400" />
      <span className="text-xs text-medical-700">{label}</span>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-1.5 px-2 rounded hover:bg-medical-50 transition-colors">
      <span className="text-xs text-medical-500">{label}</span>
      <span className="text-xs font-medium text-medical-800">{value}</span>
    </div>
  );
}
