import React, { useState } from 'react';
import { ChevronDownIcon } from '../icons/Icons';

interface PanelProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
}

export const Panel: React.FC<PanelProps> = ({ title, children, className = '', collapsible = true, defaultCollapsed = false }) => {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

  const handleToggle = () => {
    if (collapsible) {
      setIsCollapsed(!isCollapsed);
    }
  };

  return (
    <div className={`bg-[#282D48] rounded-lg shadow-md ${className}`}>
      <div
        className={`flex items-center justify-between px-4 py-2 ${collapsible ? 'cursor-pointer' : ''}`}
        onClick={handleToggle}
      >
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">{title}</h3>
        {collapsible && (
          <ChevronDownIcon className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isCollapsed ? '-rotate-90' : ''}`} />
        )}
      </div>
      {!isCollapsed && (
        <div className="p-3 pt-1">
          {children}
        </div>
      )}
    </div>
  );
};