import { useState, useRef, useEffect } from 'react';
import { Scan, Upload, Plus, Calendar, Cpu, FileText, Check, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';
import { cn } from '@/lib/utils';
import { useCBCTStore } from '@/store/useCBCTStore';
import type { CBCTScan } from '@/types';

interface CBCTSelectModalProps {
  open: boolean;
  onClose: () => void;
  caseId: string;
  currentScanId?: string;
  onSelect: (scanId: string) => void;
}

type TabKey = 'existing' | 'new';

const formatDate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

export default function CBCTSelectModal({
  open,
  onClose,
  caseId,
  currentScanId,
  onSelect,
}: CBCTSelectModalProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('existing');
  const [selectedId, setSelectedId] = useState<string | undefined>(currentScanId);
  const [scans, setScans] = useState<CBCTScan[]>([]);
  const getScansByCase = useCBCTStore((s) => s.getScansByCase);
  const addScan = useCBCTStore((s) => s.addScan);

  const [formName, setFormName] = useState(`CBCT-${formatDate(new Date())}`);
  const [formDevice, setFormDevice] = useState('牙科CBCT Scanner');
  const [formSliceCount, setFormSliceCount] = useState(180);
  const [formNote, setFormNote] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (open) {
      setScans(getScansByCase(caseId));
      setSelectedId(currentScanId);
      setActiveTab('existing');
      resetForm();
    }
  }, [open, caseId, currentScanId, getScansByCase]);

  useEffect(() => {
    return () => {
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
      }
    };
  }, []);

  const resetForm = () => {
    setFormName(`CBCT-${formatDate(new Date())}`);
    setFormDevice('牙科CBCT Scanner');
    setFormSliceCount(180);
    setFormNote('');
    setSelectedFile(null);
    setUploadProgress(0);
    setIsUploading(false);
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
  };

  const handleConfirm = () => {
    if (selectedId) {
      onSelect(selectedId);
      onClose();
    }
  };

  const handleSelect = (scanId: string) => {
    setSelectedId(scanId);
  };

  const handleFileSelect = (files: FileList | null) => {
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const simulateUpload = (): Promise<void> => {
    return new Promise((resolve) => {
      setIsUploading(true);
      setUploadProgress(0);

      progressTimerRef.current = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 100) {
            if (progressTimerRef.current) {
              clearInterval(progressTimerRef.current);
              progressTimerRef.current = null;
            }
            setTimeout(resolve, 300);
            return 100;
          }
          return prev + 2;
        });
      }, 20);
    });
  };

  const handleSaveAndSelect = async () => {
    if (!formName.trim() || isUploading) return;

    await simulateUpload();

    const newScan = addScan(caseId, {
      name: formName.trim(),
      device: formDevice.trim() || undefined,
      sliceCount: formSliceCount,
      note: formNote.trim() || undefined,
    });

    setScans(getScansByCase(caseId));
    setSelectedId(newScan.id);
    onSelect(newScan.id);
    onClose();
  };

  const tabs: { key: TabKey; label: string; icon: typeof Scan }[] = [
    { key: 'existing', label: '已有检查', icon: Scan },
    { key: 'new', label: '新增检查', icon: Plus },
  ];

  const footer =
    activeTab === 'existing' ? (
      <>
        <Button variant="secondary" onClick={onClose}>
          取消
        </Button>
        <Button
          variant="primary"
          onClick={handleConfirm}
          disabled={!selectedId}
        >
          确认选择
        </Button>
      </>
    ) : null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="选择CBCT检查"
      width="lg"
      footer={footer}
    >
      <div className="mb-4">
        <div className="flex bg-medical-50 rounded-xl p-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-white text-medical-800 shadow-sm'
                    : 'text-medical-500 hover:text-medical-700'
                )}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'existing' && (
          <motion.div
            key="existing"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
          >
            {scans.length === 0 ? (
              <div className="py-12 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-medical-50 flex items-center justify-center">
                  <Scan className="w-8 h-8 text-medical-300" />
                </div>
                <div className="text-medical-500 text-sm">
                  暂无检查记录，请切换到新增检查Tab
                </div>
              </div>
            ) : (
              scans.map((scan) => {
                const isSelected = selectedId === scan.id;
                return (
                  <div
                    key={scan.id}
                    onClick={() => handleSelect(scan.id)}
                    className={cn(
                      'p-4 rounded-xl border-2 cursor-pointer transition-all',
                      'flex items-start gap-3',
                      isSelected
                        ? 'border-surgical-500 bg-surgical-50/50'
                        : 'border-medical-100 bg-white hover:border-medical-300 hover:bg-medical-50/50'
                    )}
                  >
                    <div className="relative shrink-0">
                      <div
                        className={cn(
                          'w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br',
                          isSelected
                            ? 'from-surgical-400 to-surgical-600'
                            : 'from-medical-300 to-medical-500'
                        )}
                      >
                        <Scan className="w-6 h-6 text-white" />
                      </div>
                      {isSelected && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-surgical-500 flex items-center justify-center border-2 border-white">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-medical-900 text-sm mb-1">
                        {scan.name}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-medical-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(scan.uploadDate).toLocaleDateString('zh-CN')}
                        </span>
                        {scan.device && (
                          <span className="flex items-center gap-1">
                            <Cpu className="w-3.5 h-3.5" />
                            {scan.device}
                          </span>
                        )}
                        <span>{scan.sliceCount} 层</span>
                      </div>
                      {scan.note && (
                        <div className="text-xs text-medical-400 mt-1.5 flex items-start gap-1">
                          <FileText className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span className="line-clamp-2">{scan.note}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </motion.div>
        )}

        {activeTab === 'new' && (
          <motion.div
            key="new"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200',
                isDragOver
                  ? 'border-surgical-400 bg-surgical-50/50'
                  : 'border-medical-200 hover:border-medical-300 hover:bg-medical-50/30'
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                hidden
                accept=".dcm,.zip,.nii"
                onChange={(e) => handleFileSelect(e.target.files)}
              />
              {selectedFile ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-surgical-100 flex items-center justify-center">
                    <FileText className="w-6 h-6 text-surgical-600" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-medium text-medical-800">
                      {selectedFile.name}
                    </div>
                    <div className="text-xs text-medical-500">
                      {formatFileSize(selectedFile.size)}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                    }}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-medical-400 hover:text-medical-600 hover:bg-medical-100 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-medical-50 flex items-center justify-center">
                    <Upload className="w-7 h-7 text-medical-400" />
                  </div>
                  <div className="text-sm font-medium text-medical-700 mb-1">
                    拖拽文件到此处，或点击选择
                  </div>
                  <div className="text-xs text-medical-400">
                    支持 .dcm / .zip / .nii 格式
                  </div>
                </>
              )}
            </div>

            {isUploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-medical-500">
                  <span>上传中...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-2 bg-medical-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-surgical-400 to-surgical-600 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadProgress}%` }}
                    transition={{ duration: 0.05 }}
                  />
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-medical-700 mb-1.5">
                  检查名称
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-medical-200 bg-white text-sm text-medical-800 placeholder:text-medical-400 focus:outline-none focus:ring-2 focus:ring-surgical-400/30 focus:border-surgical-400 transition-all"
                  placeholder="请输入检查名称"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-medical-700 mb-1.5">
                    设备型号 <span className="text-medical-400 font-normal">（选填）</span>
                  </label>
                  <input
                    type="text"
                    value={formDevice}
                    onChange={(e) => setFormDevice(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-medical-200 bg-white text-sm text-medical-800 placeholder:text-medical-400 focus:outline-none focus:ring-2 focus:ring-surgical-400/30 focus:border-surgical-400 transition-all"
                    placeholder="设备型号"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-medical-700 mb-1.5">
                    层数
                  </label>
                  <input
                    type="number"
                    value={formSliceCount}
                    onChange={(e) => setFormSliceCount(Number(e.target.value) || 0)}
                    min="1"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-medical-200 bg-white text-sm text-medical-800 placeholder:text-medical-400 focus:outline-none focus:ring-2 focus:ring-surgical-400/30 focus:border-surgical-400 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-medical-700 mb-1.5">
                  备注 <span className="text-medical-400 font-normal">（选填）</span>
                </label>
                <textarea
                  value={formNote}
                  onChange={(e) => setFormNote(e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-medical-200 bg-white text-sm text-medical-800 placeholder:text-medical-400 focus:outline-none focus:ring-2 focus:ring-surgical-400/30 focus:border-surgical-400 transition-all resize-none"
                  placeholder="请输入备注信息"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={resetForm}>
                重置
              </Button>
              <Button
                variant="primary"
                onClick={handleSaveAndSelect}
                disabled={!formName.trim() || isUploading}
                loading={isUploading}
                icon={Plus}
              >
                保存并选中
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
}
