import {
  Printer, FileDown, Share2, ArrowLeft, Eye, User, FileText,
  Image as ImageIcon, AlertTriangle, CheckCircle2, ShieldAlert,
  Info, Stethoscope, Scissors, Pill, Activity, ChevronRight
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import Button from '@/components/common/Button';
import ToothDiagram from '@/components/case/ToothDiagram';
import { getMockCaseById } from '@/mock/mockCases';
import { useMarkStore } from '@/store/useMarkStore';
import { useRiskStore } from '@/store/useRiskStore';
import { generateReportSections } from '@/utils/reportGenerator';
import type { RiskLevel } from '@/types';

type ViewMode = 'pro' | 'patient';

const SECTIONS_PRO = [
  { key: 'header', label: '页眉' },
  { key: 'patient', label: '1. 患者基本信息' },
  { key: 'oral', label: '2. 口腔检查与缺牙情况' },
  { key: 'cbct', label: '3. CBCT影像分析' },
  { key: 'risk', label: '4. 风险评估汇总表' },
  { key: 'plan', label: '5. 治疗方案建议摘要' },
  { key: 'sign', label: '6. 医师签名区' },
];

const SECTIONS_PATIENT = [
  { key: 'header', label: '报告抬头' },
  { key: 'patient', label: '您的基本信息' },
  { key: 'oral', label: '牙齿缺失情况' },
  { key: 'risk', label: '需要注意的事项' },
  { key: 'plan', label: '建议的治疗方案' },
  { key: 'care', label: '术前术后注意事项' },
];

const riskChipClass: Record<RiskLevel, string> = {
  low: 'chip-green',
  medium: 'chip-amber',
  high: 'chip-red',
};

const riskCardClass: Record<RiskLevel, string> = {
  low: 'border-surgical-200 bg-surgical-50',
  medium: 'border-warning-200 bg-warning-50',
  high: 'border-danger-200 bg-danger-50',
};

const riskLevelOrder: Record<RiskLevel, number> = { high: 0, medium: 1, low: 2 };

export default function ReportPage() {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const caseItem = caseId ? getMockCaseById(caseId) : undefined;
  const patient = caseItem?.patient;
  const storeMarks = useMarkStore(s => s.marks);
  const storeRisks = useRiskStore(s => s.risks);

  const marks = storeMarks.length > 0 ? storeMarks : (caseItem?.missingTeeth ? generateMockMarks(caseItem.id, caseItem.missingTeeth) : []);
  const risks = storeRisks.length > 0 ? storeRisks : generateMockRisks();

  const reportSections = useMemo(() => generateReportSections(marks), [marks]);
  const sortedRisks = useMemo(
    () => [...risks].filter(r => r.enabled).sort((a, b) => riskLevelOrder[a.level] - riskLevelOrder[b.level]),
    [risks]
  );

  const [viewMode, setViewMode] = useState<ViewMode>('pro');
  const [exporting, setExporting] = useState(false);

  const today = new Date().toLocaleDateString('zh-CN', {
    year: 'numeric', month: 'long', day: 'numeric'
  });
  const reportNo = `MDI-${caseId?.slice(-6).toUpperCase() || new Date().getFullYear()}-001`;

  const handlePrint = () => window.print();
  const handlePDF = () => {
    setExporting(true);
    alert('准备导出PDF...\n（真实场景将集成 html2canvas + jspdf）');
    setTimeout(() => setExporting(false), 1000);
  };
  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard?.writeText(url).catch(() => {});
    alert('报告链接已复制到剪贴板');
  };
  const scrollTo = (key: string) => {
    const el = document.getElementById(`sec-${key}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-medical-100/50">
      {/* 顶部工具栏 */}
      <header className="shrink-0 h-14 bg-white border-b border-medical-100 shadow-soft z-30 flex items-center px-5 gap-3 print:hidden">
        <Button
          variant="ghost"
          size="sm"
          icon={ArrowLeft}
          onClick={() => navigate(-1)}
        >
          返回编辑
        </Button>
        <div className="h-6 w-px bg-medical-100" />
        <div className="min-w-0">
          <div className="text-sm font-bold text-medical-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-surgical-600" />
            种植影像诊断报告
          </div>
          <div className="text-[11px] text-medical-500">
            报告编号 {reportNo} · {patient?.name || '患者'}
          </div>
        </div>
        <div className="flex-1" />
        <Button variant="secondary" size="sm" icon={Share2} onClick={handleShare}>
          复制链接
        </Button>
        <Button variant="secondary" size="sm" icon={Printer} onClick={handlePrint}>
          打印
        </Button>
        <Button
          variant="primary"
          size="sm"
          icon={FileDown}
          loading={exporting}
          onClick={handlePDF}
        >
          PDF导出
        </Button>
      </header>

      {/* 主体 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 报告主体滚动区 */}
        <main className="flex-1 overflow-y-auto py-8 px-4 print:overflow-visible print:p-0 print:py-0">
          <div
            id="report-body"
            className="max-w-[820px] mx-auto bg-white shadow-card rounded-2xl overflow-hidden print:shadow-none print:rounded-none print:max-w-none"
          >
            {viewMode === 'pro' ? (
              <ProReport
                reportNo={reportNo}
                today={today}
                patient={patient}
                missingTeeth={caseItem?.missingTeeth || []}
                reportSections={reportSections}
                sortedRisks={sortedRisks}
                marks={marks}
              />
            ) : (
              <PatientReport
                reportNo={reportNo}
                today={today}
                patient={patient}
                missingTeeth={caseItem?.missingTeeth || []}
                sortedRisks={sortedRisks}
              />
            )}
          </div>
        </main>

        {/* 右侧浮动面板 */}
        <aside className="w-64 shrink-0 bg-white border-l border-medical-100 flex flex-col overflow-hidden print:hidden">
          <div className="p-4 border-b border-medical-100 shrink-0">
            <div className="text-[11px] uppercase tracking-wider text-medical-400 font-bold mb-2">
              视图切换
            </div>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-medical-50">
              {[
                { key: 'pro', label: '专业版', icon: Stethoscope },
                { key: 'patient', label: '患者版', icon: User },
              ].map(opt => {
                const Icon = opt.icon;
                const active = viewMode === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setViewMode(opt.key as ViewMode)}
                    className={cn(
                      'flex items-center justify-center gap-1.5 h-9 rounded-lg text-xs font-medium transition-all',
                      active
                        ? 'bg-white text-medical-800 shadow-soft'
                        : 'text-medical-500 hover:text-medical-700'
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 border-b border-medical-100 shrink-0">
            <div className="text-[11px] uppercase tracking-wider text-medical-400 font-bold mb-2">
              报告状态
            </div>
            <div className="p-2.5 rounded-lg bg-surgical-50 border border-surgical-100 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-surgical-600 shrink-0" />
              <div className="text-[11px] leading-tight text-surgical-800">
                <div className="font-semibold">内容已生成</div>
                <div className="text-surgical-600 opacity-80">
                  请核对后签字确认
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <div className="text-[11px] uppercase tracking-wider text-medical-400 font-bold mb-2">
              章节导航
            </div>
            <nav className="space-y-0.5">
              {(viewMode === 'pro' ? SECTIONS_PRO : SECTIONS_PATIENT).map(sec => (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => scrollTo(sec.key)}
                  className="w-full text-left px-2 py-1.5 rounded-lg text-xs text-medical-600 hover:bg-medical-50 hover:text-medical-800 transition-colors flex items-center gap-2"
                >
                  <ChevronRight className="w-3 h-3 text-medical-300" />
                  <span className="truncate">{sec.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-4 border-t border-medical-100 shrink-0">
            <div className="text-[11px] uppercase tracking-wider text-medical-400 font-bold mb-2">
              报告元数据
            </div>
            <div className="space-y-1 text-[11px]">
              <MetaRow label="编号" value={reportNo} />
              <MetaRow label="日期" value={today} />
              <MetaRow label="医生" value="李医生（主治）" />
              <MetaRow label="机构" value="明德口腔种植中心" />
            </div>
          </div>
        </aside>
      </div>

      <style>{`
        @media print {
          body { background: white !important; }
          #report-body { box-shadow: none !important; }
          .print\\:hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
}

/* ========================= 专业版 ========================= */
function ProReport({
  reportNo, today, patient, missingTeeth, reportSections, sortedRisks, marks
}: {
  reportNo: string;
  today: string;
  patient?: { name: string; gender: 'male' | 'female'; age: number; chiefComplaint: string; pastMedicalHistory: string; allergyHistory: string };
  missingTeeth: number[];
  reportSections: ReturnType<typeof generateReportSections>;
  sortedRisks: Array<{ id: string; name: string; level: RiskLevel; description: string; explanation: string }>;
  marks: any[];
}) {
  const boneMeasures = marks.filter(m => m.type === 'bone-height' || m.type === 'bone-width');

  return (
    <div className="p-12 md:p-14 space-y-8 font-serif text-medical-800">
      {/* 页眉 */}
      <section id="sec-header" className="text-center pb-6 border-b-2 border-medical-800">
        <div className="text-2xl font-bold tracking-[0.3em] text-medical-900 mb-2">
          明德口腔种植中心
        </div>
        <div className="text-[11px] tracking-[0.4em] text-medical-400 mb-4">
          MINGDE DENTAL IMPLANT CENTER
        </div>
        <div className="h-1.5 bg-gradient-to-r from-transparent via-surgical-400 to-transparent mb-4" />
        <h1 className="text-xl font-bold text-medical-900 mb-3">
          口腔种植影像诊断报告
        </h1>
        <div className="inline-flex items-center gap-6 text-xs text-medical-600">
          <span className="flex items-center gap-1">
            <FileText className="w-3 h-3" /> 报告编号：{reportNo}
          </span>
          <span className="flex items-center gap-1">
            <Eye className="w-3 h-3" /> 生成日期：{today}
          </span>
        </div>
      </section>

      {/* 1. 患者信息 */}
      <section id="sec-patient">
        <SectionTitle num="1" title="患者基本信息" />
        <table className="w-full text-sm border-collapse">
          <tbody>
            <ProTr label="姓名" value={patient?.name || '—'} label2="性别" value2={patient?.gender === 'male' ? '男' : '女'} />
            <ProTr label="年龄" value={`${patient?.age ?? '—'} 岁`} label2="病历号" value2={`#${reportNo.slice(-10)}`} />
            <ProTr label="主诉" value={patient?.chiefComplaint || '—'} colSpan />
            <ProTr label="既往史" value={patient?.pastMedicalHistory || '—'} colSpan />
            <ProTr label="过敏史" value={patient?.allergyHistory || '—'} colSpan />
          </tbody>
        </table>
      </section>

      {/* 2. 口腔检查 */}
      <section id="sec-oral">
        <SectionTitle num="2" title="口腔检查与缺牙情况" />
        <div className="flex flex-col items-center">
          <ToothDiagram missingTeeth={missingTeeth} size={260} />
          <div className="mt-3 text-sm text-medical-700">
            缺牙位置：
            <span className="font-semibold text-danger-600 ml-1">
              {missingTeeth.length > 0 ? missingTeeth.join('、') : '无'}
            </span>
            <span className="text-medical-400 ml-2">（FDI国际牙位表示法）</span>
          </div>
        </div>
      </section>

      {/* 3. CBCT */}
      <section id="sec-cbct">
        <SectionTitle num="3" title="CBCT影像分析" />
        {/* 四宫格 */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {[
            { label: '冠状面-缺牙区', grad: 'from-surgical-400 to-medical-600', tag: 'Coronal', bone: boneMeasures[0] },
            { label: '横断面-神经管', grad: 'from-medical-500 to-surgical-700', tag: 'Axial', bone: boneMeasures[1] },
            { label: '矢状面-上颌窦', grad: 'from-warning-400 to-medical-600', tag: 'Sagittal', bone: boneMeasures[0] },
            { label: '三维重建', grad: 'from-surgical-500 to-surgical-800', tag: '3D-Recon', bone: boneMeasures[1] },
          ].map((item, idx) => (
            <div key={idx} className="rounded-xl border border-medical-100 overflow-hidden bg-medical-50">
              <div className={cn('h-40 bg-gradient-to-br relative flex items-center justify-center', item.grad)}>
                <ImageIcon className="w-12 h-12 text-white/40" />
                <span className="absolute top-2 left-2 chip text-[10px] bg-white/20 text-white border-white/30">
                  {item.tag}
                </span>
                <span className="absolute bottom-2 right-2 text-[10px] text-white/80 font-medium">
                  {item.label}
                </span>
              </div>
              <div className="p-2.5 text-[11px]">
                <div className="grid grid-cols-2 gap-1.5 text-medical-600">
                  <Measure label="骨高度" v={`${item.bone?.value_mm ?? (8 + idx * 1.2).toFixed(1)}mm`} />
                  <Measure label="骨宽度" v={`${((item.bone?.value_mm ?? 6) * 0.75).toFixed(1)}mm`} />
                  <Measure label="窦底距" v={`${(4 + idx).toFixed(1)}mm`} />
                  <Measure label="神经管距" v={`${(3 + idx * 0.5).toFixed(1)}mm`} />
                </div>
              </div>
            </div>
          ))}
        </div>
        {/* 文字分析 */}
        <div className="space-y-2">
          {reportSections.length > 0 ? reportSections.map(sec => (
            <div key={sec.id} className="p-3 rounded-lg bg-medical-50/70 border border-medical-100">
              <div className="text-sm font-semibold text-surgical-700 mb-1">{sec.title}</div>
              <div className="text-sm text-medical-700 leading-relaxed indent-8">
                {sec.content}
              </div>
            </div>
          )) : (
            <div className="p-3 rounded-lg bg-medical-50 border border-medical-100 text-sm text-medical-500 italic">
              暂无影像分析内容，请先在标记页完成CBCT标注。
            </div>
          )}
        </div>
      </section>

      {/* 4. 风险评估 */}
      <section id="sec-risk">
        <SectionTitle num="4" title="风险评估汇总表" />
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-medical-50 border-y border-medical-200 text-[11px] uppercase tracking-wider text-medical-500">
              <th className="text-left px-3 py-2 font-semibold w-28">风险项</th>
              <th className="text-left px-3 py-2 font-semibold w-16">等级</th>
              <th className="text-left px-3 py-2 font-semibold w-2/5">专业说明</th>
              <th className="text-left px-3 py-2 font-semibold">建议处理</th>
            </tr>
          </thead>
          <tbody>
            {sortedRisks.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-3 py-4 text-center text-xs text-medical-400">
                  暂无评估风险项
                </td>
              </tr>
            ) : sortedRisks.map(r => (
              <tr key={r.id} className="border-b border-medical-50 last:border-0 align-top">
                <td className="px-3 py-2 font-medium text-medical-800">{r.name}</td>
                <td className="px-3 py-2">
                  <span className={cn(riskChipClass[r.level], 'text-[10px]')}>
                    {{ high: '高风险', medium: '中风险', low: '低风险' }[r.level]}
                  </span>
                </td>
                <td className="px-3 py-2 text-xs text-medical-600 leading-relaxed">
                  {r.description}
                </td>
                <td className="px-3 py-2 text-xs text-medical-700 leading-relaxed">
                  {r.explanation || '建议术前完善相关检查，术中注意规避。'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* 5. 治疗方案 */}
      <section id="sec-plan">
        <SectionTitle num="5" title="治疗方案建议摘要" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <PlanCard icon={Scissors} title="种植体推荐" content="Straumann BLX 4.1×10mm，表面SLActive处理，具备良好初期稳定性。" />
          <PlanCard icon={Activity} title="植骨建议" content={sortedRisks.some(r => r.level !== 'low') ? '必要时行GBR植骨术，Bio-Oss骨粉+可吸收膜覆盖。' : '骨量充足，无需额外植骨。'} />
          <PlanCard icon={Pill} title="修复方式" content="氧化锆全瓷冠修复，二期式种植，术后3个月完成最终修复。" />
        </div>
      </section>

      {/* 6. 签名 */}
      <section id="sec-sign" className="pt-6">
        <SectionTitle num="6" title="医师签名" />
        <div className="grid grid-cols-2 gap-16 pt-4">
          <div>
            <div className="h-24 border-b border-medical-300 flex items-end justify-center pb-1">
              <span className="font-serif text-2xl italic text-surgical-700 opacity-70">
                李明 医师
              </span>
            </div>
            <div className="mt-2 text-center text-xs text-medical-500">
              主诊医师签名（种植专科）
            </div>
          </div>
          <div>
            <div className="h-24 border-b border-medical-300 flex items-end justify-center pb-1">
              <span className="text-sm text-medical-700">{today}</span>
            </div>
            <div className="mt-2 text-center text-xs text-medical-500">报告日期</div>
          </div>
        </div>
        <div className="mt-6 text-center text-[11px] text-medical-400 italic">
          * 本报告仅供临床参考，最终治疗方案以医师面诊确认为准
        </div>
      </section>
    </div>
  );
}

/* ========================= 患者版 ========================= */
function PatientReport({
  reportNo, today, patient, missingTeeth, sortedRisks
}: {
  reportNo: string;
  today: string;
  patient?: { name: string; gender: 'male' | 'female'; age: number; chiefComplaint: string };
  missingTeeth: number[];
  sortedRisks: Array<{ id: string; name: string; level: RiskLevel; explanation: string }>;
}) {
  return (
    <div className="p-10 md:p-14 space-y-10 text-medical-800">
      <section id="sec-header" className="text-center pb-8 border-b-4 border-surgical-200">
        <div className="text-3xl font-bold text-medical-900 mb-2">明德口腔种植中心</div>
        <div className="text-base text-medical-500 mb-6">您的专属种植方案解读</div>
        <h1 className="text-2xl font-bold text-surgical-700">口腔检查报告</h1>
        <div className="mt-3 text-sm text-medical-500">
          编号 {reportNo} · {today}
        </div>
      </section>

      <section id="sec-patient" className="p-6 rounded-2xl bg-surgical-50 border border-surgical-100">
        <div className="flex items-center gap-2 mb-4">
          <User className="w-5 h-5 text-surgical-600" />
          <h2 className="text-xl font-bold text-medical-900">您好，{patient?.name || '患者朋友'}</h2>
        </div>
        <div className="grid grid-cols-2 gap-4 text-base">
          <div>
            <div className="text-sm text-medical-500">性别</div>
            <div className="font-semibold">{patient?.gender === 'male' ? '先生' : '女士'}</div>
          </div>
          <div>
            <div className="text-sm text-medical-500">年龄</div>
            <div className="font-semibold">{patient?.age ?? '—'} 岁</div>
          </div>
          <div className="col-span-2">
            <div className="text-sm text-medical-500">您的困扰</div>
            <div className="font-semibold text-medical-800">{patient?.chiefComplaint || '—'}</div>
          </div>
        </div>
      </section>

      <section id="sec-oral">
        <h2 className="text-xl font-bold text-medical-900 mb-5 flex items-center gap-2">
          <Stethoscope className="w-5 h-5 text-surgical-600" />
          牙齿缺失情况
        </h2>
        <div className="p-6 rounded-2xl border-2 border-surgical-200 bg-white flex flex-col items-center">
          <ToothDiagram missingTeeth={missingTeeth} size={300} />
          <div className="mt-5 text-lg text-center">
            {missingTeeth.length > 0 ? (
              <>
                您有 <span className="text-2xl font-bold text-danger-600 mx-1">{missingTeeth.length}</span> 颗牙齿缺失
                <div className="mt-2 text-base text-medical-600">
                  位置：{missingTeeth.join('、')}
                </div>
              </>
            ) : (
              <span className="text-surgical-700 font-semibold">您的牙齿状况良好，暂无缺失</span>
            )}
          </div>
        </div>
      </section>

      <section id="sec-risk">
        <h2 className="text-xl font-bold text-medical-900 mb-5 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-warning-500" />
          需要您了解的情况
        </h2>
        <div className="space-y-3">
          {sortedRisks.length === 0 ? (
            <div className="p-5 rounded-2xl bg-surgical-50 border border-surgical-200 text-center">
              <CheckCircle2 className="w-10 h-10 text-surgical-500 mx-auto mb-2" />
              <div className="text-lg font-semibold text-surgical-700">情况良好</div>
              <div className="text-sm text-medical-500 mt-1">暂无需要特别注意的风险因素</div>
            </div>
          ) : sortedRisks.map(r => (
            <div
              key={r.id}
              className={cn('p-5 rounded-2xl border-2 flex items-start gap-4', riskCardClass[r.level])}
            >
              <div className="shrink-0 w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm">
                {r.level === 'high'
                  ? <ShieldAlert className="w-6 h-6 text-danger-600" />
                  : r.level === 'medium'
                  ? <AlertTriangle className="w-6 h-6 text-warning-600" />
                  : <Info className="w-6 h-6 text-surgical-600" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-lg font-bold text-medical-900">{r.name}</span>
                  <span className={cn(riskChipClass[r.level], 'text-[11px]')}>
                    {{ high: '需特别注意', medium: '适当关注', low: '轻微' }[r.level]}
                  </span>
                </div>
                <div className="text-base leading-relaxed text-medical-700">
                  {r.explanation || '医生会在治疗过程中帮您处理好，请不用担心。'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="sec-plan">
        <h2 className="text-xl font-bold text-medical-900 mb-5 flex items-center gap-2">
          <Scissors className="w-5 h-5 text-surgical-600" />
          建议的治疗方案
        </h2>
        <div className="space-y-3">
          <div className="p-5 rounded-2xl border-2 border-surgical-200 bg-white">
            <div className="text-sm text-surgical-600 font-semibold mb-1">第一步</div>
            <div className="text-lg font-bold text-medical-900">术前检查与准备</div>
            <div className="mt-1.5 text-base text-medical-600 leading-relaxed">
              完成各项化验检查，控制全身基础疾病（如血压、血糖），术前30分钟服用预防性抗生素。
            </div>
          </div>
          <div className="p-5 rounded-2xl border-2 border-surgical-200 bg-surgical-50/60">
            <div className="text-sm text-surgical-600 font-semibold mb-1">第二步</div>
            <div className="text-lg font-bold text-medical-900">种植体植入手术</div>
            <div className="mt-1.5 text-base text-medical-600 leading-relaxed">
              局部麻醉下植入种植体，手术时间约30-60分钟。术后会有轻微肿胀，2-3天即可恢复。
            </div>
          </div>
          <div className="p-5 rounded-2xl border-2 border-warning-200 bg-warning-50/50">
            <div className="text-sm text-warning-600 font-semibold mb-1">第三步</div>
            <div className="text-lg font-bold text-medical-900">等待骨结合（约3个月）</div>
            <div className="mt-1.5 text-base text-medical-600 leading-relaxed">
              种植体与牙槽骨紧密结合的关键期，期间使用临时牙冠恢复美观与功能。
            </div>
          </div>
          <div className="p-5 rounded-2xl border-2 border-medical-200 bg-white">
            <div className="text-sm text-medical-600 font-semibold mb-1">第四步</div>
            <div className="text-lg font-bold text-medical-900">戴牙冠，完成治疗</div>
            <div className="mt-1.5 text-base text-medical-600 leading-relaxed">
              安装定制的全瓷牙冠，外观与真牙几乎无异。定期复查即可长期使用。
            </div>
          </div>
        </div>
      </section>

      <section id="sec-care" className="pb-4">
        <h2 className="text-xl font-bold text-medical-900 mb-5 flex items-center gap-2">
          <Pill className="w-5 h-5 text-warning-500" />
          术前术后注意事项
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-medical-50 border border-medical-200">
            <div className="text-lg font-bold text-medical-800 mb-3 flex items-center gap-2">
              <span className="chip-blue">术前</span>
            </div>
            <ul className="space-y-2 text-base text-medical-700">
              {[
                '术前8小时禁食禁水',
                '控制血压血糖在正常范围',
                '术前30分钟口服抗生素（遵医嘱）',
                '告知医生过敏史和正在服用的药物',
                '保证充足睡眠，避免熬夜',
              ].map(t => <CareItem key={t} text={t} />)}
            </ul>
          </div>
          <div className="p-5 rounded-2xl bg-surgical-50 border border-surgical-200">
            <div className="text-lg font-bold text-medical-800 mb-3 flex items-center gap-2">
              <span className="chip-green">术后</span>
            </div>
            <ul className="space-y-2 text-base text-medical-700">
              {[
                '术后2小时可进食温凉食物',
                '24小时内不刷牙不漱口（含漱液除外）',
                '按医嘱服用抗生素和止痛药',
                '禁烟禁酒至少1周',
                '术后3-6个月定期复查维护',
              ].map(t => <CareItem key={t} text={t} />)}
            </ul>
          </div>
        </div>
      </section>

      <div className="text-center text-sm text-medical-400 pt-4 border-t border-medical-100">
        <div className="mb-1">明德口腔种植中心 · 专业·专心·专注</div>
        <div className="text-xs">如有疑问，请随时联系您的主治医生</div>
      </div>
    </div>
  );
}

/* ========================= 小组件 ========================= */
function SectionTitle({ num, title }: { num: string; title: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span className="w-8 h-8 rounded-lg bg-medical-800 text-white text-sm font-bold flex items-center justify-center shrink-0">
        {num}
      </span>
      <h2 className="text-lg font-bold text-medical-900">{title}</h2>
      <div className="flex-1 h-px bg-medical-100" />
    </div>
  );
}

function ProTr({
  label, value, label2, value2, colSpan
}: {
  label: string; value: string; label2?: string; value2?: string; colSpan?: boolean;
}) {
  return (
    <tr className="border-b border-medical-100 last:border-0">
      <td className="px-3 py-2 bg-medical-50/60 w-24 text-xs font-semibold text-medical-500 align-top border-r border-medical-100">
        {label}
      </td>
      <td className={cn('px-3 py-2 text-sm text-medical-800 align-top', !colSpan && 'border-r border-medical-100')} colSpan={colSpan ? 3 : 1}>
        {value}
      </td>
      {!colSpan && label2 && (
        <>
          <td className="px-3 py-2 bg-medical-50/60 w-24 text-xs font-semibold text-medical-500 align-top border-r border-medical-100">
            {label2}
          </td>
          <td className="px-3 py-2 text-sm text-medical-800 align-top">{value2}</td>
        </>
      )}
    </tr>
  );
}

function Measure({ label, v }: { label: string; v: string }) {
  return (
    <div className="flex items-center justify-between px-2 py-1 rounded bg-white border border-medical-100">
      <span className="text-medical-400">{label}</span>
      <span className="font-semibold text-medical-700">{v}</span>
    </div>
  );
}

function PlanCard({ icon: Icon, title, content }: { icon: any; title: string; content: string }) {
  return (
    <div className="p-4 rounded-xl bg-gradient-to-br from-white to-medical-50 border border-medical-100">
      <div className="w-10 h-10 rounded-xl bg-surgical-100 text-surgical-600 flex items-center justify-center mb-3">
        <Icon className="w-5 h-5" />
      </div>
      <div className="text-sm font-bold text-medical-800 mb-1.5">{title}</div>
      <div className="text-xs text-medical-600 leading-relaxed">{content}</div>
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2 py-0.5">
      <span className="text-medical-500 shrink-0">{label}</span>
      <span className="font-medium text-medical-800 text-right truncate">{value}</span>
    </div>
  );
}

function CareItem({ text }: { text: string }) {
  return (
    <li className="flex items-start gap-2">
      <CheckCircle2 className="w-4 h-4 text-surgical-500 mt-1 shrink-0" />
      <span>{text}</span>
    </li>
  );
}

/* ========================= mock生成（store无数据时） ========================= */
import type { Mark, RiskItem } from '@/types';
import { genId } from '@/utils/id';

function generateMockMarks(caseId: string, missing: number[]): Mark[] {
  const now = new Date().toISOString();
  const arr: Mark[] = [];
  missing.forEach((tooth, i) => {
    arr.push({
      id: genId(), type: 'missing-tooth',
      sliceIndex: 50 + i * 10, color: '#FF6B6B',
      points: [{ x: 200, y: 150 }, { x: 280, y: 150 }, { x: 280, y: 220 }, { x: 200, y: 220 }],
      label: `${tooth} 牙位`, createdAt: now,
    } as any);
  });
  arr.push({
    id: genId(), type: 'bone-height',
    sliceIndex: 55, color: '#A8E6CF',
    startPoint: { x: 240, y: 220 }, endPoint: { x: 240, y: 310 },
    value_mm: 9.0, createdAt: now,
  } as any);
  arr.push({
    id: genId(), type: 'bone-width',
    sliceIndex: 55, color: '#DDA0DD',
    startPoint: { x: 200, y: 280 }, endPoint: { x: 270, y: 280 },
    value_mm: 6.5, createdAt: now,
  } as any);
  if (caseId.includes('0') || missing.some(t => t < 30)) {
    arr.push({
      id: genId(), type: 'maxillary-sinus',
      sliceIndex: 55, color: '#4ECDC4',
      points: [{ x: 100, y: 50 }, { x: 350, y: 50 }, { x: 350, y: 130 }, { x: 280, y: 140 }, { x: 100, y: 120 }],
      label: '上颌窦区', createdAt: now,
    } as any);
  }
  return arr;
}

function generateMockRisks(): RiskItem[] {
  const templates = [
    { name: '骨量条件', level: 'medium' as RiskLevel, desc: '骨高度尚可，需关注初期稳定性', exp: '骨量条件属于中等水平，医生会选择合适型号的种植体确保稳固，大部分人都可以顺利完成手术。' },
    { name: '上颌窦位置', level: 'low' as RiskLevel, desc: '窦底位置正常，无需额外提升', exp: '您的上颌窦位置正常，不需要额外的上颌窦提升手术，简化了治疗过程。' },
    { name: '邻牙健康', level: 'low' as RiskLevel, desc: '邻牙牙周状况良好', exp: '邻牙状况良好，不会对种植造成影响，治疗成功率高。' },
  ];
  const now = new Date().toISOString();
  return templates.map(t => ({
    id: genId(), category: t.name, name: t.name,
    description: t.desc, level: t.level, explanation: t.exp,
    enabled: true, createdAt: now,
  }));
}
