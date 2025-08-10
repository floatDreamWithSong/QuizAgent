import React, { useState, KeyboardEvent } from 'react';

export interface FollowUpInputProps {
  /** 占位符文本 */
  placeholder?: string;
  /** 发送按钮文本 */
  sendButtonText?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 发送回调函数 */
  onSend: (message: string) => void;
  /** 输入框值 */
  value?: string;
  /** 输入框变化回调 */
  onChange?: (value: string) => void;
}

const FollowUpInput: React.FC<FollowUpInputProps> = ({
  placeholder = "继续提问...",
  sendButtonText = "发送",
  disabled = false,
  onSend,
  value,
  onChange,
}) => {
  const [internalValue, setInternalValue] = useState<string>("");
  
  // 判断是否为受控组件：只有当 value 和 onChange 都存在时才是受控的
  const isControlled = value !== undefined && onChange !== undefined;
  const inputValue = isControlled ? value : internalValue;

  const handleInputChange = (newValue: string) => {
    if (isControlled) {
      // 受控模式：调用外部onChange
      onChange(newValue);
    } else {
      // 非受控模式：更新内部状态
      setInternalValue(newValue);
    }
  };

  const handleSend = () => {
    if (inputValue.trim() && !disabled) {
      onSend(inputValue.trim());
      // 清空输入框
      if (isControlled) {
        onChange("");
      } else {
        setInternalValue("");
      }
    }
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="mt-3 p-3 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg">
      <div className="flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={placeholder}
          disabled={disabled}
          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <button
          onClick={handleSend}
          disabled={disabled || !inputValue.trim()}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium rounded-md transition-colors"
        >
          {sendButtonText}
        </button>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
        按 Enter 发送，Shift + Enter 换行
      </p>
    </div>
  );
};

export default FollowUpInput;
