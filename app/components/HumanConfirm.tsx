import React, { useState, ReactNode } from 'react';

export interface HumanConfirmProps {
  /** 标题文本 */
  title: string;
  /** 确认按钮文本 */
  confirmText?: string;
  /** 拒绝按钮文本 */
  rejectText?: string;
  /** 确认按钮颜色主题 */
  confirmButtonClass?: string;
  /** 拒绝按钮颜色主题 */
  rejectButtonClass?: string;
  /** 是否显示拒绝原因输入框 */
  showReasonInput?: boolean;
  /** 拒绝原因输入框占位符 */
  reasonPlaceholder?: string;
  /** 确认回调函数 */
  onConfirm: () => void;
  /** 拒绝回调函数，接受原因参数 */
  onReject: (reason: string) => void;
  /** 用于展示内容的子组件 */
  children: ReactNode;
  /** 是否显示为展开状态 */
  defaultOpen?: boolean;
  /** 是否可以操作 */
  canOperate?: boolean;
}

const HumanConfirm: React.FC<HumanConfirmProps> = ({
  title,
  confirmText = "确认",
  rejectText = "拒绝",
  confirmButtonClass = "bg-blue-500 hover:bg-blue-600",
  rejectButtonClass = "bg-red-500 hover:bg-red-600",
  showReasonInput = true,
  reasonPlaceholder = "拒绝原因（可选）",
  onConfirm,
  onReject,
  children,
  defaultOpen = true,
  canOperate = true,
}) => {
  const [reason, setReason] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleConfirm = async () => {
    setIsProcessing(true);
    try {
      await onConfirm();
    } finally {
      setIsProcessing(false);
      setReason("");
    }
  };

  const handleReject = async () => {
    setIsProcessing(true);
    try {
      onReject(reason);
    } finally {
      setIsProcessing(false);
      setReason("");
    }
  };

  return (
    <div className="m-4">
      <details open={defaultOpen} className="bg-gray-500/30 p-2 rounded">
        <summary className="bg-blue-500/30 p-2 rounded cursor-pointer">
          {title}
        </summary>
        
        {/* 内容展示区域 */}
        <div className="mt-2">
          {children}
        </div>

        {/* 操作按钮区域 */}
        {canOperate && (
        <div className="flex gap-2 mt-3">
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isProcessing}
            className={`${confirmButtonClass} disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-4 py-2 rounded transition-colors`}
          >
            {isProcessing ? "处理中..." : confirmText}
          </button>
          
          <button
            type="button"
            onClick={handleReject}
            disabled={isProcessing}
            className={`${rejectButtonClass} disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-4 py-2 rounded transition-colors`}
          >
            {rejectText}
          </button>
          
          {showReasonInput && (
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={reasonPlaceholder}
              disabled={isProcessing}
              className="flex-1 bg-white/20 text-white placeholder-gray-300 px-3 py-2 rounded border border-gray-500 disabled:opacity-50"
            />
            )}
          </div>
        )}
      </details>
    </div>
  );
};

export default HumanConfirm;
