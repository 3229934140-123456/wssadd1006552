import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Pencil, Ruler, Square, CircleDot, Eraser, ZoomIn, ZoomOut,
  RotateCcw, Move, ChevronLeft, ChevronRight, Layers,
  RefreshCw, ChevronDown, Edit3, Save, X
} from 'lucide-react';
import { useParams } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useMarkStore } from '@/store/useMarkStore';
import { useCaseStore } from '@/store/useCaseStore';
import { useCBCTStore } from '@/store/useCBCTStore';
import type { Mark, MarkType, ReportSection } from '@/types';
import { generateReportSections } from '@/utils/reportGenerator';
import { genId } from '@/utils/id';

type ToolKey = MarkType | 'pan' | 'zoom-in' | 'zoom-out' | 'undo' | 'eraser';
interface ToolItem { key: ToolKey; label: string; icon: any; color?: string; }

const MARK_TOOLS: ToolItem[] = [
  { key: 'missing-tooth', label: '缺失牙位', icon: Square, color: '#FF6B6B' },
  { key: 'maxillary-sinus', label: '上颌窦', icon: CircleDot, color: '#4ECDC4' },
  { key: 'nerve-canal', label: '神经管', icon: Layers, color: '#FFE66D' },
  { key: 'bone-height', label: '骨高度', icon: Ruler, color: '#A8E6CF' },
  { key: 'bone-width', label: '骨宽度', icon: Ruler, color: '#DDA0DD' },
  { key: 'adjacent-tooth', label: '邻牙', icon: Pencil, color: '#87CEEB' },
];
const ACTION_TOOLS: ToolItem[] = [
  { key: 'pan', label: '平移', icon: Move },
  { key: 'zoom-in', label: '放大', icon: ZoomIn },
  { key: 'zoom-out', label: '缩小', icon: ZoomOut },
  { key: 'undo', label: '撤销', icon: RotateCcw },
  { key: 'eraser', label: '橡皮擦', icon: Eraser, color: '#FFA07A' },
];
const TOOL_COLORS: Record<string, string> = {
  'missing-tooth': '#FF6B6B', 'maxillary-sinus': '#4ECDC4', 'nerve-canal': '#FFE66D',
  'bone-height': '#A8E6CF', 'bone-width': '#DDA0DD', 'adjacent-tooth': '#87CEEB',
};
const TOOL_LABELS: Record<string, string> = {
  'missing-tooth': '缺牙', 'maxillary-sinus': '上颌窦', 'nerve-canal': '神经管',
  'bone-height': '骨高度', 'bone-width': '骨宽度', 'adjacent-tooth': '邻牙',
};
const TOTAL_SLICES = 180;

export default function MarkingPage() {
  const { caseId } = useParams<{ caseId: string }>();
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { marks, addMark, removeMark, setSlice, setActiveTool } = useMarkStore();
  const { getCase, currentCaseId } = useCaseStore();
  const { getScan } = useCBCTStore();
  
  const effectiveCaseId = caseId || currentCaseId || undefined;
  const caseItem = effectiveCaseId ? getCase(effectiveCaseId) : undefined;
  const currentScan = caseItem?.cbctScanId ? getScan(caseItem.cbctScanId) : undefined;
  const setCurrentCase = useCaseStore((s) => s.setCurrentCase);
  const [activeTool, setLocalActiveTool] = useState<ToolKey>('missing-tooth');
  const [sliceIndex, setLocalSliceIndex] = useState(90);
  const [history, setHistory] = useState<Mark[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const [isDrawing, setIsDrawing] = useState(false);
  const [polygonPoints, setPolygonPoints] = useState<{ x: number; y: number }[]>([]);
  const [measureStart, setMeasureStart] = useState<{ x: number; y: number } | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [panStart, setPanStart] = useState<{ x: number; y: number } | null>(null);

  const [sections, setSections] = useState<ReportSection[]>([]);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [typed, setTyped] = useState<Record<string, string>>({});

  useEffect(() => { setActiveTool(activeTool as MarkType | null); }, [activeTool, setActiveTool]);
  useEffect(() => { setSlice(sliceIndex); }, [sliceIndex, setSlice]);

  useEffect(() => {
    if (caseId) {
      setCurrentCase(caseId);
      setHistory([[]]);
      setHistoryIndex(0);
    }
  }, [caseId, setCurrentCase]);

  useEffect(() => {
    const s = generateReportSections(marks);
    setSections(s);
    setTyped({});
  }, [marks]);

  useEffect(() => {
    sections.forEach((sec) => {
      if (typed[sec.id]?.length === sec.content.length) return;
      let idx = 0;
      const timer = setInterval(() => {
        idx++;
        setTyped((p) => ({ ...p, [sec.id]: sec.content.slice(0, idx) }));
        if (idx >= sec.content.length) clearInterval(timer);
      }, 30);
      return () => clearInterval(timer);
    });
  }, [sections]);

  const pushHistory = useCallback((m: Mark[]) => {
    const nh = history.slice(0, historyIndex + 1);
    nh.push(JSON.parse(JSON.stringify(m)));
    setHistory(nh);
    setHistoryIndex(nh.length - 1);
  }, [history, historyIndex]);

  const doUndo = useCallback(() => {
    if (historyIndex <= 0) return;
    const i = historyIndex - 1;
    setHistoryIndex(i);
    useMarkStore.getState().loadMarks(JSON.parse(JSON.stringify(history[i])));
  }, [history, historyIndex]);

  useEffect(() => {
    if (JSON.stringify(marks) !== JSON.stringify(history[historyIndex])) pushHistory(marks);
  }, [marks]);

  const drawCBCT = useCallback(() => {
    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width, h = canvas.height;

    const bgGrad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.7);
    bgGrad.addColorStop(0, '#2a2a2a'); bgGrad.addColorStop(0.5, '#181818'); bgGrad.addColorStop(1, '#050505');
    ctx.fillStyle = bgGrad; ctx.fillRect(0, 0, w, h);

    const cx = w / 2, cy = h / 2 + h * 0.05, rx = w * 0.38, ry = h * 0.32;
    const jawGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
    jawGrad.addColorStop(0, '#b8b8a8'); jawGrad.addColorStop(0.6, '#8a8a7a');
    jawGrad.addColorStop(0.85, '#6a6a5a'); jawGrad.addColorStop(1, '#3a3a30');

    ctx.save();
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = jawGrad; ctx.fill();

    for (let i = 0; i < 10000; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * 0.9;
      const px = cx + Math.cos(a) * rx * r, py = cy + Math.sin(a) * ry * r;
      const d = Math.hypot(px - cx, py - cy) / Math.hypot(rx, ry);
      const s = 100 + Math.random() * 60 - d * 40;
      ctx.fillStyle = `rgba(${s},${s},${s - 10},${0.15 + Math.random() * 0.15})`;
      ctx.fillRect(px, py, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
    ctx.strokeStyle = 'rgba(255,255,245,0.75)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(220,220,200,0.4)'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.96, ry * 0.96, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    const sinusY = cy - ry * 0.45;
    const drawSinus = (sx: number) => {
      ctx.save();
      const g = ctx.createRadialGradient(sx, sinusY, 0, sx, sinusY, w * 0.08);
      g.addColorStop(0, 'rgba(10,10,15,0.85)'); g.addColorStop(1, 'rgba(30,30,40,0.6)');
      ctx.beginPath(); ctx.ellipse(sx, sinusY, w * 0.09, h * 0.09, 0, 0, Math.PI * 2);
      ctx.fillStyle = g; ctx.fill();
      ctx.setLineDash([6, 4]); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.setLineDash([]); ctx.restore();
    };
    drawSinus(cx - w * 0.16); drawSinus(cx + w * 0.16);

    const tpos = [
      [cx - rx * 0.75, cy - ry * 0.15], [cx - rx * 0.5, cy - ry * 0.55],
      [cx - rx * 0.2, cy - ry * 0.72], [cx + rx * 0.2, cy - ry * 0.72],
      [cx + rx * 0.5, cy - ry * 0.55], [cx + rx * 0.75, cy - ry * 0.15],
      [cx - rx * 0.65, cy + ry * 0.1], [cx + rx * 0.65, cy + ry * 0.1],
    ];
    tpos.forEach(([tx, ty], i) => {
      const tw = w * (0.025 + (i % 3) * 0.006), th = h * (0.07 + (i % 2) * 0.015);
      ctx.save();
      const tg = ctx.createLinearGradient(tx, ty - th / 2, tx, ty + th / 2);
      tg.addColorStop(0, '#f5f5f0'); tg.addColorStop(0.5, '#e8e8d8'); tg.addColorStop(1, '#d0d0b8');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(tx - tw / 2, ty - th * 0.35);
      ctx.quadraticCurveTo(tx - tw * 0.6, ty - th / 2, tx, ty - th / 2);
      ctx.quadraticCurveTo(tx + tw * 0.6, ty - th / 2, tx + tw / 2, ty - th * 0.35);
      ctx.lineTo(tx + tw * 0.35, ty + th / 2); ctx.lineTo(tx - tw * 0.35, ty + th / 2);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(80,80,60,0.35)'; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tx, ty + th * 0.1); ctx.lineTo(tx - tw * 0.1, ty + th * 0.6);
      ctx.moveTo(tx, ty + th * 0.1); ctx.lineTo(tx + tw * 0.1, ty + th * 0.6);
      ctx.stroke(); ctx.restore();
    });

    const sc = document.createElement('canvas'); sc.width = w; sc.height = h;
    const sx = sc.getContext('2d')!; const id = sx.createImageData(w, h);
    for (let i = 0; i < id.data.length; i += 4) {
      const n = (Math.random() - 0.5) * 18;
      id.data[i] = n; id.data[i + 1] = n; id.data[i + 2] = n; id.data[i + 3] = 25;
    }
    sx.putImageData(id, 0, 0); ctx.globalAlpha = 0.4; ctx.drawImage(sc, 0, 0); ctx.globalAlpha = 1;

    for (let y = 0; y < h; y += 3) {
      ctx.strokeStyle = `rgba(0,0,0,${0.03 + Math.sin(y * 0.1) * 0.02})`;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  }, []);

  const drawOverlay = useCallback(() => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save(); ctx.translate(pan.x, pan.y); ctx.scale(zoom, zoom);

    const drawPts = (pts: { x: number; y: number }[], color: string, label: string, dashed = false, alpha = 0.25) => {
      if (pts.length < 2) return;
      ctx.save(); ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
      pts.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
      if (pts.length > 2) ctx.closePath();
      if (pts.length > 2) {
        ctx.fillStyle = color + Math.floor(alpha * 255).toString(16).padStart(2, '0');
        ctx.fill();
      }
      ctx.strokeStyle = color; ctx.lineWidth = 2;
      if (dashed) ctx.setLineDash([8, 5]); ctx.stroke(); ctx.setLineDash([]);
      if (label && pts.length >= 2) {
        const mx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
        const my = pts.reduce((a, p) => a + p.y, 0) / pts.length;
        ctx.fillStyle = color; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(label, mx, my);
      }
      ctx.restore();
    };

    const drawNerve = (pts: { x: number; y: number }[], color: string) => {
      if (pts.length < 2) return;
      ctx.save(); ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
      pts.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
      if (pts.length > 2) ctx.closePath();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.setLineDash([8, 5]); ctx.stroke(); ctx.setLineDash([]);
      pts.forEach((p, i) => {
        ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
        if (i % 3 === 0 && i > 0) {
          const pv = pts[i - 1];
          for (let t = 0.25; t < 1; t += 0.25) {
            ctx.beginPath();
            ctx.arc(pv.x + (p.x - pv.x) * t, pv.y + (p.y - pv.y) * t, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }); ctx.restore();
    };

    const drawMeas = (s: { x: number; y: number }, e: { x: number; y: number }, v: number, c: string, d = false) => {
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = d ? 1.5 : 2.5;
      if (d) ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(e.x, e.y); ctx.stroke();
      ctx.setLineDash([]);
      const cross = (p: { x: number; y: number }) => {
        const sz = 7;
        ctx.beginPath();
        ctx.moveTo(p.x - sz, p.y); ctx.lineTo(p.x + sz, p.y);
        ctx.moveTo(p.x, p.y - sz); ctx.lineTo(p.x, p.y + sz); ctx.stroke();
      };
      cross(s); cross(e);
      const mx = (s.x + e.x) / 2, my = (s.y + e.y) / 2;
      const lbl = `${v.toFixed(1)}mm`; ctx.font = 'bold 12px sans-serif';
      const tw = ctx.measureText(lbl).width + 14, th = 22;
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.beginPath(); (ctx as any).roundRect(mx - tw / 2, my - th / 2 - 18, tw, th, 6); ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = c; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(lbl, mx, my - 18); ctx.restore();
    };

    const drawCircle = (pos: { x: number; y: number }, c: string, lbl: string) => {
      ctx.save();
      ctx.beginPath(); ctx.arc(pos.x, pos.y, 14, 0, Math.PI * 2);
      ctx.strokeStyle = c; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = c + '33'; ctx.fill();
      ctx.beginPath(); ctx.arc(pos.x, pos.y, 3, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
      ctx.fillStyle = c; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(lbl, pos.x, pos.y + 28); ctx.restore();
    };

    marks.filter((m) => m.sliceIndex === sliceIndex).forEach((m) => {
      const c = TOOL_COLORS[m.type] || '#fff';
      if (m.type === 'missing-tooth' || m.type === 'maxillary-sinus' || m.type === 'nerve-canal') {
        if (m.type === 'nerve-canal') drawNerve(m.points, c);
        else if (m.type === 'maxillary-sinus') drawPts(m.points, c, '', true, 0.1);
        else drawPts(m.points, c, '缺牙', false, 0.3);
      } else if (m.type === 'bone-height' || m.type === 'bone-width') {
        drawMeas(m.startPoint, m.endPoint, m.value_mm, c);
      } else if (m.type === 'adjacent-tooth') {
        drawCircle(m.position, c, m.toothNumber ? `${m.toothNumber}号` : '邻牙');
      }
    });

    if (polygonPoints.length > 0) {
      const c = TOOL_COLORS[activeTool as string] || '#fff';
      const lbl = TOOL_LABELS[activeTool as string] || '';
      const pv = [...polygonPoints];
      if (mousePos && isDrawing) pv.push(mousePos);
      if (activeTool === 'nerve-canal') drawNerve(pv, c);
      else if (activeTool === 'maxillary-sinus') drawPts(pv, c, '', true, 0.15);
      else if (activeTool === 'missing-tooth') drawPts(pv, c, lbl, false, 0.2);
      else drawPts(pv, c, '', false, 0.15);
    }

    if (measureStart && mousePos && (activeTool === 'bone-height' || activeTool === 'bone-width')) {
      const c = TOOL_COLORS[activeTool] || '#fff';
      const d = Math.hypot(mousePos.x - measureStart.x, mousePos.y - measureStart.y) * 0.1;
      drawMeas(measureStart, mousePos, d, c, true);
    }
    ctx.restore();
  }, [marks, sliceIndex, polygonPoints, measureStart, mousePos, isDrawing, activeTool, zoom, pan]);

  useEffect(() => {
    const resize = () => {
      if (!containerRef.current || !bgCanvasRef.current || !overlayCanvasRef.current) return;
      const r = containerRef.current.getBoundingClientRect();
      [bgCanvasRef.current, overlayCanvasRef.current].forEach((c) => {
        c.width = r.width; c.height = r.height;
      });
      drawCBCT(); drawOverlay();
    };
    resize(); window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [drawCBCT, drawOverlay]);

  useEffect(() => { drawCBCT(); }, [drawCBCT]);
  useEffect(() => { drawOverlay(); }, [drawOverlay]);

  const getPos = (e: React.MouseEvent) => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left - pan.x) / zoom, y: (e.clientY - r.top - pan.y) / zoom };
  };

  const finishPolygon = useCallback(() => {
    if (polygonPoints.length < 3) { setPolygonPoints([]); setIsDrawing(false); return; }
    const type = activeTool as 'missing-tooth' | 'maxillary-sinus' | 'nerve-canal';
    const labels: Record<string, string> = { 'missing-tooth': '缺牙区', 'maxillary-sinus': '上颌窦区', 'nerve-canal': '神经管区' };
    addMark({ type, sliceIndex, color: TOOL_COLORS[type], points: [...polygonPoints], label: labels[type] } as any);
    pushHistory(useMarkStore.getState().marks);
    setPolygonPoints([]); setIsDrawing(false);
  }, [polygonPoints, activeTool, sliceIndex, addMark, pushHistory]);

  const handleClick = (e: React.MouseEvent) => {
    if (e.detail === 2 && ['missing-tooth', 'maxillary-sinus', 'nerve-canal'].includes(activeTool as string)) {
      finishPolygon(); return;
    }
    const pos = getPos(e);
    if (activeTool === 'pan') return;

    if (activeTool === 'eraser') {
      let hid: string | null = null, md = 20;
      marks.forEach((m) => {
        if (m.sliceIndex !== sliceIndex) return;
        const check = (p: { x: number; y: number }) => {
          const d = Math.hypot(p.x - pos.x, p.y - pos.y);
          if (d < md) { md = d; hid = m.id; }
        };
        if ('points' in m) m.points.forEach(check);
        else if ('startPoint' in m) [m.startPoint, m.endPoint].forEach(check);
        else if ('position' in m) check(m.position);
      });
      if (hid) { removeMark(hid); pushHistory(useMarkStore.getState().marks); }
      return;
    }
    if (activeTool === 'adjacent-tooth') {
      addMark({ type: 'adjacent-tooth', sliceIndex, color: TOOL_COLORS['adjacent-tooth'], position: pos, apexRelation: 'normal', toothNumber: 0 } as any);
      pushHistory(useMarkStore.getState().marks); return;
    }
    if (['missing-tooth', 'maxillary-sinus', 'nerve-canal'].includes(activeTool as string)) {
      setIsDrawing(true); setPolygonPoints((p) => [...p, pos]); return;
    }
    if (activeTool === 'bone-height' || activeTool === 'bone-width') {
      if (!measureStart) { setMeasureStart(pos); }
      else {
        const v = Math.hypot(pos.x - measureStart.x, pos.y - measureStart.y) * 0.1;
        addMark({ type: activeTool, sliceIndex, color: TOOL_COLORS[activeTool], startPoint: measureStart, endPoint: pos, value_mm: v } as any);
        pushHistory(useMarkStore.getState().marks); setMeasureStart(null);
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const pos = getPos(e); setMousePos(pos);
    if (activeTool === 'pan' && panStart) {
      setPan({ x: pos.x * zoom + panStart.x - e.clientX, y: pos.y * zoom + panStart.y - e.clientY });
    }
  };

  const handleToolClick = (k: ToolKey) => {
    setPolygonPoints([]); setMeasureStart(null); setIsDrawing(false);
    if (k === 'undo') { doUndo(); return; }
    if (k === 'zoom-in') { setZoom((z) => Math.min(z + 0.2, 3)); return; }
    if (k === 'zoom-out') { setZoom((z) => Math.max(z - 0.2, 0.5)); return; }
    setLocalActiveTool(k);
  };

  const handleSaveEdit = (sid: string) => {
    setSections((p) => p.map((s) => s.id === sid ? { ...s, content: editContent, autoGenerated: false, lastModified: new Date().toISOString() } : s));
    setTyped((p) => ({ ...p, [sid]: editContent })); setEditingId(null);
  };

  const handleRegenerate = () => {
    const s = generateReportSections(marks);
    setSections(s.map((x) => ({ ...x, id: x.id + genId() }))); setTyped({});
  };

  const getMarkLabel = (m: Mark) => {
    const b = TOOL_LABELS[m.type] || m.type;
    if ('value_mm' in m) return `${b} ${m.value_mm.toFixed(1)}mm`;
    if ('label' in m) return m.label;
    if ('toothNumber' in m && m.toothNumber) return `${b} ${m.toothNumber}号`;
    return b;
  };

  const ToolBtn = ({ t }: { t: ToolItem }) => {
    const Icon = t.icon, active = activeTool === t.key;
    return (
      <button type="button" onClick={() => handleToolClick(t.key)} title={t.label}
        className={cn('w-full aspect-square rounded-lg flex items-center justify-center transition-all relative group',
          active ? 'bg-white text-medical-900 shadow-lg scale-105' : 'text-white/80 hover:bg-white/15 hover:text-white')}>
        <Icon className="w-5 h-5" style={!active && t.color ? { color: t.color } : undefined} />
        <span className="absolute left-14 top-1/2 -translate-y-1/2 px-2 py-1 rounded-md bg-medical-900 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-20 shadow-lg">
          {t.label}
        </span>
      </button>
    );
  };

  return (
    <div className="h-full w-full flex flex-col overflow-hidden relative" style={{ background: 'linear-gradient(135deg, #0A3440 0%, #052129 100%)' }}>
      <div className="absolute left-3 top-3 bottom-3 w-12 shrink-0 bg-white/10 backdrop-blur rounded-xl p-1.5 flex flex-col gap-1 z-10">
        {MARK_TOOLS.map((t) => <ToolBtn key={t.key} t={t} />)}
        <div className="h-px bg-white/15 my-1" />
        {ACTION_TOOLS.map((t) => <ToolBtn key={t.key} t={t} />)}
      </div>

      <div className="flex-1 flex overflow-hidden pl-[68px] pr-3 pt-3">
        <div className="flex-1 flex flex-col gap-3 overflow-hidden">
          <div ref={containerRef} className="flex-1 rounded-xl overflow-hidden relative bg-black shadow-inner">
            <canvas ref={bgCanvasRef} className="absolute inset-0 w-full h-full" />
            <canvas ref={overlayCanvasRef} className="absolute inset-0 w-full h-full"
              onClick={handleClick} onMouseMove={handleMouseMove}
              onMouseDown={(e) => activeTool === 'pan' && setPanStart({ x: e.clientX, y: e.clientY })}
              onMouseUp={() => setPanStart(null)}
              onContextMenu={(e) => { e.preventDefault(); polygonPoints.length && setPolygonPoints((p) => p.slice(0, -1)); }}
              style={{ cursor: activeTool === 'pan' ? (panStart ? 'grabbing' : 'grab') : activeTool === 'eraser' ? 'pointer' : 'crosshair' }}
            />
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md bg-surgical-500/80 text-white text-xs font-medium">横断面</span>
              <span className="px-2.5 py-1 rounded-md bg-white/10 text-white/80 text-xs border border-white/20">第 {sliceIndex}/{TOTAL_SLICES} 层</span>
              {currentScan && (
                <span className="px-2.5 py-1 rounded-md bg-white/15 text-white/90 text-xs border border-white/25 font-medium">
                  {currentScan.name}
                </span>
              )}
            </div>
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md bg-white/10 text-white/80 text-xs border border-white/20">缩放 {(zoom * 100).toFixed(0)}%</span>
            </div>
            {measureStart && <div className="absolute bottom-4 left-4 px-3 py-1.5 rounded-md bg-danger-500/90 text-white text-xs animate-pulse">请点击选择测量终点</div>}
            {['missing-tooth', 'maxillary-sinus', 'nerve-canal'].includes(activeTool as string) && polygonPoints.length > 0 && (
              <div className="absolute bottom-4 left-4 px-3 py-1.5 rounded-md bg-surgical-500/90 text-white text-xs animate-pulse">点击添加点，双击闭合完成（右键撤销上一点）</div>
            )}
          </div>

          <div className="h-40 shrink-0 bg-white/10 backdrop-blur rounded-xl p-3 flex items-center gap-3">
            <button className="w-10 h-10 shrink-0 rounded-lg bg-white/10 text-white/80 hover:bg-white/20 hover:text-white flex items-center justify-center transition-colors"
              onClick={() => setLocalSliceIndex((v) => Math.max(1, v - 1))}>
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex-1 min-w-0 flex flex-col justify-center">
              <div className="flex items-center justify-between text-xs text-white/60 mb-1.5">
                <span>第 {sliceIndex} 层</span><span>共 {TOTAL_SLICES} 层</span>
              </div>
              <input type="range" min={1} max={TOTAL_SLICES} value={sliceIndex}
                onChange={(e) => setLocalSliceIndex(Number(e.target.value))}
                className="w-full h-2 rounded-full bg-white/10 appearance-none cursor-pointer accent-surgical-400" />
              <div className="flex items-center justify-between text-[10px] text-white/30 mt-1 px-0.5">
                <span>冠状面</span><span className="text-surgical-300 font-medium">横断面</span><span>矢状面</span>
              </div>
            </div>
            <button className="w-10 h-10 shrink-0 rounded-lg bg-white/10 text-white/80 hover:bg-white/20 hover:text-white flex items-center justify-center transition-colors"
              onClick={() => setLocalSliceIndex((v) => Math.min(TOTAL_SLICES, v + 1))}>
              <ChevronRight className="w-5 h-5" />
            </button>
            <div className="h-10 w-px bg-white/15 mx-1" />
            <div className="flex-1 h-full overflow-y-auto pr-1 space-y-1">
              <div className="text-[10px] text-white/40 px-1 mb-1">标记列表 ({marks.filter((m) => m.sliceIndex === sliceIndex).length})</div>
              {marks.length === 0 && <div className="text-xs text-white/30 text-center py-4">暂无标记，请使用左侧工具添加</div>}
              {marks.map((m) => (
                <div key={m.id} onClick={() => setLocalSliceIndex(m.sliceIndex)}
                  className={cn('flex items-center gap-2 px-2.5 py-1.5 rounded-lg border hover:bg-white/15 cursor-pointer transition-colors text-xs group',
                    m.sliceIndex === sliceIndex ? 'bg-white/10 border-white/20 text-white/90' : 'bg-white/5 border-white/10 text-white/50')}>
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: m.color }} />
                  <span className="truncate flex-1">{getMarkLabel(m)}</span>
                  <span className="text-[10px] text-white/40 shrink-0">#{m.sliceIndex}</span>
                  <button onClick={(e) => { e.stopPropagation(); removeMark(m.id); pushHistory(useMarkStore.getState().marks); }}
                    className="opacity-0 group-hover:opacity-100 w-5 h-5 rounded bg-danger-500/80 text-white flex items-center justify-center hover:bg-danger-600 transition-all shrink-0">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="w-[360px] shrink-0 ml-3 flex flex-col gap-3 pb-3">
          <div className="flex-1 flex flex-col bg-white/10 backdrop-blur rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-white/15 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-white font-semibold text-sm">影像评估报告</h3>
                <p className="text-white/40 text-xs mt-0.5">基于当前标记自动生成</p>
              </div>
              <button onClick={handleRegenerate}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surgical-500/80 text-white text-xs hover:bg-surgical-600 transition-colors">
                <RefreshCw className="w-3.5 h-3.5" />重新生成
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {sections.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Edit3 className="w-12 h-12 text-white/20 mb-3" />
                  <p className="text-white/40 text-sm mb-1">暂无评估内容</p>
                  <p className="text-white/30 text-xs max-w-[200px]">请在影像上添加标记，报告将自动生成</p>
                </div>
              )}
              {sections.map((sec) => {
                const isCol = collapsed[sec.id], isEd = editingId === sec.id;
                const disp = typed[sec.id] ?? '', showCur = !isEd && disp.length < sec.content.length;
                return (
                  <div key={sec.id} className="rounded-lg bg-white/5 border border-white/10 overflow-hidden">
                    <div className="px-3 py-2 bg-white/5 border-b border-white/10 flex items-center justify-between">
                      <h4 className="text-white/90 font-medium text-xs">{sec.title}</h4>
                      <div className="flex items-center gap-1">
                        {sec.autoGenerated && <span className="px-1.5 py-0.5 rounded bg-surgical-500/20 text-surgical-300 text-[10px]">AI</span>}
                        <button onClick={() => { setEditingId(sec.id); setEditContent(sec.content); }}
                          className="w-6 h-6 rounded hover:bg-white/10 text-white/50 hover:text-white/90 flex items-center justify-center transition-colors">
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => setCollapsed((p) => ({ ...p, [sec.id]: !p[sec.id] }))}
                          className={cn('w-6 h-6 rounded hover:bg-white/10 text-white/50 hover:text-white/90 flex items-center justify-center transition-colors', isCol && 'rotate-[-90deg]')}>
                          <ChevronDown className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {!isCol && (
                      <div className="p-3">
                        {isEd ? (
                          <div className="space-y-2">
                            <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)}
                              className="w-full h-24 p-2 rounded-md bg-black/30 border border-white/20 text-white/90 text-xs focus:outline-none focus:border-surgical-400 resize-none font-mono" />
                            <div className="flex justify-end gap-2">
                              <button onClick={() => setEditingId(null)}
                                className="px-2.5 py-1 rounded-md bg-white/10 text-white/70 text-xs hover:bg-white/20 transition-colors">取消</button>
                              <button onClick={() => handleSaveEdit(sec.id)}
                                className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-surgical-500 text-white text-xs hover:bg-surgical-600 transition-colors">
                                <Save className="w-3 h-3" />保存
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-white/75 text-xs leading-relaxed whitespace-pre-wrap">
                            {disp}
                            {showCur && <span className="inline-block w-1.5 h-3.5 bg-surgical-400 ml-0.5 animate-pulse align-middle" />}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
