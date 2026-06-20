import { useState } from 'react';
import { Scan, Calendar, Cpu, Check } from 'lucide-react';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';
import { cn } from '@/lib/utils';
import type { CBCTScan } from '@/types';

interface CBCTSelectModalProps {
  open: boolean;
  onClose: () => void;
  scans: CBCTScan[];
  currentScanId?: string;
  onSelect: (scanId: string) => void;
}

export default function CBCTSelectModal({
  open,
  onClose,
  scans,
  currentScanId,
  onSelect,
}: CBCTSelectModalProps) {
  const [selectedId, setSelectedId] = useState<string | undefined>(currentScanId);

  const handleConfirm = () => {
    if (selectedId) {
      onSelect(selectedId);
      onClose();
    }
  };

  const handleSelect = (scanId: string) => {
    setSelectedId(scanId);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="选择CBCT检查"
      width="lg"
      footer={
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
      }
    >
      <div className="space-y-3">
        {scans.length === 0 ? (
          <div className="py-10 text-center text-medical-500 text-sm">
            暂无CBCT检查记录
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
                <div
                  className={cn(
                  'w-10 h-10 rounded-lg shrink-0 flex items-center justify-center',
                  isSelected ? 'bg-surgical-100 text-surgical-600' : 'bg-medical-100 text-medical-500'
                )}
                >
                  <Scan className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-medical-900 text-sm mb-1">
                    {scan.name}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-medical-500">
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
                    <div className="text-xs text-medical-400 mt-1">
                      {scan.note}
                    </div>
                  )}
                </div>
                <div
                  className={cn(
                    'w-5 h-5 rounded-full border-2 shrink-0 mt-0.5 flex items-center justify-center transition-all',
                    isSelected
                      ? 'border-surgical-500 bg-surgical-500'
                      : 'border-medical-300'
                  )}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                </div>
              </div>
            );
          })
        )}
      </div>
    </Modal>
  );
}
