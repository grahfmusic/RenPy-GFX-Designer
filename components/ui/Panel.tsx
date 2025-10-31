
import React from 'react';

interface PanelProps {
  title: string;
  children: React.ReactNode;
  collapsible?: boolean;
  defaultOpen?: boolean;
}

export const Panel: React.FC<PanelProps> = ({ title, children }) => {
  return (
    <div className="bg-gray-800/50 rounded-lg shadow-md mb-4">
      <h3 className="text-sm font-bold text-gray-300 bg-gray-900/30 px-4 py-2 rounded-t-lg border-b border-gray-700">{title}</h3>
      <div className="p-4">
        {children}
      </div>
    </div>
  );
};
