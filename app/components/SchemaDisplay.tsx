import React from 'react';

export interface SchemaDisplayProps {
  /** 要显示的数据 */
  data: unknown;
  /** 是否显示原始JSON */
  showRawJson?: boolean;
  /** JSON显示区域的样式类 */
  jsonClassName?: string;
}

const SchemaDisplay: React.FC<SchemaDisplayProps> = ({
  data,
  showRawJson = true,
  jsonClassName = "text-xs bg-gray-800 text-green-400 p-3 rounded overflow-x-auto",
}) => {
  return (
    <div>
      {showRawJson && (
        <div className="mt-2">
          <pre className={jsonClassName}>
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default SchemaDisplay;
